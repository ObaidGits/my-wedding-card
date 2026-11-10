/* eslint-disable no-console */
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import os from 'os';
import { pipeline } from 'stream/promises';
import Database from 'better-sqlite3';

async function main() {
  const rootDir = path.resolve(__dirname, '../..');
  const targetDbPath = process.env.DATABASE_PATH || path.join(rootDir, 'data', 'wedding.db');
  const backupSource = process.argv[2];

  if (!backupSource) {
    console.error('Usage: tsx infra/self-host/restore-sqlite.ts <path-to-backup.db.gz>');
    process.exit(1);
  }

  let resolvedSource = path.resolve(backupSource);
  if (!fs.existsSync(resolvedSource)) {
    const fromRoot = path.resolve(rootDir, backupSource);
    if (fs.existsSync(fromRoot)) {
      resolvedSource = fromRoot;
    } else {
      console.error(`[restore] Error: Backup source not found at ${resolvedSource}`);
      process.exit(1);
    }
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wedding-restore-'));
  const tempDbPath = path.join(tempDir, 'restored.db');

  try {
    if (resolvedSource.endsWith('.gz')) {
      console.log(`[restore] Decompressing ${path.basename(resolvedSource)}...`);
      const readStream = fs.createReadStream(resolvedSource);
      const writeStream = fs.createWriteStream(tempDbPath);
      const gunzip = zlib.createGunzip();
      await pipeline(readStream, gunzip, writeStream);
    } else {
      fs.copyFileSync(resolvedSource, tempDbPath);
    }

    console.log('[restore] Verifying integrity of decompressed database...');
    const testDb = new Database(tempDbPath, { readonly: true });
    try {
      const integrity = testDb.pragma('integrity_check', { simple: true });
      if (integrity !== 'ok') {
        throw new Error(`Integrity check failed: ${integrity}`);
      }
      console.log('[restore] Integrity check passed: OK');
    } finally {
      testDb.close();
    }

    // Safety backup of existing database if present
    if (fs.existsSync(targetDbPath)) {
      const safetyBackup = path.join(
        path.dirname(targetDbPath),
        `pre_restore_safety_${Date.now()}.db`,
      );
      console.log(`[restore] Creating pre-restore safety copy at ${safetyBackup}...`);
      fs.copyFileSync(targetDbPath, safetyBackup);
    }

    // Apply restored database
    fs.mkdirSync(path.dirname(targetDbPath), { recursive: true });
    fs.copyFileSync(tempDbPath, targetDbPath);

    // Remove WAL / SHM files if they exist from prior runtime to prevent state mismatch
    const walFile = `${targetDbPath}-wal`;
    const shmFile = `${targetDbPath}-shm`;
    if (fs.existsSync(walFile)) fs.unlinkSync(walFile);
    if (fs.existsSync(shmFile)) fs.unlinkSync(shmFile);

    console.log(`[restore] Successfully restored database to ${targetDbPath}`);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[restore] Fatal restore error:', err);
  process.exit(1);
});
