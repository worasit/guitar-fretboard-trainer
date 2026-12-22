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

/** Whether a key is major or minor; with a Degree it identifies an Ear Track Item. */
export type KeyQuality = 'major' | 'minor';

/** A note's role against the tonic, numbered on the major scale with ♭/♯ for alterations, e.g. `♭3`. */
export type Degree = string;

/** Semitones above the tonic of each Degree, measured on the major scale. */
const DEGREE_SEMITONES: Record<Degree, number> = {
  '1': 0,
  '♭2': 1,
  '2': 2,
  '♭3': 3,
  '3': 4,
  '4': 5,
  '♯4': 6,
  '♭5': 6,
  '5': 7,
  '♭6': 8,
  '6': 9,
  '♭7': 10,
  '7': 11,
};

export const degreeSemitones = (degree: Degree) => {
  const semitones = DEGREE_SEMITONES[degree];
  if (semitones === undefined) throw new Error(`Not a Degree: ${degree}`);
  return semitones;
};

/** The usual name of each major key by tonic: flats for the flat keys, F♯ over G♭. */
const MAJOR_KEY_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

export const majorKeyName = (tonic: PitchClass) => MAJOR_KEY_NAMES[tonic];

const MAJOR_TRIAD = [0, 4, 7];

/** The I–IV–V–I Cadence on `tonicMidi`: root-position major triads, each as MIDI notes. */
export const cadence = (tonicMidi: number): number[][] =>
  [0, 5, 7, 0].map((root) => MAJOR_TRIAD.map((step) => tonicMidi + root + step));
