import { DEFAULT_SETTINGS, type Settings, type StageClear, type Store } from '../engine/ports';
import type { Attempt, InputMethod } from '../engine/practice';
import { migrate } from './migrations';
import type { SqlDatabase } from './sqlDatabase';

/** Settings are key/value rows over the defaults, so a new setting needs no migration. */
type SettingRow = { key: string; value: string };

type AttemptRow = {
  item_id: string;
  at: number;
  correct: number;
  response_ms: number;
  input_method: InputMethod;
};

/** Which stored values each setting accepts; anything else reads back as the default. */
const ACCEPTS: { [K in keyof Settings]: (value: unknown) => boolean } = {
  silentMode: (value) => typeof value === 'boolean',
};

/** A Store that keeps Attempts and Settings in SQLite, so they survive an app restart. */
export class SqliteStore implements Store {
  constructor(private readonly db: SqlDatabase) {
    migrate(db);
  }

  recordAttempt(attempt: Attempt) {
    this.db.run(
      'INSERT INTO attempts (item_id, at, correct, response_ms, input_method) VALUES (?, ?, ?, ?, ?)',
      [attempt.itemId, attempt.at, attempt.correct ? 1 : 0, attempt.responseMs, attempt.inputMethod],
    );
  }

  attempts() {
    return this.db
      .all<AttemptRow>('SELECT item_id, at, correct, response_ms, input_method FROM attempts ORDER BY id')
      .map(
        (row): Attempt => ({
          itemId: row.item_id,
          at: row.at,
          correct: row.correct === 1,
          responseMs: row.response_ms,
          inputMethod: row.input_method,
        }),
      );
  }

  clearStage(clear: StageClear) {
    this.db.run('INSERT OR IGNORE INTO stage_clears (track, level, stage, at) VALUES (?, ?, ?, ?)', [
      clear.track,
      clear.level,
      clear.stage,
      clear.at,
    ]);
  }

  cleared() {
    return this.db.all<StageClear>('SELECT track, level, stage, at FROM stage_clears ORDER BY rowid');
  }

  /** Stored values over the defaults; a value from an older or newer app falls back to its default. */
  settings() {
    const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const row of this.db.all<SettingRow>('SELECT key, value FROM settings')) {
      const value: unknown = JSON.parse(row.value);
      if (row.key in ACCEPTS && ACCEPTS[row.key as keyof Settings](value)) settings[row.key] = value;
    }
    return settings as Settings;
  }

  saveSettings(settings: Settings) {
    for (const [key, value] of Object.entries(settings)) {
      this.db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
        key,
        JSON.stringify(value),
      ]);
    }
  }
}
