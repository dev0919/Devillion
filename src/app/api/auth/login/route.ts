import { createSession, findUserByName, verifyPassword } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/api";
import { MINUTE, limitRequest, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = limitRequest(request, "login", 10, 15 * MINUTE);
  if (limit && !limit.ok) {
    return tooManyRequests(limit.retryAfterSeconds, "Too many login attempts. Wait a moment and try again.");
  }

  const body = await readJson<{ username?: string; password?: string }>(request);
  if (typeof body?.username !== "string" || typeof body?.password !== "string") {
    return fail("Username and password are required.");
  }

  const row = findUserByName(body.username.trim());
  if (!row || !verifyPassword(body.password, row.password_hash)) {
    return fail("Wrong username or password.", 401);
  }

  await createSession(row.id);
  return json({ user: { id: row.id, username: row.username } });
}
