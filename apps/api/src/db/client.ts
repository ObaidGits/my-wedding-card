import Database, { Database as BetterSqlite3Database } from 'better-sqlite3';
import { drizzle, BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

let sqliteDbInstance: BetterSqlite3Database | null = null;
let drizzleInstance: BetterSQLite3Database<typeof schema> | null = null;

export function getDatabase(dbPath?: string): BetterSqlite3Database {
  if (sqliteDbInstance) {
    if (!dbPath || sqliteDbInstance.name === dbPath) {
      return sqliteDbInstance;
    }
    try {
      sqliteDbInstance.close();
    } catch {
      // ignore
    }
    sqliteDbInstance = null;
    drizzleInstance = null;
  }

  const targetPath =
    dbPath || process.env.DATABASE_PATH || path.resolve(process.cwd(), 'data', 'wedding.db');

  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(targetPath);

  // High performance & resilience configuration
  if (targetPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }
  db.pragma('synchronous = NORMAL');
  db.pragma('foreign_keys = ON');

  sqliteDbInstance = db;
  drizzleInstance = drizzle(db, { schema });
  return db;
}

export function getDrizzle(): BetterSQLite3Database<typeof schema> {
  if (!drizzleInstance) {
    getDatabase();
  }
  return drizzleInstance!;
}

export function closeDatabase(): void {
  if (sqliteDbInstance) {
    try {
      sqliteDbInstance.close();
    } catch {
      // ignore
    }
    sqliteDbInstance = null;
    drizzleInstance = null;
  }
}

// Proxied Drizzle client to allow test isolation with :memory:
export const db = new Proxy({} as BetterSQLite3Database<typeof schema>, {
  get(_target, prop, receiver) {
    const instance = getDrizzle();
    const value = Reflect.get(instance, prop, receiver);
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  },
});
