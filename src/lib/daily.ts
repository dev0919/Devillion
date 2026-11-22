import "server-only";
import { db, newId } from "./db";
import {
  GRACE_MS,
  ROUND_MS,
  ROUNDS_PER_DIVE,
  TIERS,
  type DiveSummary,
  type Mode,
  type PlayState,
  type PromptView,
  type RoundResult,
} from "./game-shared";
import { getPrompt, PROMPTS } from "./prompts";
import { scoreAnswer } from "./scoring";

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

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function shiftDay(day: string, delta: number): string {
  const t = Date.parse(`${day}T00:00:00Z`) + delta * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

export function diveNumber(day: string): number {
  const diff = Date.parse(`${day}T00:00:00Z`) - Date.parse(`${EPOCH_DAY}T00:00:00Z`);
  return Math.floor(diff / 86_400_000) + 1;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
export function dailyPromptIds(day: string): string[] {
  const existing = db()
    .prepare("SELECT prompt_ids FROM daily_sets WHERE day = ?")
    .get(day) as { prompt_ids: string } | undefined;
  if (existing) return JSON.parse(existing.prompt_ids) as string[];

  const seed = [...day].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = mulberry32(seed);
  const shuffled = seededShuffle(PROMPTS, rand);

  const picked: string[] = [];
  const seenCategories = new Set<string>();
  for (const prompt of shuffled) {
    if (picked.length === 6) break;
    if (seenCategories.has(prompt.category)) continue;
    seenCategories.add(prompt.category);
    picked.push(prompt.id);
  }
  for (const prompt of shuffled) {
    if (picked.length === ROUNDS_PER_DIVE) break;
    if (!picked.includes(prompt.id)) picked.push(prompt.id);
  }

  db()
    .prepare("INSERT OR IGNORE INTO daily_sets (day, prompt_ids, created_at) VALUES (?, ?, ?)")
    .run(day, JSON.stringify(picked), Date.now());
  return picked;
}

function randomPromptIds(): string[] {
  const shuffled = seededShuffle(PROMPTS, Math.random);
  return shuffled.slice(0, ROUNDS_PER_DIVE).map((p) => p.id);
}

function promptView(index: number, promptId: string, servedAt: number): PromptView {
  const prompt = getPrompt(promptId);
  const elapsed = Date.now() - servedAt;
  const secondsLeft = Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000));
  return {
    index,
    total: ROUNDS_PER_DIVE,
    category: prompt.category,
    text: prompt.text,
    secondsLeft,
  };
}

function runById(runId: string): RunRow | undefined {
  return db().prepare("SELECT * FROM runs WHERE id = ?").get(runId) as RunRow | undefined;
}

function findDailyRun(userId: string, day: string): RunRow | undefined {
  return db()
    .prepare("SELECT * FROM runs WHERE user_id = ? AND mode = 'daily' AND day = ?")
    .get(userId, day) as RunRow | undefined;
}

function findActiveUnlimited(userId: string): RunRow | undefined {
  return db()
    .prepare(
      `SELECT * FROM runs WHERE user_id = ? AND mode = 'unlimited' AND status = 'playing'
       ORDER BY started_at DESC LIMIT 1`,
    )
    .get(userId) as RunRow | undefined;
}

export function getPlayState(userId: string, mode: Mode): PlayState {
  const day = mode === "daily" ? todayKey() : null;
  const run = day ? findDailyRun(userId, day) : findActiveUnlimited(userId);

  if (!run) {
    const best = db()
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
      summary: buildSummary(userId, run),
    };
  }

  const ids = JSON.parse(run.prompt_ids) as string[];
  const servedAt = run.served_at ?? Date.now();
  if (run.served_at === null) {
    db().prepare("UPDATE runs SET served_at = ? WHERE id = ?").run(servedAt, run.id);
  }

  return {
    status: "playing",
    mode,
    day,
    diveNumber: day ? diveNumber(day) : null,
    runId: run.id,
    prompt: promptView(run.idx, ids[run.idx]!, servedAt),
    score: run.score,
    results: answerRows(run.id).map((a) => toRoundResult(a)),
  };
}

