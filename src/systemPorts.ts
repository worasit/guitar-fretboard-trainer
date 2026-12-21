import { InMemoryStore } from './engine/inMemoryStore';
import type { Clock, PitchSource, Player, Ports } from './engine/ports';

const systemClock: Clock = {
  now: () => Date.now(),
  setTimeout(callback, ms) {
    const handle = setTimeout(callback, ms);
    return () => clearTimeout(handle);
  },
};

// Until the native pitch module and sample player land, the app neither
// listens nor plays: Name-this-fret by Tap needs neither.
const silentPlayer: Player = { play: async () => {} };
const noPitchSource: PitchSource = { subscribe: () => () => {} };

/** The ports the app runs with on device. */
export const systemPorts = (): Ports => ({
  pitchSource: noPitchSource,
  player: silentPlayer,
  store: new InMemoryStore(),
  clock: systemClock,
});
