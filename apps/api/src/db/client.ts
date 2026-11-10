import Database, { Database as BetterSqlite3Database } from 'better-sqlite3';
import { drizzle, BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

let sqliteDbInstance: BetterSqlite3Database | null = null;

export function getDatabase(dbPath?: string): BetterSqlite3Database {
  if (sqliteDbInstance) {
    return sqliteDbInstance;
  }

  const resolvedPath =
    dbPath || process.env.DATABASE_PATH || path.resolve(process.cwd(), 'data', 'wedding.db');

  if (resolvedPath !== ':memory:') {
    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(resolvedPath);

  // High performance & resilience configuration
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('foreign_keys = ON');

  sqliteDbInstance = db;
  return db;
}

export function createDrizzleClient(dbPath?: string): BetterSQLite3Database<typeof schema> {
  const db = getDatabase(dbPath);
  return drizzle(db, { schema });
}

export const db = createDrizzleClient();
