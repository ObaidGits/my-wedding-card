#!/usr/bin/env bash
set -euo pipefail

# Live SQLite Backup Script
# Uses SQLite's online backup API (.backup) to guarantee clean snapshot without stopping the API

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DATA_DIR="${ROOT_DIR}/data"
BACKUP_DIR="${ROOT_DIR}/backups"
DB_FILE="${DATA_DIR}/wedding.db"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/wedding_backup_${TIMESTAMP}.db"

mkdir -p "${BACKUP_DIR}"

if [ ! -f "${DB_FILE}" ]; then
  echo "Error: Database file does not exist at ${DB_FILE}" >&2
  exit 1
fi

echo "[$(date)] Starting live backup of ${DB_FILE}..."

# Safe online backup command
sqlite3 "${DB_FILE}" ".backup '${BACKUP_FILE}'"

# Verify backup integrity
INTEGRITY=$(sqlite3 "${BACKUP_FILE}" "PRAGMA integrity_check;")
if [ "${INTEGRITY}" != "ok" ]; then
  echo "Error: Backup integrity check failed: ${INTEGRITY}" >&2
  rm -f "${BACKUP_FILE}"
  exit 1
fi

# Compress backup
gzip -9 "${BACKUP_FILE}"
echo "[$(date)] Backup completed successfully: ${BACKUP_FILE}.gz"

# Retention: keep last 14 backups
find "${BACKUP_DIR}" -name "wedding_backup_*.db.gz" -type f -mtime +14 -delete
echo "[$(date)] Retention cleanup completed."
