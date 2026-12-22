import { cadence, type Degree, degreeSemitones, type KeyQuality, type PitchClass } from './theory';

/** The Ear Track's Levels: Degrees, Melodies and Progressions. */
export type EarLevel = '7A' | '7B' | '7C';

/** An Ear Track Item: one Degree × Key Quality (e.g. "♭3 in major"). */
export type EarItem = {
  /** Stable id encoding Track, Level and content, e.g. `ear/L7A/major/d3`. */
  readonly id: string;
  readonly degree: Degree;
  readonly keyQuality: KeyQuality;
};

/** One Stage of Level 7A Degrees: the Degrees it asks for, in one Key Quality. */
export type EarStage = {
  readonly level: '7A';
  readonly stage: number;
  readonly keyQuality: KeyQuality;
  readonly degrees: readonly Degree[];
};

/** 7A Stage 1: Degrees 1, 3 and 5 in a major key, any octave. */
export const DEGREES_STAGE_1: EarStage = { level: '7A', stage: 1, keyQuality: 'major', degrees: ['1', '3', '5'] };

export const earItem = (degree: Degree, keyQuality: KeyQuality): EarItem => ({
  id: `ear/L7A/${keyQuality}/d${degree}`,
  degree,
  keyQuality,
});

export const earStageItems = ({ degrees, keyQuality }: EarStage): EarItem[] =>
  degrees.map((degree) => earItem(degree, keyQuality));

/** The Cadence is voiced with its tonic in the octave from C3 (MIDI 48) up to B3. */
export const cadenceTonicMidi = (tonic: PitchClass) => 48 + tonic;

/** The lowest and highest notes a target may sound: open low E (E2) to the 12th fret of high E (E5). */
export const TARGET_RANGE = { low: 40, high: 76 } as const;

/**
 * The MIDI note a Prompt plays for `degree` above the Cadence's tonic. 7A Stages 1–3
 * accept any octave, so the octave is the engine's choice.
 *
 * @param tonicMidi the Cadence's tonic, from `cadenceTonicMidi`
 * @param random a number in [0, 1), so tests can pin the choice
 * @returns a note with the Degree's pitch class, within `TARGET_RANGE`
 */
export function targetMidi(tonicMidi: number, degree: Degree, random: () => number): number {
  const pitchClass = (tonicMidi + degreeSemitones(degree)) % 12;
  // Never a pitch of the Cadence's last chord, so the Degree can't be matched to what just rang.
  const finalChord = cadence(tonicMidi).at(-1)!;
  const candidates: number[] = [];
  for (let midi = TARGET_RANGE.low; midi <= TARGET_RANGE.high; midi++) {
    if (midi % 12 === pitchClass && !finalChord.includes(midi)) candidates.push(midi);
  }
  return candidates[Math.floor(random() * candidates.length)];
}
