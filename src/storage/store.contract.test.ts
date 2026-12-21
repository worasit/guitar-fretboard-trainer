import { InMemoryStore } from '../engine/inMemoryStore';
import type { Store } from '../engine/ports';
import type { Attempt } from '../engine/practice';
import type { Settings } from '../engine/settings';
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

  it('starts with the default settings: Silent Mode off, high E on top, the Strat', () => {
    const store = createStore();

    expect(store.settings()).toEqual({
      silentMode: false,
      stringOrder: 'highOnTop',
      guitarProfile: 'strat22',
    });
  });

  it('changes only the settings it is given', () => {
    const store = createStore();

    store.updateSettings({ silentMode: true });
    store.updateSettings({ guitarProfile: 'boden24' });

    expect(store.settings()).toEqual({
      silentMode: true,
      stringOrder: 'highOnTop',
      guitarProfile: 'boden24',
    });
  });

  it('reads back a setting value it no longer recognises as that setting’s default', () => {
    const store = createStore();

    store.updateSettings({ guitarProfile: 'removedProfile' as Settings['guitarProfile'] });

    expect(store.settings().guitarProfile).toBe('strat22');
  });

  it('leaves a setting unchanged when its change is undefined', () => {
    const store = createStore();
    store.updateSettings({ silentMode: true });

    store.updateSettings({ silentMode: undefined });

    expect(store.settings().silentMode).toBe(true);
  });
});
