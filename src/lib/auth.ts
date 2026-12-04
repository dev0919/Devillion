import "server-only";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { db, newId } from "./db";

export const SESSION_COOKIE = "dv_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export type User = {
  id: string;
  username: string;
  createdAt: number;
  isGuest: boolean;
};

type UserRow = {
  id: string;
  username: string;
  password_hash: string;
  is_guest: number;
  created_at: number;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function validateCredentials(
  username: unknown,
  password: unknown,
): { ok: true; username: string; password: string } | { ok: false; error: string } {
  if (typeof username !== "string" || typeof password !== "string") {
    return { ok: false, error: "Username and password are required." };
  }
  const name = username.trim();
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(name)) {
    return { ok: false, error: "Username must be 3-20 characters: letters, numbers, underscore." };
  }
  if (name.toLowerCase().startsWith("guest_")) {
    return { ok: false, error: "That username prefix is reserved." };
  }
  if (password.length < 8 || password.length > 200) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  return { ok: true, username: name, password };
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();
  await db()
    .prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(token, userId, now, now + SESSION_TTL_MS);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.DEVILION_INSECURE_COOKIES !== "1",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return token;
}

/** Start a temporary identity so the daily dive can be played without signup. */
export async function createGuestSession(): Promise<User> {
  const user = {
    id: newId(16),
    username: `guest_${newId(5)}`,
    createdAt: Date.now(),
    isGuest: true,
  } satisfies User;
  await db()
    .prepare("INSERT INTO users (id, username, password_hash, created_at, is_guest) VALUES (?, ?, '', ?, 1)")
    .run(user.id, user.username, user.createdAt);
  await createSession(user.id);
  return user;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = await db()
    .prepare(
      `SELECT u.id, u.username, u.created_at, u.is_guest, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .get(token) as (UserRow & { expires_at: number }) | undefined;

  if (!row) return null;
  if (row.expires_at <= Date.now()) {
    await db().prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return {
    id: row.id,
    username: row.username,
    createdAt: row.created_at,
    isGuest: row.is_guest === 1,
  };
}

export async function findUserByName(username: string): Promise<UserRow | undefined> {
  return await db()
    .prepare("SELECT * FROM users WHERE lower(username) = lower(?)")
    .get(username) as UserRow | undefined;
}

export async function createUser(username: string, password: string): Promise<User> {
  const id = newId();
  const now = Date.now();
  await db()
    .prepare("INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)")
    .run(id, username, hashPassword(password), now);
  return { id, username, createdAt: now, isGuest: false };
}

/** Move a guest's completed and in-progress runs onto a newly created account. */
export async function claimGuestRuns(guestId: string, userId: string): Promise<void> {
  if (guestId === userId) return;
  const connection = db();
  await connection.transaction(async () => {
    const guest = await connection.prepare("SELECT is_guest FROM users WHERE id = ?").get(guestId);
    if (guest?.is_guest === 1) {
      // Keep the account's existing daily run on conflicts. Preserve the guest
      // record and its share links if it still owns another run.
      await connection.prepare(`UPDATE runs SET user_id = ? WHERE user_id = ? AND
        (mode != 'daily' OR NOT EXISTS (SELECT 1 FROM runs AS owned
          WHERE owned.user_id = ? AND owned.mode = 'daily' AND owned.day = runs.day))`).run(userId, guestId, userId);
      await connection.prepare("DELETE FROM sessions WHERE user_id = ?").run(guestId);
      await connection.prepare("DELETE FROM users WHERE id = ? AND NOT EXISTS (SELECT 1 FROM runs WHERE user_id = ?)").run(guestId, guestId);
    }
  });
}

export async function userById(id: string): Promise<User | null> {
  const row = await db().prepare("SELECT id, username, created_at, is_guest FROM users WHERE id = ?").get(id) as
    | { id: string; username: string; created_at: number; is_guest: number }
    | undefined;
  return row
    ? { id: row.id, username: row.username, createdAt: row.created_at, isGuest: row.is_guest === 1 }
    : null;
}
