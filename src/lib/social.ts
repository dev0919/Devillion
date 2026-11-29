import "server-only";
import { db } from "./db";
import { ROUNDS_PER_DIVE, tierInfo, type FriendRow, type LeaderboardEntry } from "./game-shared";
import { computeStreak, diveNumber, shiftDay, todayKey } from "./daily";

type LeaderRow = {
  run_id: string;
  user_id: string;
  username: string;
  score: number;
  total_ms: number;
};

function gridsFor(runIds: string[]): Map<string, number[]> {
  const map = new Map<string, number[]>();
  if (runIds.length === 0) return map;
  const placeholders = runIds.map(() => "?").join(",");
  const rows = db()
    .prepare(`SELECT run_id, tier FROM answers WHERE run_id IN (${placeholders}) ORDER BY run_id, idx ASC`)
    .all(...runIds) as { run_id: string; tier: number }[];
  for (const row of rows) {
    const list = map.get(row.run_id) ?? [];
    list.push(row.tier);
    map.set(row.run_id, list);
  }
  return map;
}

export function leaderboard(
  day: string,
  scope: "global" | "friends",
  viewerId: string | null,
): LeaderboardEntry[] {
  const friendsClause =
    scope === "friends" && viewerId
      ? "AND (r.user_id = ? OR r.user_id IN (SELECT followee_id FROM follows WHERE follower_id = ?))"
      : "";
  const params: (string | number)[] = [day];
  if (scope === "friends" && viewerId) params.push(viewerId, viewerId);

  const rows = db()
    .prepare(
      `SELECT r.id AS run_id, r.user_id, u.username, r.score, r.total_ms
       FROM runs r JOIN users u ON u.id = r.user_id
       WHERE r.mode = 'daily' AND r.day = ? AND r.status = 'finished' AND u.is_guest = 0 ${friendsClause}
       ORDER BY r.score DESC, r.total_ms ASC, u.username ASC
       LIMIT 100`,
    )
    .all(...params) as LeaderRow[];

  const grids = gridsFor(rows.map((r) => r.run_id));
  return rows.map((row, i) => ({
    rank: i + 1,
    username: row.username,
    score: row.score,
    totalMs: row.total_ms,
    grid: grids.get(row.run_id) ?? [],
    isMe: row.user_id === viewerId,
  }));
}

export function follow(followerId: string, followeeId: string): void {
  if (followerId === followeeId) return;
  db()
    .prepare("INSERT OR IGNORE INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)")
    .run(followerId, followeeId, Date.now());
}

export function unfollow(followerId: string, followeeId: string): void {
  db()
    .prepare("DELETE FROM follows WHERE follower_id = ? AND followee_id = ?")
    .run(followerId, followeeId);
}

export function isFollowing(followerId: string | null, followeeId: string): boolean {
  if (!followerId || followerId === followeeId) return false;
  const row = db()
    .prepare("SELECT 1 FROM follows WHERE follower_id = ? AND followee_id = ?")
    .get(followerId, followeeId);
  return Boolean(row);
}

export function friendRows(viewerId: string): FriendRow[] {
  const users = db()
    .prepare(
       `SELECT u.id, u.username, u.created_at,
        EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.followee_id = u.id) AS following,
        EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = u.id AND f.followee_id = ?) AS follows_me
       FROM users u
       WHERE u.id != ? AND u.is_guest = 0 AND (
         following = 1 OR follows_me = 1 OR u.id IN (
           SELECT id FROM users WHERE is_guest = 0 ORDER BY username ASC LIMIT 200
         )
       )
       ORDER BY u.username ASC`,
    )
    .all(viewerId, viewerId, viewerId) as {
    id: string;
    username: string;
    following: number;
    follows_me: number;
  }[];

  return users.map((u) => {
    const best = db()
      .prepare(
        "SELECT MAX(score) AS best FROM runs WHERE user_id = ? AND mode = 'daily' AND status = 'finished'",
      )
      .get(u.id) as { best: number | null };
    return {
      id: u.id,
      username: u.username,
      streak: computeStreak(u.id),
      bestScore: best.best,
      following: u.following === 1,
      followsMe: u.follows_me === 1,
    };
  });
}

