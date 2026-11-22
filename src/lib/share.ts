import "server-only";
import { db } from "./db";
import { getPrompt } from "./prompts";
import { ROUNDS_PER_DIVE, TIERS, type Mode, type RoundResult } from "./game-shared";
import { dailyPromptIds, diveNumber, todayKey } from "./daily";
import { leaderboard } from "./social";

const MAX_SCORE = ROUNDS_PER_DIVE * TIERS[TIERS.length - 1]!.points;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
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
  rank: number | null;
  totalPlayers: number | null;
};

/** A finished run, viewable by anyone holding the link. IDs are unguessable. */
export function publicRun(runId: string): PublicRun | null {
  const run = db().prepare("SELECT * FROM runs WHERE id = ?").get(runId) as RunRow | undefined;
  if (!run || run.status !== "finished") return null;

  const user = db()
    .prepare("SELECT username FROM users WHERE id = ?")
    .get(run.user_id) as { username: string } | undefined;
  if (!user) return null;

  const answers = db()
    .prepare("SELECT * FROM answers WHERE run_id = ? ORDER BY idx ASC")
    .all(runId) as AnswerRow[];

  const rounds: RoundResult[] = answers.map((row) => {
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
  });

  let rank: number | null = null;
  let totalPlayers: number | null = null;
  if (run.mode === "daily" && run.day) {
    const ahead = db()
      .prepare(
        `SELECT COUNT(*) AS c FROM runs
         WHERE mode = 'daily' AND day = ? AND status = 'finished'
           AND (score > ? OR (score = ? AND total_ms < ?))`,
      )
      .get(run.day, run.score, run.score, run.total_ms) as { c: number };
    const total = db()
      .prepare("SELECT COUNT(*) AS c FROM runs WHERE mode = 'daily' AND day = ? AND status = 'finished'")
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

export function dayRecap(day: string): DayRecap | null {
  if (!DAY_PATTERN.test(day)) return null;
  const today = todayKey();
  // No recaps before the epoch or for the future.
  if (day < EPOCH_DAY || day > today) return null;

  const isToday = day === today;
  const totals = db()
    .prepare(
      `SELECT COUNT(*) AS players, MAX(score) AS top
       FROM runs WHERE mode = 'daily' AND day = ? AND status = 'finished'`,
    )
    .get(day) as { players: number; top: number | null };

  const prompts: RecapPrompt[] = [];
  if (!isToday) {
    const ids = dailyPromptIds(day);
    ids.forEach((id, index) => {
      const prompt = getPrompt(id);
      const top = db()
        .prepare(
          `SELECT a.answer AS value, a.tier AS tier, COUNT(*) AS c
           FROM answers a JOIN runs r ON r.id = a.run_id
           WHERE r.mode = 'daily' AND r.day = ? AND r.status = 'finished'
             AND a.prompt_id = ? AND a.matched = 1
           GROUP BY a.answer, a.tier ORDER BY c DESC, a.tier DESC LIMIT 1`,
        )
        .get(day, id) as { value: string; tier: number; count: number } | undefined;
      prompts.push({
        index,
        id: prompt.id,
        text: prompt.text,
        category: prompt.category,
        reference: prompt.reference,
        topAnswer: top ? { value: top.value, tier: top.tier, count: top.count } : null,
      });
    });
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

export function dayBoard(day: string, viewerId: string | null) {
  return leaderboard(day, "global", viewerId);
}
