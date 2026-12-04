import "server-only";
import { practicePromptIds } from "./daily";
import { db } from "./db";
import {
  GRACE_MS,
  ROUND_MS,
  ROUNDS_PER_DIVE,
  type RoomAnswerView,
  type RoomResultView,
  type RoomState,
  type RoomPlayerView,
} from "./game-shared";
import { getPrompt } from "./prompts";
import { scoreAnswer, suggestAnswer } from "./scoring";

type RoomRow = {
  code: string;
  host_id: string;
  status: "lobby" | "playing" | "finished";
  round: number;
  prompt_ids: string;
  round_started_at: number | null;
  advance_at: number | null;
  created_at: number;
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_PLAYERS = 8;

async function makeCode(): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = "";
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    for (const b of bytes) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
    const exists = await db().prepare("SELECT 1 FROM rooms WHERE code = ?").get(code);
    if (!exists) return code;
  }
  throw new Error("Could not allocate a room code. Try again.");
}

async function roomByCode(code: string): Promise<RoomRow | undefined> {
  return await db().prepare("SELECT * FROM rooms WHERE code = ?").get(code.toUpperCase()) as
    | RoomRow
    | undefined;
}

export async function createRoom(userId: string): Promise<string> {
  const code = await makeCode();
  const ids = await practicePromptIds();
  await db()
    .prepare(
      `INSERT INTO rooms (code, host_id, status, round, prompt_ids, round_started_at, advance_at, created_at)
       VALUES (?, ?, 'lobby', 0, ?, NULL, NULL, ?)`,
    )
    .run(code, userId, JSON.stringify(ids), Date.now());
  await db()
    .prepare("INSERT INTO room_players (code, user_id, joined_at, score) VALUES (?, ?, ?, 0)")
    .run(code, userId, Date.now());
  return code;
}

export async function joinRoom(code: string, userId: string): Promise<void> {
  const room = await roomByCode(code);
  if (!room) throw new Error("Room not found.");
  const count = await db()
    .prepare("SELECT COUNT(*) AS c FROM room_players WHERE code = ?")
    .get(room.code) as { c: number };
  const already = await db()
    .prepare("SELECT 1 FROM room_players WHERE code = ? AND user_id = ?")
    .get(room.code, userId);
  if (!already && count.c >= MAX_PLAYERS) throw new Error("This room is full (8 players).");
  if (!already && room.status !== "lobby") throw new Error("This dive already started.");
  await db()
    .prepare("INSERT OR IGNORE INTO room_players (code, user_id, joined_at, score) VALUES (?, ?, ?, 0)")
    .run(room.code, userId, Date.now());
}

export async function leaveRoom(code: string, userId: string): Promise<void> {
  const room = await roomByCode(code);
  if (!room) return;
  const removed = await db().prepare("DELETE FROM room_players WHERE code = ? AND user_id = ?").run(room.code, userId);
  if (!removed.changes) return;

  await db().prepare("DELETE FROM room_answers WHERE code = ? AND user_id = ?").run(room.code, userId);
  const remaining = await db()
    .prepare("SELECT user_id FROM room_players WHERE code = ? ORDER BY joined_at ASC")
    .all(room.code) as { user_id: string }[];
  if (remaining.length === 0) {
    await db().prepare("DELETE FROM rooms WHERE code = ?").run(room.code);
  } else {
    if (room.host_id === userId) {
      await db().prepare("UPDATE rooms SET host_id = ? WHERE code = ?").run(remaining[0]!.user_id, room.code);
    }
    if (room.status === "playing" && await allAnswered(room.code, room.round, remaining.length)) {
      await db().prepare("UPDATE rooms SET advance_at = ? WHERE code = ? AND advance_at IS NULL").run(Date.now() + 2_500, room.code);
    }
  }
}

