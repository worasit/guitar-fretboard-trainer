import type { GuitarProfile, Position } from '../instrument/guitarProfile';
import { stageMastery, type StageMastery } from './learning';
import type { StageClear } from './ports';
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

type StageRef = Pick<Stage, 'level' | 'stage'>;

/** Whether two refer to the same Stage of a Track. */
export const sameStage = (a: StageRef, b: StageRef) => a.level === b.level && a.stage === b.stage;

/** Whether Stage `a` comes no later than Stage `b`: Levels in order, then Stages within a Level. */
const notAfter = (a: StageRef, b: StageRef) => a.level < b.level || (a.level === b.level && a.stage <= b.stage);

/**
 * The Fretboard Stages open to Sessions: the one the guitarist is on and every Stage
 * before it, since each of those is Cleared (ADR 0003).
 */
export const unlockedStages = (profile: GuitarProfile, current: Stage): Stage[] =>
  level1Stages(profile).filter((stage) => notAfter(stage, current));

/** Whether a Fretboard Stage is among these Clears. */
const isCleared = (stage: Stage, cleared: readonly StageClear[]) =>
  cleared.some((c) => c.track === 'fretboard' && sameStage(c, stage));

/**
 * Where the guitarist is on the Fretboard Track: the first Stage neither
 * Cleared nor mastered (or the last Stage, once all are), with its Mastery.
 * A Cleared Stage stays behind the guitarist even when its Mastery slips (ADR 0003).
 */
export function fretboardProgress(
  profile: GuitarProfile,
  attempts: readonly Attempt[],
  cleared: readonly StageClear[],
): TrackProgress {
  const stages = level1Stages(profile);
  for (const stage of stages) {
    const mastery = stageMastery(stageItems(profile, stage), attempts);
    const behind = isCleared(stage, cleared) || mastery.mastered;
    if (!behind || stage === stages.at(-1)) return { stage, ...mastery };
  }
  throw new Error('Level 1 has no Stages');
}

/**
 * The Stages these Attempts now Clear, in order: each one Unlocked (the first,
 * or the one after a Cleared Stage), not yet Cleared, and at Mastery. One that
 * reached Mastery before its Unlock clears with the Stage before it (ADR 0003).
 */
export function stagesToClear(
  profile: GuitarProfile,
  attempts: readonly Attempt[],
  cleared: readonly StageClear[],
): Stage[] {
  const clearing: Stage[] = [];
  for (const stage of level1Stages(profile)) {
    if (isCleared(stage, cleared)) continue;
    if (!stageMastery(stageItems(profile, stage), attempts).mastered) break;
    clearing.push(stage);
  }
  return clearing;
}
