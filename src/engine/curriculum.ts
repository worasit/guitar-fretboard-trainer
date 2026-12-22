import type { GuitarProfile, Position } from '../instrument/guitarProfile';
import { stageMastery, type StageMastery } from './learning';
import type { Attempt, Direction, Item } from './practice';

/** One Stage of a Fretboard Level: its own fret range and its own Mastery gate. */
export type Stage = {
  readonly level: number;
  readonly stage: number;
  readonly frets: { readonly from: number; readonly to: number };
};

/** The Fretboard Track's Levels by number, named as in the spec. */
const FRETBOARD_LEVEL_NAMES: Record<number, string> = {
  1: 'Notes',
  2: 'Octaves',
  3: 'Intervals',
  4: 'Triads & inversions',
  5: '7th arpeggios / chord tones',
  6: 'Scales & modes across the neck',
};

/** A Fretboard Level as the guitarist sees it, e.g. "Level 1 Notes". */
export const fretboardLevelTitle = (level: number) => `Level ${level} ${FRETBOARD_LEVEL_NAMES[level]}`;

/**
 * Level 1 Notes: Stage 1 is frets 0–12, Stage 2 the upper neck to the profile's
 * last fret. A neck that ends at fret 12 or before has only Stage 1.
 */
export const level1Stages = (profile: GuitarProfile): readonly Stage[] => {
  const lowerNeck: Stage = { level: 1, stage: 1, frets: { from: 0, to: Math.min(12, profile.fretCount) } };
  if (profile.fretCount <= 12) return [lowerNeck];
  return [lowerNeck, { level: 1, stage: 2, frets: { from: 13, to: profile.fretCount } }];
};

export const level1Item = (direction: Direction, position: Position): Item => ({
  id: `fretboard/L1/${direction}/s${position.string}f${position.fret}`,
  position,
  direction,
});

/** Every Position in a Stage's fret range, on every string. */
export const stagePositions = (profile: GuitarProfile, { frets }: Stage): Position[] =>
  profile.tuning.flatMap((_, i) =>
    Array.from({ length: frets.to - frets.from + 1 }, (_, f) => ({
      string: i + 1,
      fret: frets.from + f,
    })),
  );

/** A Level 1 Stage's Items: each of its Positions, both Name and Find. */
export const stageItems = (profile: GuitarProfile, stage: Stage): Item[] =>
  stagePositions(profile, stage).flatMap((p) => [level1Item('name', p), level1Item('find', p)]);

export type TrackProgress = { readonly stage: Stage } & StageMastery;

/**
 * Where the guitarist is on the Fretboard Track: the first Stage not yet
 * mastered (or the last Stage, once all are), with its Mastery.
 */
export function fretboardProgress(
  profile: GuitarProfile,
  attempts: readonly Attempt[],
): TrackProgress {
  const stages = level1Stages(profile);
  for (const stage of stages) {
    const mastery = stageMastery(stageItems(profile, stage), attempts);
    if (!mastery.mastered || stage === stages.at(-1)) return { stage, ...mastery };
  }
  throw new Error('Level 1 has no Stages');
}

/** How many Stages, counted from the first, the guitarist has mastered. */
export const stagesMastered = (profile: GuitarProfile, { stage, mastered }: TrackProgress) =>
  level1Stages(profile).findIndex((s) => s.stage === stage.stage) + (mastered ? 1 : 0);
