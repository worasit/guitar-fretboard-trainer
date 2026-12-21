/** A note without octave, 0 = C … 11 = B. */
export type PitchClass = number;

const LETTERS: Record<string, PitchClass> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS: Record<string, number> = { '♯': 1, '#': 1, '♭': -1, b: -1 };

const NOTE = /^([A-G])([♯#♭b]*)(-?\d+)?$/;

/** Parses a spelling such as `F♯`, `G♭` or `E2` into its pitch class (and MIDI, if an octave is given). */
export function parseNote(name: string): { pitchClass: PitchClass; midi?: number } {
  const match = NOTE.exec(name);
  if (!match) throw new Error(`Not a note name: ${name}`);
  const [, letter, accidentals, octave] = match;
  const semitones = LETTERS[letter] + [...accidentals].reduce((sum, a) => sum + ACCIDENTALS[a], 0);
  return {
    pitchClass: mod12(semitones),
    // Scientific pitch notation: C4 = MIDI 60.
    midi: octave === undefined ? undefined : (Number(octave) + 1) * 12 + semitones,
  };
}

export const pitchClassOf = (midi: number): PitchClass => mod12(midi);

/** The Level 1 spellings of each pitch class: naturals alone, black keys as sharp then flat. */
const SPELLINGS: readonly (readonly string[])[] = [
  ['C'],
  ['C♯', 'D♭'],
  ['D'],
  ['D♯', 'E♭'],
  ['E'],
  ['F'],
  ['F♯', 'G♭'],
  ['G'],
  ['G♯', 'A♭'],
  ['A'],
  ['A♯', 'B♭'],
  ['B'],
];

export const spellingsOf = (pitchClass: PitchClass) => SPELLINGS[pitchClass];

/** All twelve pitch classes, C first: the note buttons of a Name answer. */
export const PITCH_CLASSES: readonly PitchClass[] = SPELLINGS.map((_, pc) => pc);

const mod12 = (n: number) => ((n % 12) + 12) % 12;
