import "server-only";
import { db, newId } from "./db";
import {
  GRACE_MS,
  ROUND_MS,
  ROUND_ENTRANCE_MS,
  ROUNDS_PER_DIVE,
  TIERS,
  type DiveSummary,
  type Mode,
  type PlayState,
  type PromptView,
  type RoundResult,
} from "./game-shared";
import { DAILY_PROMPTS, getPrompt } from "./prompts";
import { normalizeAnswer, scoreAnswer, suggestAnswer } from "./scoring";
import { scheduledPromptIds } from "./daily-schedule";
import { historicalBroadPrompts } from "./knowledge";

type RunRow = {
  id: string;
  user_id: string;
  mode: Mode;
  day: string | null;
  prompt_ids: string;
  idx: number;
  score: number;
  status: "playing" | "finished";
  served_at: number | null;
  started_at: number;
  finished_at: number | null;
  total_ms: number;
};

type AnswerRow = {
  run_id: string;
  idx: number;
  prompt_id: string;
  answer: string;
  tier: number;
  points: number;
  elapsed_ms: number;
  timed_out: number;
  matched: number;
};

const EPOCH_DAY = "2026-01-01";
const PUBLISHED_DAILY_PROMPT_IDS = new Set([...DAILY_PROMPTS, ...historicalBroadPrompts].map((prompt) => prompt.id));

function isPublishedDailySet(ids: string[]): boolean {
  return ids.length === ROUNDS_PER_DIVE &&
    new Set(ids).size === ids.length &&
    ids.every((id) => PUBLISHED_DAILY_PROMPT_IDS.has(id));
}

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isDayKey(day: string | null | undefined): day is string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const timestamp = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(timestamp) && todayKey(new Date(timestamp)) === day;
}

export function shiftDay(day: string, delta: number): string {
  const t = Date.parse(`${day}T00:00:00Z`) + delta * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

export function diveNumber(day: string): number {
  const diff = Date.parse(`${day}T00:00:00Z`) - Date.parse(`${EPOCH_DAY}T00:00:00Z`);
  return Math.floor(diff / 86_400_000) + 1;
}

function seededShuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

/** Deterministic, category-balanced daily selection. Persisted the first time a day is requested. */
export async function dailyPromptIds(day: string): Promise<string[]> {
  const existing = await db()
    .prepare("SELECT prompt_ids FROM daily_sets WHERE day = ?")
    .get(day) as { prompt_ids: string } | undefined;
  if (existing) {
    const ids = JSON.parse(existing.prompt_ids) as string[];
    // A content release must not give players different banks on the same day.
    if (isPublishedDailySet(ids) || day < todayKey()) return ids;
    // Rebuild sets cached before the concrete-only daily pool was introduced.
    await db().prepare("DELETE FROM daily_sets WHERE day = ? AND prompt_ids = ?").run(day, existing.prompt_ids);
  }

  const order = scheduledPromptIds(day, DAILY_PROMPTS);
  const inserted = await db()
    .prepare("INSERT OR IGNORE INTO daily_sets (day, prompt_ids, created_at) VALUES (?, ?, ?)")
    .run(day, JSON.stringify(order), Date.now());
  return inserted.changes > 0 ? order : dailyPromptIds(day);
}

export async function practicePromptIds(): Promise<string[]> {
  const today = new Set(await dailyPromptIds(todayKey()));
  const shuffled = seededShuffle(DAILY_PROMPTS.filter((prompt) => !today.has(prompt.id)), Math.random);
  return shuffled.slice(0, ROUNDS_PER_DIVE).map((p) => p.id);
}

function promptView(index: number, promptId: string, servedAt: number): PromptView {
  const prompt = getPrompt(promptId);
  const elapsed = Math.max(0, Date.now() - servedAt);
  const secondsLeft = Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000));
  return {
    index,
    total: ROUNDS_PER_DIVE,
    category: prompt.category,
    text: prompt.text,
    boundary: prompt.boundary,
    secondsLeft,
    remainingMs: Math.max(0, ROUND_MS - elapsed),
    startsInMs: Math.max(0, servedAt - Date.now()),
  };
}

async function runById(runId: string): Promise<RunRow | undefined> {
  return await db().prepare("SELECT * FROM runs WHERE id = ?").get(runId) as RunRow | undefined;
}

