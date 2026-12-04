import { getCurrentUser } from "@/lib/auth";
import { createRoom } from "@/lib/rooms";
import { db } from "@/lib/db";
import { errorMessage, fail, json } from "@/lib/api";
import { HOUR, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.isGuest) return fail("Sign in first.", 401);

  const rows = await db()
    .prepare(
      `SELECT r.code, r.status, r.created_at,
        (SELECT COUNT(*) FROM room_players p WHERE p.code = r.code) AS players,
        (SELECT u.username FROM users u WHERE u.id = r.host_id) AS host
       FROM rooms r
       JOIN room_players me ON me.code = r.code AND me.user_id = ?
       WHERE r.status != 'finished'
       ORDER BY r.created_at DESC LIMIT 10`,
    )
    .all(user.id) as {
    code: string;
    status: string;
    created_at: number;
    players: number;
    host: string;
  }[];

  return json({ rooms: rows });
}

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.isGuest) return fail("Sign in to host a room.", 401);

  const limit = rateLimit(`room:${user.id}`, 10, HOUR);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds, "Too many rooms created. Try again later.");

  try {
    const code = await createRoom(user.id);
    return json({ code }, 201);
  } catch (error) {
    return fail(errorMessage(error), 500);
  }
}
