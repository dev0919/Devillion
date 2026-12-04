import "server-only";
import { db } from "./db";
import { getPrompt } from "./prompts";
import { ROUNDS_PER_DIVE, TIERS, type Mode, type RoundResult } from "./game-shared";
import { diveNumber, isDayKey, todayKey } from "./daily";
import { leaderboard } from "./social";

const MAX_SCORE = ROUNDS_PER_DIVE * TIERS[TIERS.length - 1]!.points;
const EPOCH_DAY = "2026-01-01";

type RunRow = {
  id: string;
  user_id: string;
  mode: Mode;
  day: string | null;
  idx: number;
  score: number;
  status: "playing" | "finished";
  total_ms: number;
};

type AnswerRow = {
  idx: number;
  prompt_id: string;
  answer: string;
  tier: number;
  points: number;
  timed_out: number;
  matched: number;
};

export type PublicRun = {
  runId: string;
  username: string;
  mode: Mode;
  day: string | null;
  diveNumber: number | null;
  score: number;
  maxScore: number;
  grid: number[];
  rounds: RoundResult[];
  reveal: boolean;
  rank: number | null;
  totalPlayers: number | null;
};

/** A finished run, viewable by anyone holding the link. IDs are unguessable. */
export async function publicRun(runId: string): Promise<PublicRun | null> {
  const run = await db().prepare("SELECT * FROM runs WHERE id = ?").get(runId) as RunRow | undefined;
  if (!run || run.status !== "finished") return null;

  const user = await db()
    .prepare("SELECT username, is_guest FROM users WHERE id = ?")
    .get(run.user_id) as { username: string; is_guest: number } | undefined;
  if (!user) return null;

  const answers = await db()
    .prepare("SELECT * FROM answers WHERE run_id = ? ORDER BY idx ASC")
    .all(runId) as AnswerRow[];

  const reveal = run.mode === "daily" && run.day !== null && run.day < todayKey();
  const rounds: RoundResult[] = reveal ? answers.map((row) => {
    const prompt = getPrompt(row.prompt_id);
    return {
      index: row.idx,
      prompt: prompt.text,
      category: prompt.category,
      answer: row.answer,
      reference: prompt.reference,
      tier: row.tier,
      points: row.points,
      timedOut: row.timed_out === 1,
      matched: row.matched === 1,
    };
  }) : [];

  let rank: number | null = null;
  let totalPlayers: number | null = null;
  if (run.mode === "daily" && run.day && user.is_guest === 0) {
    const ahead = await db()
      .prepare(
        `SELECT COUNT(*) AS c FROM runs
         WHERE mode = 'daily' AND day = ? AND status = 'finished'
           AND user_id IN (SELECT id FROM users WHERE is_guest = 0)
           AND (score > ? OR (score = ? AND total_ms < ?))`,
      )
      .get(run.day, run.score, run.score, run.total_ms) as { c: number };
    const total = await db()
      .prepare("SELECT COUNT(*) AS c FROM runs WHERE mode = 'daily' AND day = ? AND status = 'finished' AND user_id IN (SELECT id FROM users WHERE is_guest = 0)")
      .get(run.day) as { c: number };
    rank = ahead.c + 1;
    totalPlayers = total.c;
  }

  return {
    runId: run.id,
    username: user.username,
    mode: run.mode,
    day: run.day,
    diveNumber: run.day ? diveNumber(run.day) : null,
    score: run.score,
    maxScore: MAX_SCORE,
    grid: answers.map((a) => a.tier),
    rounds,
    reveal,
    rank,
    totalPlayers,
  };
}

export type RecapPrompt = {
  index: number;
  id: string;
  text: string;
  category: string;
  reference: string;
  source?: string;
  /** Most-matched canonical answer, only for finished days. */
  topAnswer: { value: string; tier: number; count: number } | null;
};

export type DayRecap = {
  day: string;
  number: number;
  isToday: boolean;
  /** Prompts are only included once the day has ended. */
  reveal: boolean;
  players: number;
  topScore: number | null;
  prompts: RecapPrompt[];
};

export async function dayRecap(day: string): Promise<DayRecap | null> {
  if (!isDayKey(day)) return null;
  const today = todayKey();
  // No recaps before the epoch or for the future.
  if (day < EPOCH_DAY || day > today) return null;

  const isToday = day === today;
  const totals = await db()
    .prepare(
      `SELECT COUNT(*) AS players, MAX(score) AS top
       FROM runs WHERE mode = 'daily' AND day = ? AND status = 'finished'`,
    )
    .get(day) as { players: number; top: number | null };

  const prompts: RecapPrompt[] = [];
  if (!isToday) {
    const saved = await db().prepare("SELECT prompt_ids FROM daily_sets WHERE day = ?")
      .get(day) as { prompt_ids: string } | undefined;
    if (!saved) return null;
    const ids = JSON.parse(saved.prompt_ids) as string[];
    for (const [index, id] of ids.entries()) {
      const prompt = getPrompt(id);
      const top = await db()
        .prepare(
           `SELECT a.answer AS value, a.tier AS tier, COUNT(*) AS count
           FROM answers a JOIN runs r ON r.id = a.run_id
           WHERE r.mode = 'daily' AND r.day = ? AND r.status = 'finished'
             AND a.prompt_id = ? AND a.matched = 1
            GROUP BY a.answer, a.tier ORDER BY count DESC, a.tier DESC LIMIT 1`,
        )
        .get(day, id) as { value: string; tier: number; count: number } | undefined;
      prompts.push({
        index,
        id: prompt.id,
        text: prompt.text,
        category: prompt.category,
        reference: prompt.reference,
        source: prompt.source,
        topAnswer: top ? { value: top.value, tier: top.tier, count: top.count } : null,
      });
    }
  }

  return {
    day,
    number: diveNumber(day),
    isToday,
    reveal: !isToday,
    players: totals.players,
    topScore: totals.top,
    prompts,
  };
}

export async function dayBoard(day: string, viewerId: string | null) {
  return leaderboard(day, "global", viewerId);
}
