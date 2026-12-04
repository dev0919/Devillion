import { claimGuestRuns, createSession, findUserByName, getCurrentUser, verifyPassword } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/api";
import { MINUTE, limitRequest, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = limitRequest(request, "login", 10, 15 * MINUTE);
  if (limit && !limit.ok) {
    return tooManyRequests(limit.retryAfterSeconds, "Too many login attempts. Wait a moment and try again.");
  }

  const body = await readJson<{ username?: string; password?: string }>(request);
  if (typeof body?.username !== "string" || typeof body?.password !== "string") {
    return fail("Username and password are required.");
  }

  if (body.username.length > 20 || body.password.length > 200) return fail("Wrong username or password.", 401);
  const accountLimit = rateLimit(`login-account:${body.username.trim().toLowerCase()}`, 12, 15 * MINUTE);
  if (!accountLimit.ok) return tooManyRequests(accountLimit.retryAfterSeconds);
  const row = await findUserByName(body.username.trim());
  if (!row || !verifyPassword(body.password, row.password_hash)) {
    return fail("Wrong username or password.", 401);
  }

  const previous = await getCurrentUser();
  if (previous?.isGuest) await claimGuestRuns(previous.id, row.id);
  await createSession(row.id);
  return json({ user: { id: row.id, username: row.username } });
}
