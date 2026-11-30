#!/usr/bin/env sh
set -eu

DATA_DIR="${DEVILION_DATA_DIR:-data}"
BACKUP_DIR="${DEVILION_BACKUP_DIR:-backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"

if [ ! -f "$DATA_DIR/devillion.db" ]; then
  echo "Database not found: $DATA_DIR/devillion.db" >&2
  exit 1
fi

# SQLite's VACUUM INTO operation produces a consistent copy while the app is
# running. The sqlite3 CLI is intentionally not required by the app image, so
# use the Node runtime already installed.
node --input-type=module - "$DATA_DIR/devillion.db" "$BACKUP_DIR/techillion-$STAMP.db" <<'NODE'
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
const [sourcePath, targetPath] = process.argv.slice(2);
const source = new DatabaseSync(sourcePath);
const escapedTarget = targetPath.replaceAll("'", "''");
source.exec(`VACUUM INTO '${escapedTarget}'`);
source.close();
if (!fs.existsSync(targetPath)) throw new Error(`Backup was not created: ${targetPath}`);
console.log(targetPath);
NODE

find "$BACKUP_DIR" -type f -name 'techillion-*.db' -mtime +14 -delete