async function findDailyRun(userId: string, day: string): Promise<RunRow | undefined> {
  return await db()
    .prepare("SELECT * FROM runs WHERE user_id = ? AND mode = 'daily' AND day = ?")
    .get(userId, day) as RunRow | undefined;
}

async function findActiveUnlimited(userId: string): Promise<RunRow | undefined> {
  return await db()
    .prepare(
      `SELECT * FROM runs WHERE user_id = ? AND mode = 'unlimited' AND status = 'playing'
       ORDER BY started_at DESC LIMIT 1`,
    )
    .get(userId) as RunRow | undefined;
}

export async function getPlayState(userId: string | null, mode: Mode): Promise<PlayState> {
  return db().transaction(async () => {
    const day = mode === "daily" ? todayKey() : null;
    const run = userId ? await (day ? findDailyRun(userId, day) : findActiveUnlimited(userId)) : undefined;
    if (run) await db().lockRun(run.id);
    return getPlayStateLocked(userId, mode);
  });
}

async function getPlayStateLocked(userId: string | null, mode: Mode): Promise<PlayState> {
  const day = mode === "daily" ? todayKey() : null;
  // Existing runs retain their published questions, even after a bank update.
  const run = userId ? await (day ? findDailyRun(userId, day) : findActiveUnlimited(userId)) : undefined;

  if (!run || !userId) {
    const best = await db()
      .prepare("SELECT MAX(score) AS best FROM runs WHERE user_id = ? AND mode = ? AND status = 'finished'")
      .get(userId, mode) as { best: number | null };
    return {
      status: "intro",
      mode,
      day,
      diveNumber: day ? diveNumber(day) : null,
      bestScore: best.best,
    };
  }

  if (run.status === "finished") {
    return {
      status: "finished",
      mode,
      day,
      diveNumber: day ? diveNumber(day) : null,
      summary: await buildSummary(userId, run),
    };
  }

  const ids = JSON.parse(run.prompt_ids) as string[];
  const results = (await answerRows(run.id)).map((a) => toRoundResult(a));
  const servedAt = run.served_at ?? Date.now() + ROUND_ENTRANCE_MS;
  if (run.served_at === null) {
    await db().prepare("UPDATE runs SET served_at = ? WHERE id = ? AND served_at IS NULL").run(servedAt, run.id);
  }

  return {
    status: "playing",
    mode,
    day,
    diveNumber: day ? diveNumber(day) : null,
    runId: run.id,
    prompt: promptView(run.idx, ids[run.idx]!, servedAt),
    score: run.score,
    results,
  };
}

export async function startRun(userId: string, mode: Mode): Promise<PlayState> {
  const day = mode === "daily" ? todayKey() : null;
  const existing = await (day ? findDailyRun(userId, day) : findActiveUnlimited(userId));
  if (existing) return getPlayState(userId, mode);

  const ids = await (day ? dailyPromptIds(day) : practicePromptIds());
  const id = newId(16);
  const now = Date.now();
  try {
    await db()
      .prepare(
        `INSERT INTO runs (id, user_id, mode, day, prompt_ids, idx, score, status, served_at, started_at, total_ms)
         VALUES (?, ?, ?, ?, ?, 0, 0, 'playing', NULL, ?, 0)`,
      )
      .run(id, userId, mode, day, JSON.stringify(ids), now);
  } catch (error) {
    // A concurrent request may have created the run first (daily has a unique index).
    const raced = await (day ? findDailyRun(userId, day) : findActiveUnlimited(userId));
    if (raced) return getPlayState(userId, mode);
    throw error;
  }

  return getPlayState(userId, mode);
}

async function answerRows(runId: string): Promise<AnswerRow[]> {
  return await db()
    .prepare("SELECT * FROM answers WHERE run_id = ? ORDER BY idx ASC")
    .all(runId) as AnswerRow[];
}

function toRoundResult(row: AnswerRow, revealReference = false): RoundResult {
  const prompt = getPrompt(row.prompt_id);
  return {
    index: row.idx,
    prompt: prompt.text,
    category: prompt.category,
    answer: row.answer,
    reference: revealReference ? prompt.reference : "",
    tier: row.tier,
    points: row.points,
    timedOut: row.timed_out === 1,
    matched: row.matched === 1,
  };
}