export function startRun(userId: string, mode: Mode): PlayState {
  const day = mode === "daily" ? todayKey() : null;
  const existing = day ? findDailyRun(userId, day) : findActiveUnlimited(userId);
  if (existing) return getPlayState(userId, mode);

  const ids = day ? dailyPromptIds(day) : randomPromptIds();
  const id = newId(16);
  const now = Date.now();
  try {
    db()
      .prepare(
        `INSERT INTO runs (id, user_id, mode, day, prompt_ids, idx, score, status, served_at, started_at, total_ms)
         VALUES (?, ?, ?, ?, ?, 0, 0, 'playing', ?, ?, 0)`,
      )
      .run(id, userId, mode, day, JSON.stringify(ids), now, now);
  } catch (error) {
    // A concurrent request may have created the run first (daily has a unique index).
    const raced = day ? findDailyRun(userId, day) : findActiveUnlimited(userId);
    if (raced) return getPlayState(userId, mode);
    throw error;
  }

  return getPlayState(userId, mode);
}

function answerRows(runId: string): AnswerRow[] {
  return db()
    .prepare("SELECT * FROM answers WHERE run_id = ? ORDER BY idx ASC")
    .all(runId) as AnswerRow[];
}

function toRoundResult(row: AnswerRow): RoundResult {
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
}

export function computeStreak(userId: string, today = todayKey()): number {
  const rows = db()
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

export function buildSummary(userId: string, run: RunRow): DiveSummary {
  const rounds = answerRows(run.id).map(toRoundResult);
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

  const stats = db()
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
    streak: computeStreak(userId),
    bestScore: stats.best,
    avgScore: stats.avg === null ? null : Math.round(stats.avg * 10) / 10,
  };
}

export type SubmitOutcome = {
  result: RoundResult;
  score: number;
  finished: boolean;
  summary?: DiveSummary;
};

export function submitAnswer(userId: string, runId: string, raw: string): SubmitOutcome {
  const run = runById(runId);
  if (!run) throw new Error("Dive not found.");
  if (run.user_id !== userId) throw new Error("That dive belongs to someone else.");
  if (run.status !== "playing") throw new Error("This dive is already finished.");
  if (run.served_at === null) throw new Error("This prompt was not served yet.");

  const ids = JSON.parse(run.prompt_ids) as string[];
  const promptId = ids[run.idx];
  if (!promptId) throw new Error("Dive is out of prompts.");
  const prompt = getPrompt(promptId);

  const now = Date.now();
  const elapsed = Math.max(0, now - run.served_at);
  const cleaned = raw.trim().slice(0, 200);
  const timedOut = cleaned.length === 0 || elapsed > ROUND_MS + GRACE_MS;

  const scored = timedOut
    ? { tier: 0, points: 0, matched: false, canonical: cleaned || "No answer" }
    : scoreAnswer(prompt, cleaned);

  const inserted = db()
    .prepare(
      `INSERT OR IGNORE INTO answers
       (run_id, idx, prompt_id, answer, tier, points, elapsed_ms, timed_out, matched)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      run.id,
      run.idx,
      promptId,
      scored.canonical,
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

  db()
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
    answer: scored.canonical,
    reference: prompt.reference,
    tier: scored.tier,
    points: scored.points,
    timedOut,
    matched: scored.matched,
  };

  const updated = runById(run.id)!;
  return {
    result,
    score: newScore,
    finished,
    summary: finished ? buildSummary(userId, updated) : undefined,
  };
}

export function getRunSummary(userId: string, runId: string): DiveSummary | null {
  const run = runById(runId);
  if (!run || run.user_id !== userId) return null;
  return buildSummary(userId, run);
}
