import { render, screen } from '@testing-library/react-native';

import { InMemoryStore } from '../engine/inMemoryStore';
import type { Attempt } from '../engine/practice';
import { STRAT } from '../instrument/guitarProfile';
import { HomeScreen } from './HomeScreen';

const DAY = 24 * 60 * 60 * 1000;

/** Level 1 Item ids for frets `from`–`to`, both Directions. */
const itemIds = (from: number, to: number) =>
  (['name', 'find'] as const).flatMap((direction) =>
    [1, 2, 3, 4, 5, 6].flatMap((s) =>
      Array.from({ length: to - from + 1 }, (_, f) => `fretboard/L1/${direction}/s${s}f${from + f}`),
    ),
  );

/** Each Item answered correctly in 1 s on day 0 and again on day 1. */
const spaced = (ids: string[]): Attempt[] =>
  ids.flatMap((itemId) =>
    [0, DAY].map((at) => ({ itemId, at, correct: true, responseMs: 1_000, inputMethod: 'tap' as const })),
  );

const renderHome = async (attempts: Attempt[]) => {
  const store = new InMemoryStore();
  attempts.forEach((a) => store.recordAttempt(a));
  await render(<HomeScreen profile={STRAT} store={store} onPickDrill={() => {}} />);
};

describe('HomeScreen', () => {
  it('shows each Track’s current Stage and how far it is toward Mastery', async () => {
    await renderHome(spaced(itemIds(0, 4)));

    expect(screen.getByText('Fretboard Track')).toBeOnTheScreen();
    expect(screen.getByText('Level 1 Notes · Stage 1 (frets 0–12)')).toBeOnTheScreen();
    expect(screen.getByText('60 of 156 Items toward Mastery')).toBeOnTheScreen();
    expect(screen.getByText('Ear Track')).toBeOnTheScreen();
  });

  it('moves on to Stage 2 once Stage 1 is mastered', async () => {
    await renderHome(spaced(itemIds(0, 12)));

    expect(screen.getByText('Level 1 Notes · Stage 2 (frets 13–22)')).toBeOnTheScreen();
    expect(screen.getByText('0 of 120 Items toward Mastery')).toBeOnTheScreen();
  });

  it('shows Mastery once the last Stage is mastered', async () => {
    await renderHome(spaced(itemIds(0, 22)));

    expect(screen.getByText('Level 1 Notes · Stage 2 (frets 13–22)')).toBeOnTheScreen();
    expect(screen.getByText('Mastered')).toBeOnTheScreen();
  });
});
