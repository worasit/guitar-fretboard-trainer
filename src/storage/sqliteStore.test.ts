import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Attempt } from '../engine/practice';
import { openNodeSqlDatabase } from './nodeSqlDatabase';
import { SqliteStore } from './sqliteStore';

let dir: string;
let path: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'fretboard-store-'));
  path = join(dir, 'fretboard.db');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

/** Opens the database file on a fresh connection, as the app does at launch. */
const launchApp = () => new SqliteStore(openNodeSqlDatabase(path));

const playAttempt: Attempt = {
  itemId: 'fretboard/L1/find/s3f7',
  at: 1_766_300_100_000,
  correct: false,
  responseMs: 3_400,
  inputMethod: 'play',
};

describe('SqliteStore', () => {
  it('on a fresh install starts empty, with the default settings, and keeps its first Attempt', () => {
    const fresh = launchApp();

    expect(fresh.attempts()).toEqual([]);
    expect(fresh.settings().silentMode).toBe(false);

    fresh.recordAttempt(playAttempt);
    expect(launchApp().attempts()).toEqual([playAttempt]);
  });

  it('keeps Attempts and settings across an app restart', () => {
    const before = launchApp();
    before.recordAttempt(playAttempt);
    before.saveSettings({ silentMode: true });

    const after = launchApp();

    expect(after.attempts()).toEqual([playAttempt]);
    expect(after.settings().silentMode).toBe(true);
  });

  it('upgrades a version-1 database without losing its Attempts', () => {
    // Schema version 1, frozen as written: Attempts only, no settings yet.
    openNodeSqlDatabase(path).exec(`
      CREATE TABLE attempts (
        id INTEGER PRIMARY KEY,
        item_id TEXT NOT NULL,
        at INTEGER NOT NULL,
        correct INTEGER NOT NULL,
        response_ms INTEGER NOT NULL,
        input_method TEXT NOT NULL
      );
      INSERT INTO attempts (item_id, at, correct, response_ms, input_method)
        VALUES ('fretboard/L1/find/s3f7', 1766300100000, 0, 3400, 'play');
      PRAGMA user_version = 1;
    `);

    const upgraded = launchApp();
    upgraded.saveSettings({ silentMode: true });

    expect(upgraded.attempts()).toEqual([playAttempt]);
    expect(launchApp().settings().silentMode).toBe(true);
  });

  it('keeps the Fretboard Clears of a version-3 database, and adds Ear Clears beside them', () => {
    // Schema version 3, frozen as written, from when only Fretboard Stages were Cleared.
    openNodeSqlDatabase(path).exec(`
      CREATE TABLE attempts (
        id INTEGER PRIMARY KEY,
        item_id TEXT NOT NULL,
        at INTEGER NOT NULL,
        correct INTEGER NOT NULL,
        response_ms INTEGER NOT NULL,
        input_method TEXT NOT NULL
      );
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE stage_clears (
        track TEXT NOT NULL,
        level INTEGER NOT NULL,
        stage INTEGER NOT NULL,
        at INTEGER NOT NULL,
        PRIMARY KEY (track, level, stage)
      );
      INSERT INTO stage_clears (track, level, stage, at) VALUES ('fretboard', 1, 1, 1766300000000);
      PRAGMA user_version = 3;
    `);

    launchApp().clearStage({ track: 'ear', level: '7A', stage: 1, at: 1_766_400_000_000 });

    expect(launchApp().cleared()).toEqual([
      { track: 'fretboard', level: 1, stage: 1, at: 1_766_300_000_000 },
      { track: 'ear', level: '7A', stage: 1, at: 1_766_400_000_000 },
    ]);
  });

  it('reads a stored setting value it does not recognise as that setting’s default', () => {
    launchApp();
    openNodeSqlDatabase(path).run('INSERT INTO settings (key, value) VALUES (?, ?)', [
      'silentMode',
      '"sometimes"',
    ]);

    expect(launchApp().settings()).toEqual({ silentMode: false });
  });
});
