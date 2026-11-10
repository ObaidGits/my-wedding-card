#!/usr/bin/env bash
set -euo pipefail

# Safe SQLite Restore Script
# Usage: ./restore-sqlite.sh /path/to/backup.db.gz

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DATA_DIR="${ROOT_DIR}/data"
DB_FILE="${DATA_DIR}/wedding.db"

if [ $# -lt 1 ]; then
  echo "Usage: $0 <path-to-backup-file.db.gz>"
  exit 1
fi

BACKUP_SOURCE="$1"

if [ ! -f "${BACKUP_SOURCE}" ]; then
  echo "Error: Backup source file ${BACKUP_SOURCE} not found." >&2
  exit 1
fi

TEMP_RESTORE_DIR=$(mktemp -d)
trap 'rm -rf "${TEMP_RESTORE_DIR}"' EXIT

TEMP_RESTORE_FILE="${TEMP_RESTORE_DIR}/restored.db"

echo "Decompressing backup ${BACKUP_SOURCE}..."
gunzip -c "${BACKUP_SOURCE}" > "${TEMP_RESTORE_FILE}"

echo "Verifying integrity of decompressed database..."
INTEGRITY=$(sqlite3 "${TEMP_RESTORE_FILE}" "PRAGMA integrity_check;")
if [ "${INTEGRITY}" != "ok" ]; then
  echo "Error: Restored file integrity check failed: ${INTEGRITY}" >&2
  exit 1
fi

# Create safety backup of current db if it exists
if [ -f "${DB_FILE}" ]; then
  PRE_RESTORE_BACKUP="${DATA_DIR}/pre_restore_safety_$(date +%s).db"
  echo "Creating pre-restore safety copy at ${PRE_RESTORE_BACKUP}..."
  cp "${DB_FILE}" "${PRE_RESTORE_BACKUP}"
fi

echo "Applying restored database to ${DB_FILE}..."
cp "${TEMP_RESTORE_FILE}" "${DB_FILE}"

echo "Database restore completed successfully and verified."
