import type { Clock, Player } from '../engine/ports';

/**
 * Sounds notes together, cutting whatever was sounding, and resolves as they start.
 * They fade out by `ringMs`, or ring to their end when it is `null`.
 */
export type Strike = (midis: readonly number[], ringMs: number | null) => Promise<void>;

/** How long each kind of Sound holds before `play` resolves: the Cadence's pulse, and the target's ring. */
export const SOUND_MS = { chord: 900, note: 1500 } as const;

/** A Player over sampled notes. A chord is one strike, so its notes cannot drift apart. */
export function createSampledPlayer({ strike, clock }: { strike: Strike; clock: Clock }): Player {
  return {
    async play(sound) {
      if (sound.kind === 'chord') await strike(sound.midis, SOUND_MS.chord);
      else await strike([sound.midi], null);
      await new Promise<void>((resolve) => {
        clock.setTimeout(resolve, SOUND_MS[sound.kind]);
      });
    },
  };
}
