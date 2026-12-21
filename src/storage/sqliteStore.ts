import type { Store } from '../engine/ports';
import type { Attempt, InputMethod } from '../engine/practice';
import { type Settings, settingsFrom } from '../engine/settings';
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

/** A Store that keeps Attempts and settings in SQLite, so they survive an app restart. */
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

  settings() {
    const rows = this.db.all<SettingRow>('SELECT key, value FROM settings');
    return settingsFrom(Object.fromEntries(rows.map((row) => [row.key, JSON.parse(row.value)])));
  }

  updateSettings(changes: Partial<Settings>) {
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined) continue;
      this.db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
        key,
        JSON.stringify(value),
      ]);
    }
  }
}
