import AVFoundation
import Accelerate
import ExpoModulesCore

/// Plays decoded note samples. The notes of a strike are mixed into one buffer, so
/// they always start on the same audio frame.
final class NoteSampler {
  /// Every sample must match this; see `scripts/render-samples.sh`.
  private static let format = AVAudioFormat(standardFormatWithSampleRate: 44_100, channels: 1)!
  private static let fadeFrames = 1_323 // 30 ms
  private static let peakLimit: Float = 0.95

  private let queue = DispatchQueue(label: "fretboardtrainer.notesampler", qos: .userInteractive)
  private var notes: [Int: AVAudioPCMBuffer] = [:]
  private var engine = AVAudioEngine()
  /// Two nodes taking turns, so a sound that is cut short can fade under the next one.
  private var nodes: [AVAudioPlayerNode] = []
  private var current = 0
  private var resetObserver: NSObjectProtocol?

  init() {
    resetObserver = NotificationCenter.default.addObserver(
      forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: nil
    ) { [weak self] _ in
      // The old engine is dead after a reset; the next strike builds a new one.
      self?.queue.async { self?.nodes = [] }
    }
  }

  deinit {
    if let resetObserver { NotificationCenter.default.removeObserver(resetObserver) }
  }

  /// Decodes the samples, keyed by MIDI note number, and gets the engine running.
  func load(_ samples: [String: URL]) throws {
    var decoded: [Int: AVAudioPCMBuffer] = [:]
    for (key, url) in samples {
      guard let midi = Int(key) else { throw InvalidSampleException(key) }
      decoded[midi] = try Self.decode(url)
    }
    try queue.sync {
      notes = decoded
      try ensureRunning()
    }
  }

  /// Sounds the notes together, cutting whatever was sounding. `ringMs` fades the
  /// sound out by that time; `nil` lets the samples ring to their end.
  func strike(_ midis: [Int], ringMs: Double?) throws {
    try queue.sync {
      let buffer = try mix(midis, ringMs: ringMs)
      try ensureRunning()
      nodes[current].volume = 0 // the mixer ramps this, so the cut does not click
      current = 1 - current
      let node = nodes[current]
      node.stop()
      node.volume = 1
      node.scheduleBuffer(buffer, at: nil)
      node.play()
    }
  }

  func positionMs() -> Double? {
    queue.sync {
      guard nodes.indices.contains(current),
        let rendered = nodes[current].lastRenderTime,
        let time = nodes[current].playerTime(forNodeTime: rendered)
      else { return nil }
      return Double(time.sampleTime) / time.sampleRate * 1_000
    }
  }

  private static func decode(_ url: URL) throws -> AVAudioPCMBuffer {
    let file = try AVAudioFile(forReading: url)
    guard file.processingFormat == format,
      let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(file.length))
    else { throw InvalidSampleException(url.lastPathComponent) }
    try file.read(into: buffer)
    return buffer
  }

  private func mix(_ midis: [Int], ringMs: Double?) throws -> AVAudioPCMBuffer {
    let sources = try midis.map { midi -> AVAudioPCMBuffer in
      guard let note = notes[midi] else { throw MissingSampleException(midi) }
      return note
    }
    let longest = sources.map { Int($0.frameLength) }.max() ?? 0
    let frames = min(longest, ringMs.map { Int($0 / 1_000 * Self.format.sampleRate) } ?? longest)
    guard frames > 0,
      let output = AVAudioPCMBuffer(pcmFormat: Self.format, frameCapacity: AVAudioFrameCount(frames)),
      let out = output.floatChannelData?[0]
    else { throw EmptyStrikeException() }
    output.frameLength = AVAudioFrameCount(frames)
    vDSP_vclr(out, 1, vDSP_Length(frames))

    for source in sources {
      let count = min(frames, Int(source.frameLength))
      vDSP_vadd(out, 1, source.floatChannelData![0], 1, out, 1, vDSP_Length(count))
    }

    var peak: Float = 0
    vDSP_maxmgv(out, 1, &peak, vDSP_Length(frames))
    if peak > Self.peakLimit {
      var gain = Self.peakLimit / peak
      vDSP_vsmul(out, 1, &gain, out, 1, vDSP_Length(frames))
    }

    let fade = min(Self.fadeFrames, frames)
    var level: Float = 1
    var step = -1 / Float(fade)
    vDSP_vrampmul(out + (frames - fade), 1, &level, &step, out + (frames - fade), 1, vDSP_Length(fade))
    return output
  }

  /// Starts the engine if it isn't running: at first use, and after an interruption
  /// or a change of output (such as plugging in headphones) stops it.
  private func ensureRunning() throws {
    if nodes.isEmpty {
      engine = AVAudioEngine()
      nodes = [AVAudioPlayerNode(), AVAudioPlayerNode()]
      for node in nodes {
        engine.attach(node)
        engine.connect(node, to: engine.mainMixerNode, format: Self.format)
      }
    }
    guard !engine.isRunning else { return }
    let session = AVAudioSession.sharedInstance()
    // `.playback` ignores the ringer switch: a guitarist practising on silent still needs the Cadence.
    try session.setCategory(.playback, options: [.mixWithOthers])
    try session.setPreferredIOBufferDuration(0.005)
    try session.setActive(true)
    try engine.start()
  }
}

final class InvalidSampleException: GenericException<String> {
  override var reason: String { "Sample '\(param)' is not a 44.1 kHz mono note" }
}

final class MissingSampleException: GenericException<Int> {
  override var reason: String { "No sample is loaded for MIDI \(param)" }
}

final class EmptyStrikeException: Exception {
  override var reason: String { "There is nothing to play" }
}
