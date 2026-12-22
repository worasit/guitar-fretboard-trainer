import { InMemoryStore } from '../engine/inMemoryStore';
import type { Store } from '../engine/ports';
import type { Attempt } from '../engine/practice';
import { openNodeSqlDatabase } from './nodeSqlDatabase';
import { SqliteStore } from './sqliteStore';

/** Every Store adapter must pass this suite. */
const adapters: [string, () => Store][] = [
  ['InMemoryStore', () => new InMemoryStore()],
  ['SqliteStore', () => new SqliteStore(openNodeSqlDatabase(':memory:'))],
];

const tapAttempt: Attempt = {
  itemId: 'fretboard/L1/name/s6f5',
  at: 1_766_300_000_000,
  correct: true,
  responseMs: 1_250,
  inputMethod: 'tap',
};

describe.each(adapters)('%s honours the Store contract', (_name, createStore) => {
  it('reads back a recorded Attempt with every field, including its Input Method', () => {
    const store = createStore();

    store.recordAttempt(tapAttempt);

    expect(store.attempts()).toEqual([tapAttempt]);
  });

  it('starts with Silent Mode off', () => {
    const store = createStore();

    expect(store.settings()).toEqual({ silentMode: false });
  });

  it('reads back the settings it saved', () => {
    const store = createStore();

    store.saveSettings({ silentMode: true });

    expect(store.settings()).toEqual({ silentMode: true });
  });

  it('starts with no Stage Cleared', () => {
    const store = createStore();

    expect(store.cleared()).toEqual([]);
  });

  it('reads back each Stage it Cleared, in the order they were Cleared', () => {
    const store = createStore();

    store.clearStage({ track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 });
    store.clearStage({ track: 'fretboard', level: 1, stage: 2, at: 1_766_400_000_000 });

    expect(store.cleared()).toEqual([
      { track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 },
      { track: 'fretboard', level: 1, stage: 2, at: 1_766_400_000_000 },
    ]);
  });

  it('keeps the first Clear of a Stage: Clearing it again changes nothing', () => {
    const store = createStore();

    store.clearStage({ track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 });
    store.clearStage({ track: 'fretboard', level: 1, stage: 1, at: 1_766_400_000_000 });

    expect(store.cleared()).toEqual([{ track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 }]);
  });

  it('keeps Clears from both Tracks, each with its Level as it was given', () => {
    const store = createStore();

    store.clearStage({ track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 });
    store.clearStage({ track: 'ear', level: '7A', stage: 1, at: 1_766_400_000_000 });
    store.clearStage({ track: 'ear', level: '7A', stage: 1, at: 1_766_500_000_000 });

    expect(store.cleared()).toEqual([
      { track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 },
      { track: 'ear', level: '7A', stage: 1, at: 1_766_400_000_000 },
    ]);
  });
});
