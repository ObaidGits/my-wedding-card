/* eslint-disable no-console */
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { pipeline } from 'stream/promises';
import Database from 'better-sqlite3';

async function main() {
  const rootDir = path.resolve(__dirname, '../..');
  const dbPath = process.env.DATABASE_PATH || path.join(rootDir, 'data', 'wedding.db');
  const backupDir = process.env.BACKUP_DIR || path.join(rootDir, 'backups');

  if (!fs.existsSync(dbPath)) {
    console.error(`[backup] Error: Database file not found at ${dbPath}`);
    process.exit(1);
  }

  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const tempBackupPath = path.join(backupDir, `wedding_backup_${timestamp}.db`);
  const finalGzPath = `${tempBackupPath}.gz`;

  console.log(`[backup] Starting live SQLite backup of ${dbPath}...`);
  const sourceDb = new Database(dbPath, { readonly: true });

  try {
    // 1. Perform live online backup using SQLite's native backup API
    await sourceDb.backup(tempBackupPath);
    console.log(`[backup] Snapshot written to ${tempBackupPath}`);

    // 2. Open backup in read-only mode to verify integrity
    const backupDb = new Database(tempBackupPath, { readonly: true });
    try {
      const integrity = backupDb.pragma('integrity_check', { simple: true });
      if (integrity !== 'ok') {
        throw new Error(`Integrity check failed: ${integrity}`);
      }
      console.log(`[backup] Integrity verified: OK`);
    } finally {
      backupDb.close();
    }

    // 3. Compress using zlib
    console.log(`[backup] Compressing to ${finalGzPath}...`);
    const readStream = fs.createReadStream(tempBackupPath);
    const writeStream = fs.createWriteStream(finalGzPath);
    const gzip = zlib.createGzip({ level: 9 });

    await pipeline(readStream, gzip, writeStream);
    fs.unlinkSync(tempBackupPath);

    const stats = fs.statSync(finalGzPath);
    console.log(
      `[backup] Backup completed successfully: ${path.basename(finalGzPath)} (${(stats.size / 1024).toFixed(1)} KB)`,
    );

    // 4. Retention policy: Keep the latest 14 backups
    const files = fs
      .readdirSync(backupDir)
      .filter((f) => f.startsWith('wedding_backup_') && f.endsWith('.db.gz'))
      .map((f) => ({
        name: f,
        path: path.join(backupDir, f),
        mtime: fs.statSync(path.join(backupDir, f)).mtimeMs,
      }))
      .sort((a, b) => b.mtime - a.mtime);

    if (files.length > 14) {
      const toDelete = files.slice(14);
      for (const item of toDelete) {
        fs.unlinkSync(item.path);
        console.log(`[backup] Pruned old backup: ${item.name}`);
      }
    }
  } finally {
    sourceDb.close();
  }
}

main().catch((err) => {
  console.error('[backup] Fatal backup error:', err);
  process.exit(1);
});