export async function computeStreak(userId: string, today = todayKey()): Promise<number> {
  const rows = await db()
    .prepare(
      "SELECT DISTINCT day FROM runs WHERE user_id = ? AND mode = 'daily' AND status = 'finished' AND day IS NOT NULL",
    )
    .all(userId) as { day: string }[];
  const days = new Set(rows.map((r) => r.day));
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

export async function buildSummary(userId: string, run: RunRow): Promise<DiveSummary> {
  const rounds = (await answerRows(run.id)).map((row) => toRoundResult(row, true));
  let rank: number | null = null;
  let totalPlayers: number | null = null;
  const account = await db().prepare("SELECT is_guest FROM users WHERE id = ?").get(userId) as { is_guest: number } | undefined;
  const isGuest = account?.is_guest === 1;

  if (run.mode === "daily" && run.day && !isGuest) {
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

  const comparison = run.mode === "daily" && run.day && run.status === "finished"
    ? await compareDailyScore(run.day, run.id, run.score)
    : undefined;

  const stats = await db()
    .prepare(
      `SELECT MAX(score) AS best, AVG(score) AS avg FROM runs
       WHERE user_id = ? AND mode = 'daily' AND status = 'finished'`,
    )
    .get(userId) as { best: number | null; avg: number | null };

  return {
    runId: run.id,
    mode: run.mode,
    day: run.day,
    score: run.score,
    maxScore: ROUNDS_PER_DIVE * TIERS[TIERS.length - 1]!.points,
    rounds,
    rank,
    totalPlayers,
    comparison,
    streak: await computeStreak(userId),
    bestScore: stats.best,
    avgScore: stats.avg === null ? null : Math.round(stats.avg * 10) / 10,
  };
}

async function compareDailyScore(day: string, runId: string, ownScore: number) {
  const scores = await db().prepare(
    `SELECT score, COUNT(*) AS count FROM runs
     WHERE mode = 'daily' AND day = ? AND status = 'finished' AND id != ?
     GROUP BY score`,
  ).all(day, runId) as { score: number; count: number }[];
  const scoreBands = Array<number>(ROUNDS_PER_DIVE).fill(0);
  let otherDives = 0;
  let lowerScores = 0;

  for (const { score, count } of scores) {
    const band = Math.min(scoreBands.length - 1, Math.max(0, Math.floor(score / TIERS.at(-1)!.points)));
    scoreBands[band]! += count;
    otherDives += count;
    if (score < ownScore) lowerScores += count;
  }
  return { lowerScores, otherDives, scoreBands };
}

export type SubmitOutcome = {
  result: RoundResult;
  score: number;
  finished: boolean;
  summary?: DiveSummary;
};

export type AnswerReportOutcome = { created: boolean };

export async function reportMissingAnswer(
  userId: string,
  runId: string,
  index: number,
  rawAnswer: string,
): Promise<AnswerReportOutcome> {
  const run = await runById(runId);
  if (!run || run.user_id !== userId) throw new Error("That dive was not found.");
  const answer = rawAnswer.trim().slice(0, 200);
  if (!answer) throw new Error("Enter the answer you want reviewed.");
  if (!Number.isInteger(index) || index < 0 || index >= ROUNDS_PER_DIVE) {
    throw new Error("Invalid round.");
  }
  const ids = JSON.parse(run.prompt_ids) as string[];
  const promptId = ids[index];
  if (!promptId) throw new Error("That round was not found.");
  const prompt = getPrompt(promptId);
  if (scoreAnswer(prompt, answer).matched) {
    throw new Error("That answer is already accepted.");
  }
  const normalized = normalizeAnswer(answer);
  if (!normalized) throw new Error("Enter a readable answer.");
  const result = await db().prepare(
    `INSERT OR IGNORE INTO answer_reports
      (user_id, run_id, round_index, prompt_id, raw_answer, normalized_answer, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(userId, runId, index, promptId, answer, normalized, Date.now());
  return { created: result.changes > 0 };
}

export async function submitAnswer(userId: string, runId: string, raw: string, index?: number) {
  return db().transaction(async () => {
    await db().lockRun(runId);
    return submitAnswerLocked(userId, runId, raw, index);
  });
}

async function submitAnswerLocked(userId: string, runId: string, raw: string, index?: number): Promise<SubmitOutcome | { rejected: true; error: string; suggestion?: string }> {
  const run = await runById(runId);
  if (!run) throw new Error("Dive not found.");
  if (run.user_id !== userId) throw new Error("That dive belongs to someone else.");
  // A lost response can be retried without answering the following prompt.
  if (index !== undefined && index < run.idx) {
    const saved = (await answerRows(run.id)).find((row) => row.idx === index);
    if (!saved) throw new Error("Round not found.");
    const finished = run.status === "finished";
    return {
      result: toRoundResult(saved), score: run.score, finished,
      summary: finished ? await buildSummary(userId, run) : undefined,
    };
  }
  if (index !== undefined && index !== run.idx) throw new Error("That prompt is not active.");
  if (run.status !== "playing") throw new Error("This dive is already finished.");
  if (run.served_at === null) throw new Error("This prompt was not served yet.");

  const ids = JSON.parse(run.prompt_ids) as string[];
  const promptId = ids[run.idx];
  if (!promptId) throw new Error("Dive is out of prompts.");
  const prompt = getPrompt(promptId);

  const now = Date.now();
  if (now < run.served_at) throw new Error("This round has not started.");
  const elapsed = now - run.served_at;
  const cleaned = raw.trim().slice(0, 200);
  let timedOut = cleaned.length === 0 || elapsed > ROUND_MS + GRACE_MS;

  const scored = timedOut
    ? { tier: 0, points: 0, matched: false, canonical: cleaned || "No answer" }
    : scoreAnswer(prompt, cleaned);

  if (!timedOut && !scored.matched && cleaned) {
    const normalized = normalizeAnswer(cleaned);
    if (normalized) {
      await db()
        .prepare(
          `INSERT INTO unknown_answers (prompt_id, raw_answer, normalized_answer, first_seen_at, last_seen_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(prompt_id, normalized_answer) DO UPDATE SET
             raw_answer = excluded.raw_answer,
             last_seen_at = excluded.last_seen_at,
             count = unknown_answers.count + 1`,
        )
        .run(promptId, cleaned, normalized, now, now);
    }
    if (elapsed < ROUND_MS) {
      return { rejected: true, error: "Not in this question’s answer list. Try another — the clock is still running.", suggestion: suggestAnswer(prompt, cleaned) ?? undefined };
    }
    timedOut = true;
  }

  const inserted = await db()
    .prepare(
      `INSERT OR IGNORE INTO answers
       (run_id, idx, prompt_id, answer, tier, points, elapsed_ms, timed_out, matched)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      run.id,
      run.idx,
      promptId,
       scored.matched ? scored.canonical : cleaned || "No answer",
      scored.tier,
      scored.points,
      elapsed,
      timedOut ? 1 : 0,
      scored.matched ? 1 : 0,
    );

  if (inserted.changes === 0) throw new Error("That round was already answered.");

  const nextIdx = run.idx + 1;
  const finished = nextIdx >= ids.length;
  const totalMs = run.total_ms + Math.min(elapsed, ROUND_MS + GRACE_MS);
  const newScore = run.score + scored.points;

  await db()
    .prepare(
      `UPDATE runs SET idx = ?, score = ?, total_ms = ?, status = ?, served_at = ?, finished_at = ?
       WHERE id = ?`,
    )
    .run(
      nextIdx,
      newScore,
      totalMs,
      finished ? "finished" : "playing",
      null,
      finished ? now : null,
      run.id,
    );

  const result: RoundResult = {
    index: run.idx,
    prompt: prompt.text,
    category: prompt.category,
    answer: scored.matched ? scored.canonical : cleaned || "No answer",
    // Keep the reference answer sealed during the dive, including the final
    // round's landing screen. The completed summary is the only response that
    // should contain the reveal for a round.
    reference: "",
    tier: scored.tier,
    points: scored.points,
    timedOut,
    matched: scored.matched,
  };

  const updated = (await runById(run.id))!;
  return {
    result,
    score: newScore,
    finished,
    summary: finished ? await buildSummary(userId, updated) : undefined,
  };
}

export async function getRunSummary(userId: string, runId: string): Promise<DiveSummary | null> {
  const run = await runById(runId);
  if (!run || run.user_id !== userId || run.status !== "finished") return null;
  return buildSummary(userId, run);
}
