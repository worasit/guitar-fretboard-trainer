import type { Position } from '../instrument/guitarProfile';
import type { Stage } from './curriculum';

/** Which way a fretboard fact is recalled (see ADR-0001). */
export type Direction = 'name' | 'find';

/** A Fretboard Track Item: one Position × Direction. */
export type Item = {
  /** Stable id encoding Track, Level and content, e.g. `fretboard/L1/name/s6f5`. */
  readonly id: string;
  readonly position: Position;
  readonly direction: Direction;
};

/** A kind of exercise: Name-this-fret, Find-on-string, or Degree. */
export type Drill = Direction | 'degree';

export type InputMethod = 'tap' | 'play';

/** One concrete question for one Item. */
export type Prompt = {
  readonly item: Item;
  /** The Stage the Item belongs to: any Unlocked Stage, not only the one the guitarist is on. */
  readonly stage: Stage;
  /** How this Prompt is answered: Tap whenever Silent Mode is on. */
  readonly inputMethod: InputMethod;
  /** Clock time the Prompt was shown; response time is measured from here. */
  readonly shownAt: number;
};

/** One answer to one Item. */
export type Attempt = {
  readonly itemId: string;
  readonly at: number;
  readonly correct: boolean;
  readonly responseMs: number;
  readonly inputMethod: InputMethod;
};