export async function startRoom(code: string, userId: string): Promise<void> {
  const room = await roomByCode(code);
  if (!room) throw new Error("Room not found.");
  if (room.host_id !== userId) throw new Error("Only the host can start the dive.");
  if (room.status !== "lobby") throw new Error("This dive already started.");
  await db()
    .prepare("UPDATE rooms SET status = 'playing', round = 0, round_started_at = ?, advance_at = NULL WHERE code = ?")
    .run(Date.now(), room.code);
}

async function allAnswered(code: string, round: number, players: number): Promise<boolean> {
  const answered = await db()
    .prepare(`SELECT COUNT(*) AS c FROM room_answers a JOIN room_players p
      ON p.code = a.code AND p.user_id = a.user_id WHERE a.code = ? AND a.round = ?`)
    .get(code, round) as { c: number };
  return answered.c >= players;
}

/** Advance expired rounds. Safe to call from any poll; it is idempotent. */
async function advance(code: string): Promise<void> {
  for (let guard = 0; guard < ROUNDS_PER_DIVE + 2; guard++) {
    const room = await roomByCode(code);
    if (!room || room.status !== "playing" || room.round_started_at === null) return;

    const elapsed = Date.now() - room.round_started_at;
    const expired = elapsed > ROUND_MS + GRACE_MS;
    const revealDone = room.advance_at !== null && Date.now() >= room.advance_at;

    if (!expired && !revealDone) return;

    const next = room.round + 1;
    if (next >= ROUNDS_PER_DIVE) {
      await db()
        .prepare(
          "UPDATE rooms SET status = 'finished', round = ?, round_started_at = NULL, advance_at = NULL WHERE code = ?",
        )
        .run(room.round, room.code);
      return;
    }
    await db()
      .prepare("UPDATE rooms SET round = ?, round_started_at = ?, advance_at = NULL WHERE code = ?")
      .run(next, Date.now(), room.code);
  }
}

