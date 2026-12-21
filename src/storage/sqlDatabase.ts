export type SqlValue = string | number | null;

/**
 * The slice of a synchronous SQLite connection the SqliteStore needs.
 * On device it wraps expo-sqlite; in tests, Node's built-in `node:sqlite`.
 */
export interface SqlDatabase {
  exec(sql: string): void;
  run(sql: string, params?: readonly SqlValue[]): void;
  all<Row>(sql: string, params?: readonly SqlValue[]): Row[];
}
