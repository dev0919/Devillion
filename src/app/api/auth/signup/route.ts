import { claimGuestRuns, createSession, createUser, findUserByName, getCurrentUser, validateCredentials } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/api";
import { HOUR, limitRequest, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = limitRequest(request, "signup", 5, HOUR);
  if (limit && !limit.ok) {
    return tooManyRequests(limit.retryAfterSeconds, "Too many signups from this network. Try again later.");
  }

  const body = await readJson<{ username?: string; password?: string }>(request);
  const parsed = validateCredentials(body?.username, body?.password);
  if (!parsed.ok) return fail(parsed.error);

  if (findUserByName(parsed.username)) {
    return fail("That username is taken.", 409);
  }

  const user = createUser(parsed.username, parsed.password);
  const previous = await getCurrentUser();
  if (previous?.isGuest) claimGuestRuns(previous.id, user.id);
  await createSession(user.id);
  return json({ user: { id: user.id, username: user.username } }, 201);
}
