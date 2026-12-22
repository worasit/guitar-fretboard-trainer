import type { Clock, Player, Sound } from '../engine/ports';

/** One sampled note, ready to sound. */
export type Voice = {
  /** Plays the note from its start, restarting it if it is still sounding. */
  start(): void;
  stop(): void;
};

/** How long each kind of Sound holds before `play` resolves: the Cadence's pulse, and the target's ring. */
export const SOUND_MS = { chord: 900, note: 1500 } as const;

type SampledPlayerOptions = {
  /** The Voice for a MIDI note. */
  voice: (midi: number) => Voice;
  clock: Clock;
};

/**
 * A Player over sampled notes: a chord strikes its notes together, and each new
 * Sound cuts the one before so the target never blurs into the last chord.
 */
export function createSampledPlayer({ voice, clock }: SampledPlayerOptions): Player {
  let sounding: Voice[] = [];

  return {
    play(sound: Sound) {
      sounding.forEach((v) => v.stop());
      const midis = sound.kind === 'chord' ? sound.midis : [sound.midi];
      sounding = midis.map(voice);
      sounding.forEach((v) => v.start());
      return new Promise<void>((resolve) => {
        clock.setTimeout(resolve, SOUND_MS[sound.kind]);
      });
    },
  };
}