export async function submitRoomAnswer(code: string, userId: string, raw: string, round: number): Promise<{ rejected: true; error: string; suggestion?: string; round: number } | void> {
  const room = await roomByCode(code);
  if (!room) throw new Error("Room not found.");
  if (round <= room.round) return;
  if (round !== room.round + 1) throw new Error("That round is not active.");
  if (room.status !== "playing" || room.round_started_at === null) throw new Error("The dive is not running.");
  const member = await db()
    .prepare("SELECT 1 FROM room_players WHERE code = ? AND user_id = ?")
    .get(room.code, userId);
  if (!member) throw new Error("You are not in this room.");

  const ids = JSON.parse(room.prompt_ids) as string[];
  const promptId = ids[room.round];
  if (!promptId) throw new Error("Round out of range.");
  const prompt = getPrompt(promptId);

  const elapsed = Math.max(0, Date.now() - room.round_started_at);
  const cleaned = raw.trim().slice(0, 200);
  const timedOut = cleaned.length === 0 || elapsed > ROUND_MS + GRACE_MS;
  const scored = timedOut
    ? { tier: 0, points: 0, matched: false, canonical: cleaned || "No answer" }
    : scoreAnswer(prompt, cleaned);
  if (!timedOut && !scored.matched && elapsed < ROUND_MS) {
    return { rejected: true, error: "Not in this question’s answer list. Try another — the clock is still running.", suggestion: suggestAnswer(prompt, cleaned) ?? undefined, round: room.round + 1 };
  }

  const inserted = await db()
    .prepare(
      `INSERT OR IGNORE INTO room_answers
       (code, round, user_id, answer, tier, points, elapsed_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(room.code, room.round, userId, scored.canonical, scored.tier, scored.points, elapsed);

  if (inserted.changes > 0 && scored.points > 0) {
    await db()
      .prepare("UPDATE room_players SET score = score + ? WHERE code = ? AND user_id = ?")
      .run(scored.points, room.code, userId);
  }

  const players = await db()
    .prepare("SELECT COUNT(*) AS c FROM room_players WHERE code = ?")
    .get(room.code) as { c: number };
  if (await allAnswered(room.code, room.round, players.c)) {
    // Everyone is in: show the reveal for ~2.5s, then advance on the next poll.
    await db().prepare("UPDATE rooms SET advance_at = ? WHERE code = ? AND advance_at IS NULL").run(Date.now() + 2_500, room.code);
  }
}

export async function roomState(code: string, viewerId: string | null): Promise<RoomState | null> {
  await advance(code);
  const room = await roomByCode(code);
  if (!room) return null;

  const players = await db()
    .prepare(
      `SELECT p.user_id, u.username, p.score
       FROM room_players p JOIN users u ON u.id = p.user_id
       WHERE p.code = ? ORDER BY p.joined_at ASC`,
    )
    .all(room.code) as { user_id: string; username: string; score: number }[];

  const answeredRows = await db()
    .prepare("SELECT user_id FROM room_answers WHERE code = ? AND round = ?")
    .all(room.code, room.round) as { user_id: string }[];
  const activePlayers = new Set(players.map((player) => player.user_id));
  const answered = new Set(answeredRows.map((row) => row.user_id).filter((id) => activePlayers.has(id)));

  const isMember = viewerId !== null && players.some((p) => p.user_id === viewerId);
  const isHost = viewerId !== null && room.host_id === viewerId;
  const ids = JSON.parse(room.prompt_ids) as string[];

  let myAnswer: RoomState["myAnswer"] = null;
  if (viewerId && isMember) {
    const row = await db()
      .prepare("SELECT answer, tier, points FROM room_answers WHERE code = ? AND round = ? AND user_id = ?")
      .get(room.code, room.round, viewerId) as
      | { answer: string; tier: number; points: number }
      | undefined;
    if (row) myAnswer = { answer: row.answer, tier: row.tier, points: row.points };
  }

  const playerViews: RoomPlayerView[] = players.map((p) => ({
    username: p.username,
    score: p.score,
    answered: answered.has(p.user_id),
    isHost: p.user_id === room.host_id,
    isMe: p.user_id === viewerId,
  }));

  let results: RoomResultView[] | null = null;
  if (room.status === "finished" && isMember) {
    results = await Promise.all(players.map(async (p) => {
      const rows = await db()
        .prepare(
          `SELECT round, answer, tier, points FROM room_answers
           WHERE code = ? AND user_id = ? ORDER BY round ASC`,
        )
        .all(room.code, p.user_id) as {
        round: number;
        answer: string;
        tier: number;
        points: number;
      }[];
      const byRound = new Map(rows.map((r) => [r.round, r]));
      const rounds: RoomAnswerView[] = ids.map((id, i) => {
        const prompt = getPrompt(id);
        const row = byRound.get(i);
        return {
          round: i,
          prompt: prompt.text,
          answer: row?.answer ?? "No answer",
          tier: row?.tier ?? 0,
          points: row?.points ?? 0,
          reference: prompt.reference,
        };
      });
      return { username: p.username, score: p.score, rounds };
    }));
    results.sort((a, b) => b.score - a.score || a.username.localeCompare(b.username));
  }

  const elapsed = room.round_started_at === null ? 0 : Date.now() - room.round_started_at;
  const secondsLeft =
    room.status === "playing" ? Math.max(0, Math.ceil((ROUND_MS - elapsed) / 1000)) : 0;

  const current = ids[room.round];
  const prompt =
    room.status === "playing" && current && isMember
      ? { index: room.round, text: getPrompt(current).text, category: getPrompt(current).category }
      : null;

  return {
    code: room.code,
    status: room.status,
    host: players.find((p) => p.user_id === room.host_id)?.username ?? "—",
    isHost,
    isMember,
    round: room.round + 1,
    totalRounds: ROUNDS_PER_DIVE,
    secondsLeft,
    prompt,
    players: playerViews,
    answeredCount: answered.size,
    myAnswer,
    results,
  };
}
