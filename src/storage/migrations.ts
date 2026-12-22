import type { SqlDatabase } from './sqlDatabase';

/**
 * Schema migrations, in order. Migration `n` (1-based) takes the database
 * from schema version n-1 to n; the version lives in `PRAGMA user_version`.
 * Never edit a shipped migration: append a new one.
 */
export const MIGRATIONS: readonly string[] = [
  // 1: Attempts, each with its Input Method.
  `CREATE TABLE attempts (
    id INTEGER PRIMARY KEY,
    item_id TEXT NOT NULL,
    at INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    response_ms INTEGER NOT NULL,
    input_method TEXT NOT NULL
  )`,
  // 2: Settings as key/value rows over the defaults in code.
  `CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  // 3: Cleared Stages, one row each, never deleted (ADR 0003). Seeded by the engine, not here.
  // `level` also holds Ear Levels: INTEGER is only an affinity, so '7A' stays text and 1 a number.
  `CREATE TABLE stage_clears (
    track TEXT NOT NULL,
    level INTEGER NOT NULL,
    stage INTEGER NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (track, level, stage)
  )`,
];

/**
 * Brings `db` up to the latest schema version, applying only what it lacks.
 * Each step commits with its version bump, so a crash leaves a clean earlier
 * version to resume from. A database newer than this code is refused rather
 * than written to with a schema it doesn't understand.
 */
export const migrate = (db: SqlDatabase) => {
  const [{ user_version: current }] = db.all<{ user_version: number }>('PRAGMA user_version');
  if (current > MIGRATIONS.length) {
    throw new Error(
      `Database schema v${current} is newer than this app understands (v${MIGRATIONS.length}).`,
    );
  }
  for (let version = current + 1; version <= MIGRATIONS.length; version++) {
    db.exec('BEGIN');
    try {
      db.exec(MIGRATIONS[version - 1]);
      db.exec(`PRAGMA user_version = ${version}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
};
