import type { EarItem } from './ear';
import type { Attempt, Drill, InputMethod, Item } from './practice';

/** Attempts in time order; the Store already keeps them so, which skips the copy and sort. */
const byTime = (attempts: readonly Attempt[]) =>
  attempts.every((a, i) => i === 0 || attempts[i - 1].at <= a.at)
    ? attempts
    : [...attempts].sort((a, b) => a.at - b.at);

/** Attempts grouped by Item id, in one pass over the history. */
const byItem = (attempts: readonly Attempt[]) => {
  const groups = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const group = groups.get(a.itemId);
    if (group) group.push(a);
    else groups.set(a.itemId, [a]);
  }
  return (id: string): readonly Attempt[] => groups.get(id) ?? [];
};

/** Strength looks back over this many of an Item's latest Attempts. */
const STRENGTH_WINDOW = 5;

/** A correct answer at or under this response time scores full Strength. */
const FAST_MS = 2000;

/**
 * How well the guitarist knows one Item, from 0 to 1: the mean over its last
 * 5 Attempts of `2 s / responseMs` (capped at 1) when correct, 0 when wrong.
 * Tap and Play Attempts weigh the same. Never attempted is 0.
 */
export function strength(attempts: readonly Attempt[]): number {
  const recent = byTime(attempts).slice(-STRENGTH_WINDOW);
  if (recent.length === 0) return 0;
  const scores = recent.map((a) => (a.correct ? Math.min(1, FAST_MS / a.responseMs) : 0));
  return scores.reduce((sum, s) => sum + s, 0) / recent.length;
}

/** Share of a Stage's Items that must count for Mastery. */
const MASTERY_SHARE = 0.9;

/** The local calendar day of a Clock time, as a comparable number. */
const calendarDay = (at: number) => {
  const d = new Date(at);
  return d.getFullYear() * 10_000 + d.getMonth() * 100 + d.getDate();
};

/**
 * Mastery needs the median response time under this, per Drill × Input Method
 * (playing a note takes longer than tapping one; all 2 s until tuned).
 */
const MASTERY_MS: Record<Drill, Record<InputMethod, number>> = {
  name: { tap: 2000, play: 2000 },
  find: { tap: 2000, play: 2000 },
  degree: { tap: 2000, play: 2000 },
};

/** The Drill that asks an Item: its Direction on the Fretboard Track, Degree on the Ear Track. */
const drillOf = (item: Item | EarItem): Drill => ('direction' in item ? item.direction : 'degree');

/**
 * The latest Attempt of an Item that counts toward Mastery, or `null`. It counts
 * when that latest Attempt is correct and it has a correct Attempt on a later
 * calendar day than its first (the spaced gate).
 */
const countingAttempt = (attempts: readonly Attempt[]) => {
  const [first, ...rest] = byTime(attempts);
  if (!first) return null;
  const latest = rest.at(-1) ?? first;
  const spaced = rest.some((a) => a.correct && calendarDay(a.at) > calendarDay(first.at));
  return latest.correct && spaced ? latest : null;
};

const median = (values: readonly number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return Number.isInteger(mid) ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[Math.floor(mid)];
};

export type StageMastery = {
  readonly mastered: boolean;
  /** Items that count toward Mastery, out of the Stage's `total`. */
  readonly counted: number;
  readonly total: number;
};

/**
 * Whether a Stage, given as its Items, has reached Mastery on these Attempts:
 * at least 90% of its Items count, and for each Drill × Input Method among
 * their latest Attempts, the median response time is under its threshold.
 */
export function stageMastery(items: readonly (Item | EarItem)[], attempts: readonly Attempt[]): StageMastery {
  const attemptsOf = byItem(attempts);
  const responses = new Map<string, number[]>();
  let counted = 0;
  for (const item of items) {
    const latest = countingAttempt(attemptsOf(item.id));
    if (!latest) continue;
    counted++;
    const group = `${drillOf(item)}/${latest.inputMethod}`;
    const ms = responses.get(group);
    if (ms) ms.push(latest.responseMs);
    else responses.set(group, [latest.responseMs]);
  }
  const fastEnough = [...responses].every(([group, ms]) => {
    const [drill, inputMethod] = group.split('/') as [Drill, InputMethod];
    return median(ms) < MASTERY_MS[drill][inputMethod];
  });
  // An empty Stage is never mastered: `every` and 0 ≥ 0 would both say yes.
  const mastered = items.length > 0 && counted >= MASTERY_SHARE * items.length && fastEnough;
  return { mastered, counted, total: items.length };
}

/** Days until an Item is due again, by its streak of consecutive correct Attempts (capped). */
const REVIEW_DAYS = [0, 1, 3, 7, 14];

/**
 * When an Item falls due, or `null` if never attempted. A missed Item is due
 * at once; otherwise at the start of the local day its review interval reaches.
 */
const dueAt = (attempts: readonly Attempt[]) => {
  const sorted = byTime(attempts);
  const latest = sorted.at(-1);
  if (!latest) return null;
  const misses = sorted.map((a) => a.correct).lastIndexOf(false);
  const streak = sorted.length - 1 - misses;
  if (streak === 0) return latest.at;
  const d = new Date(latest.at);
  const days = REVIEW_DAYS[Math.min(streak, REVIEW_DAYS.length - 1)];
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
};

/**
 * The Fretboard Track's Scheduler: picks the next Item from `candidates`. Due Items come first,
 * most overdue first; otherwise the weakest, with never-attempted Items at
 * Strength 0. Ties are broken with `random`.
 */
export function pickItem<T extends Pick<Item, 'id'>>(
  candidates: readonly T[],
  attempts: readonly Attempt[],
  now: number,
  random: () => number = Math.random,
): T {
  // Lower ranks first: overdue Items rank by minus how long they've been due,
  // the rest by Strength (0–1), offset to rank after every due Item.
  const attemptsOf = byItem(attempts);
  const rank = (item: T) => {
    const own = attemptsOf(item.id);
    const due = dueAt(own);
    return due !== null && due <= now ? due - now : 1 + strength(own);
  };
  const ranked = candidates.map((item) => ({ item, rank: rank(item) }));
  const best = Math.min(...ranked.map((r) => r.rank));
  const tied = ranked.filter((r) => r.rank === best);
  return tied[Math.floor(random() * tied.length)].item;
}

/** The Ear Track never makes one Item more than this many times as likely as another. */
const MAX_LEAN = 2;

/**
 * The Ear Track's Scheduler: draws the next Item from `candidates` at random, leaning
 * towards due and weak Items, but never so far that guessing beats listening (ADR 0004).
 */
export function drawItem<T extends Pick<Item, 'id'>>(
  candidates: readonly T[],
  attempts: readonly Attempt[],
  now: number,
  random: () => number,
): T {
  const attemptsOf = byItem(attempts);
  const weights = candidates.map(({ id }) => {
    const own = attemptsOf(id);
    const due = dueAt(own);
    return due !== null && due <= now ? MAX_LEAN : MAX_LEAN - (MAX_LEAN - 1) * strength(own);
  });
  let left = random() * weights.reduce((sum, w) => sum + w, 0);
  const drawn = weights.findIndex((w) => (left -= w) < 0);
  return candidates.at(drawn)!; // rounding can leave none drawn (-1), which is the last one
}
