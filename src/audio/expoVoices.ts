import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import { GUITAR_SAMPLES } from './guitarSamples';
import type { Voice } from './sampledPlayer';

/**
 * Voices backed by expo-audio, one player per sample, created on first use and
 * kept for the app's life. Playback ignores the ringer switch: the guitarist
 * practising with the phone on silent still needs to hear the Cadence.
 */
export function expoVoices(): (midi: number) => Voice {
  void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
  const players = new Map<number, AudioPlayer>();

  const playerFor = (midi: number) => {
    const sample = GUITAR_SAMPLES[midi];
    if (sample === undefined) throw new Error(`No guitar sample for MIDI ${midi}`);
    let player = players.get(midi);
    if (!player) {
      player = createAudioPlayer(sample);
      players.set(midi, player);
    }
    return player;
  };

  return (midi) => {
    const player = playerFor(midi);
    return {
      start() {
        void player.seekTo(0);
        player.play();
      },
      stop: () => player.pause(),
    };
  };
}
