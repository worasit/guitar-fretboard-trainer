Pod::Spec.new do |s|
  s.name           = 'NoteSampler'
  s.version        = '1.0.0'
  s.summary        = 'Low-latency playback of sampled notes'
  s.description    = 'Strikes decoded note samples together on AVAudioEngine'
  s.author         = 'Fretboard Trainer'
  s.homepage       = 'https://github.com/worasit/guitar-fretboard-trainer'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = '**/*.swift'
end