export function searchUsers(query: string, viewerId: string, limit = 10): FriendRow[] {
  const escaped = query
    .trim()
    .replace(/\\/g, "\\\\")
    .replace(/[%_]/g, (match) => `\\${match}`);
  const q = `%${escaped}%`;
  const users = db()
    .prepare(
       `SELECT u.id, u.username, u.created_at,
        EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.followee_id = u.id) AS following,
        EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = u.id AND f.followee_id = ?) AS follows_me
       FROM users u
       WHERE u.id != ? AND u.is_guest = 0 AND u.username LIKE ? ESCAPE '\\'
        ORDER BY (u.username = ?) DESC, (u.username LIKE ? || '%') DESC, u.created_at DESC, u.username ASC LIMIT ?`,
    )
    .all(viewerId, viewerId, viewerId, q, query.trim(), query.trim(), limit) as {
    id: string;
    username: string;
    created_at: number;
    following: number;
    follows_me: number;
  }[];
  return users.map((u) => ({
    id: u.id,
    username: u.username,
    streak: computeStreak(u.id),
    bestScore: null,
    following: u.following === 1,
    followsMe: u.follows_me === 1,
  }));
}

export type RecentDive = {
  day: string;
  score: number;
  grid: number[];
};

export type ProfileStats = {
  username: string;
  createdAt: number;
  streak: number;
  bestScore: number | null;
  avgScore: number | null;
  totalDives: number;
  todayScore: number | null;
  todayRank: number | null;
  followers: number;
  following: number;
  recent: RecentDive[];
};

export function profileStats(userId: string, username: string, createdAt: number): ProfileStats {
  const today = todayKey();
  const aggregate = db()
    .prepare(
      `SELECT COUNT(*) AS total, MAX(score) AS best, AVG(score) AS avg
       FROM runs WHERE user_id = ? AND mode = 'daily' AND status = 'finished'`,
    )
    .get(userId) as { total: number; best: number | null; avg: number | null };

  const todayRun = db()
    .prepare(
      "SELECT id, score FROM runs WHERE user_id = ? AND mode = 'daily' AND day = ? AND status = 'finished'",
    )
    .get(userId, today) as { id: string; score: number } | undefined;

  let todayRank: number | null = null;
  if (todayRun) {
    const runRow = db().prepare("SELECT total_ms FROM runs WHERE id = ?").get(todayRun.id) as {
      total_ms: number;
    };
    const ahead = db()
      .prepare(
        `SELECT COUNT(*) AS c FROM runs
         WHERE mode = 'daily' AND day = ? AND status = 'finished'
           AND (score > ? OR (score = ? AND total_ms < ?))`,
      )
      .get(today, todayRun.score, todayRun.score, runRow.total_ms) as { c: number };
    todayRank = ahead.c + 1;
  }

  const recentRows = db()
    .prepare(
      `SELECT id, day, score FROM runs
       WHERE user_id = ? AND mode = 'daily' AND status = 'finished'
       ORDER BY day DESC LIMIT 10`,
    )
    .all(userId) as { id: string; day: string; score: number }[];

  const grids = gridsFor(recentRows.map((r) => r.id));

  const followers = db()
    .prepare("SELECT COUNT(*) AS c FROM follows WHERE followee_id = ?")
    .get(userId) as { c: number };
  const following = db()
    .prepare("SELECT COUNT(*) AS c FROM follows WHERE follower_id = ?")
    .get(userId) as { c: number };

  return {
    username,
    createdAt,
    streak: computeStreak(userId, today),
    bestScore: aggregate.best,
    avgScore: aggregate.avg === null ? null : Math.round(aggregate.avg * 10) / 10,
    totalDives: aggregate.total,
    todayScore: todayRun?.score ?? null,
    todayRank,
    followers: followers.c,
    following: following.c,
    recent: recentRows.map((r) => ({
      day: r.day,
      score: r.score,
      grid: grids.get(r.id) ?? [],
    })),
  };
}

export type ArchiveDay = {
  day: string;
  number: number;
  players: number;
  topScore: number | null;
};

export function archiveDays(limit = 30): ArchiveDay[] {
  const rows = db()
    .prepare(
      `SELECT day, COUNT(*) AS players, MAX(score) AS top
       FROM runs WHERE mode = 'daily' AND day IS NOT NULL
       GROUP BY day ORDER BY day DESC LIMIT ?`,
    )
    .all(limit) as { day: string; players: number; top: number | null }[];
  return rows.map((r) => ({
    day: r.day,
    number: diveNumber(r.day),
    players: r.players,
    topScore: r.top,
  }));
}

export function lastSevenDays(): string[] {
  const today = todayKey();
  return Array.from({ length: 7 }, (_, i) => shiftDay(today, -6 + i));
}

export function scoreGrid(tiers: number[]): string {
  return tiers.map((t) => tierInfo(t).square).join("");
}

export const MAX_DAILY_SCORE = ROUNDS_PER_DIVE * 25;
