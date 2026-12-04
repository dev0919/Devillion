BEGIN;
SELECT pg_advisory_xact_lock(2026120401);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, username TEXT NOT NULL, password_hash TEXT NOT NULL,
  created_at BIGINT NOT NULL, is_guest INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_ci ON users(lower(username));
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at BIGINT NOT NULL, expires_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS follows (
  follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  followee_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at BIGINT NOT NULL, PRIMARY KEY(follower_id, followee_id)
);
CREATE TABLE IF NOT EXISTS daily_sets (
  day TEXT PRIMARY KEY, prompt_ids TEXT NOT NULL, created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK(mode IN ('daily','unlimited')), day TEXT,
  prompt_ids TEXT NOT NULL, idx INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'playing' CHECK(status IN ('playing','finished')),
  served_at BIGINT, started_at BIGINT NOT NULL, finished_at BIGINT, total_ms BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_runs_user ON runs(user_id,mode);
CREATE INDEX IF NOT EXISTS idx_runs_day ON runs(mode,day,status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_runs_daily_once ON runs(user_id,day) WHERE mode='daily';
CREATE TABLE IF NOT EXISTS answers (
  run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE, idx INTEGER NOT NULL,
  prompt_id TEXT NOT NULL, answer TEXT NOT NULL, tier INTEGER NOT NULL, points INTEGER NOT NULL,
  elapsed_ms BIGINT NOT NULL, timed_out INTEGER NOT NULL DEFAULT 0, matched INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(run_id,idx)
);
CREATE TABLE IF NOT EXISTS unknown_answers (
  id BIGSERIAL PRIMARY KEY, prompt_id TEXT NOT NULL, raw_answer TEXT NOT NULL,
  normalized_answer TEXT NOT NULL, first_seen_at BIGINT NOT NULL, last_seen_at BIGINT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1, UNIQUE(prompt_id,normalized_answer)
);
CREATE TABLE IF NOT EXISTS answer_reports (
  id BIGSERIAL PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL REFERENCES runs(id) ON DELETE CASCADE, round_index INTEGER NOT NULL,
  prompt_id TEXT NOT NULL, raw_answer TEXT NOT NULL, normalized_answer TEXT NOT NULL,
  created_at BIGINT NOT NULL, UNIQUE(user_id,run_id,round_index,normalized_answer)
);
CREATE INDEX IF NOT EXISTS idx_answer_reports_review ON answer_reports(prompt_id,normalized_answer,created_at);
CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY, host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'lobby' CHECK(status IN ('lobby','playing','finished')),
  round INTEGER NOT NULL DEFAULT 0, prompt_ids TEXT NOT NULL, round_started_at BIGINT,
  advance_at BIGINT, created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS room_players (
  code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, joined_at BIGINT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(code,user_id)
);
CREATE TABLE IF NOT EXISTS room_answers (
  code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE, round INTEGER NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, answer TEXT NOT NULL,
  tier INTEGER NOT NULL, points INTEGER NOT NULL, elapsed_ms BIGINT NOT NULL,
  PRIMARY KEY(code,round,user_id)
);
COMMIT;
