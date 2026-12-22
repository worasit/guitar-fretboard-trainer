import { openDatabaseSync } from 'expo-sqlite';
import type { SqlDatabase } from './sqlDatabase';

/** A SqlDatabase on the device, in the app's sandbox. */
export const openExpoSqlDatabase = (name: string): SqlDatabase => {
  const db = openDatabaseSync(name);
  return {
    exec: (sql) => db.execSync(sql),
    run: (sql, params = []) => {
      db.runSync(sql, [...params]);
    },
    all: (sql, params = []) => db.getAllSync(sql, [...params]),
  };
};
