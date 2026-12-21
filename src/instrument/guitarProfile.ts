/**
 * One playable spot on the fretboard. Strings are numbered the guitarist's
 * way: string 1 is the thinnest (high E), string 6 the thickest (low E).
 * Fret 0 is the open string.
 */
export type Position = {
  readonly string: number;
  readonly fret: number;
};

export const samePosition = (a: Position, b: Position) =>
  a.string === b.string && a.fret === b.fret;

export type Inlay = {
  readonly fret: number;
  readonly double: boolean;
};

/** A description of one physical guitar. */
export type GuitarProfile = {
  readonly name: string;
  /** Open-string notes from string 1 (high) to the last string (low). */
  readonly tuning: readonly string[];
  readonly fretCount: number;
  readonly handedness: 'right' | 'left';
  readonly inlays: readonly Inlay[];
};

const single = (fret: number): Inlay => ({ fret, double: false });

export const STRAT: GuitarProfile = {
  name: 'Fender American Ultra II Stratocaster',
  tuning: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'],
  fretCount: 22,
  handedness: 'right',
  inlays: [
    single(3),
    single(5),
    single(7),
    single(9),
    { fret: 12, double: true },
    single(15),
    single(17),
    single(19),
    single(21),
  ],
};
