import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.DEVILION_DATA_DIR ?? path.join(process.cwd(), "data");
// Keep the filename stable so a brand rename never strands an existing
// deployment's accounts, scores, rooms, or daily sets.
const DB_PATH = path.join(DATA_DIR, "devillion.db");

type GlobalWithDb = typeof globalThis & { __devillionDb?: DatabaseSync };

function createDb(): DatabaseSync {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      is_guest INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS follows (
      follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      followee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (follower_id, followee_id)
    );

    CREATE TABLE IF NOT EXISTS daily_sets (
      day TEXT PRIMARY KEY,
      prompt_ids TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mode TEXT NOT NULL CHECK (mode IN ('daily', 'unlimited')),
      day TEXT,
      prompt_ids TEXT NOT NULL,
      idx INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'playing' CHECK (status IN ('playing', 'finished')),
      served_at INTEGER,
      started_at INTEGER NOT NULL,
      finished_at INTEGER,
      total_ms INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_runs_user ON runs(user_id, mode);
    CREATE INDEX IF NOT EXISTS idx_runs_day ON runs(mode, day, status);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_runs_daily_once
      ON runs(user_id, day) WHERE mode = 'daily';

    CREATE TABLE IF NOT EXISTS answers (
      run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
      idx INTEGER NOT NULL,
      prompt_id TEXT NOT NULL,
      answer TEXT NOT NULL,
      tier INTEGER NOT NULL,
      points INTEGER NOT NULL,
      elapsed_ms INTEGER NOT NULL,
      timed_out INTEGER NOT NULL DEFAULT 0,
      matched INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (run_id, idx)
    );

    CREATE TABLE IF NOT EXISTS unknown_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt_id TEXT NOT NULL,
      raw_answer TEXT NOT NULL,
      normalized_answer TEXT NOT NULL,
      first_seen_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      count INTEGER NOT NULL DEFAULT 1,
      UNIQUE(prompt_id, normalized_answer)
    );

    CREATE TABLE IF NOT EXISTS answer_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
      round_index INTEGER NOT NULL,
      prompt_id TEXT NOT NULL,
      raw_answer TEXT NOT NULL,
      normalized_answer TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      UNIQUE(user_id, run_id, round_index, normalized_answer)
    );
    CREATE INDEX IF NOT EXISTS idx_answer_reports_review
      ON answer_reports(prompt_id, normalized_answer, created_at);

    CREATE TABLE IF NOT EXISTS rooms (
      code TEXT PRIMARY KEY,
      host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'playing', 'finished')),
      round INTEGER NOT NULL DEFAULT 0,
      prompt_ids TEXT NOT NULL,
      round_started_at INTEGER,
      advance_at INTEGER,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS room_players (
      code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at INTEGER NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (code, user_id)
    );

    CREATE TABLE IF NOT EXISTS room_answers (
      code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
      round INTEGER NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answer TEXT NOT NULL,
      tier INTEGER NOT NULL,
      points INTEGER NOT NULL,
      elapsed_ms INTEGER NOT NULL,
      PRIMARY KEY (code, round, user_id)
    );
  `);
  const userColumns = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  if (!userColumns.some((column) => column.name === "is_guest")) {
    db.exec(`BEGIN IMMEDIATE;
      ALTER TABLE users ADD COLUMN is_guest INTEGER NOT NULL DEFAULT 0;
      UPDATE users SET is_guest = 1
        WHERE username GLOB 'guest_*' AND length(id) = 32;
      COMMIT;`);
  }
  const roomColumns = db.prepare("PRAGMA table_info(rooms)").all() as { name: string }[];
  if (!roomColumns.some((column) => column.name === "advance_at")) {
    db.exec("ALTER TABLE rooms ADD COLUMN advance_at INTEGER");
  }
  return db;
}

export function db(): DatabaseSync {
  const g = globalThis as GlobalWithDb;
  if (!g.__devillionDb) g.__devillionDb = createDb();
  return g.__devillionDb;
}

export function newId(bytes = 12): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(bytes))).toString("hex");
}
