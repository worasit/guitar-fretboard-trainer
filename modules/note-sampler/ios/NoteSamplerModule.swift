import ExpoModulesCore

public final class NoteSamplerModule: Module {
  private let sampler = NoteSampler()

  public func definition() -> ModuleDefinition {
    Name("NoteSampler")

    AsyncFunction("load") { (samples: [String: URL]) in
      try self.sampler.load(samples)
    }

    Function("strike") { (midis: [Int], ringMs: Double?) in
      try self.sampler.strike(midis, ringMs: ringMs)
    }
  }
}
