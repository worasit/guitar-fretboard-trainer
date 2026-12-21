/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite';
import type { SqlDatabase, SqlValue } from './sqlDatabase';

/** A SqlDatabase on Node's built-in SQLite, so tests run real SQL. */
export const openNodeSqlDatabase = (path: string): SqlDatabase => {
  const db = new DatabaseSync(path);
  return {
    exec: (sql) => db.exec(sql),
    run: (sql, params = []) => {
      db.prepare(sql).run(...params);
    },
    all: <Row>(sql: string, params: readonly SqlValue[] = []) =>
      db.prepare(sql).all(...params) as Row[],
  };
};
