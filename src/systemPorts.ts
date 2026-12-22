import { nativeStrike } from './audio/nativeStrike';
import { createSampledPlayer } from './audio/sampledPlayer';
import type { Clock, PitchSource, Ports } from './engine/ports';
import { openExpoSqlDatabase } from './storage/expoSqlDatabase';
import { SqliteStore } from './storage/sqliteStore';

const systemClock: Clock = {
  now: () => Date.now(),
  setTimeout(callback, ms) {
    const handle = setTimeout(callback, ms);
    return () => clearTimeout(handle);
  },
};

// Until the native pitch module lands, the app does not listen: the Tap drills don't need it.
const noPitchSource: PitchSource = { subscribe: () => () => {} };

/** The ports the app runs with on device. */
export const systemPorts = (): Ports => ({
  pitchSource: noPitchSource,
  player: createSampledPlayer({ strike: nativeStrike(), clock: systemClock }),
  store: new SqliteStore(openExpoSqlDatabase('fretboard.db')),
  clock: systemClock,
});
