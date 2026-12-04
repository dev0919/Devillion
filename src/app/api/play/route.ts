import { createGuestSession, getCurrentUser } from "@/lib/auth";
import { getPlayState, startRun } from "@/lib/daily";
import { HOUR, limitRequest, tooManyRequests } from "@/lib/rate-limit";
import { fail, json, modeFrom, readJson } from "@/lib/api";

export async function GET(request: Request) {
  const mode = modeFrom(new URL(request.url).searchParams.get("mode"));
  if (!mode) return fail("Only the daily dive is currently available.");
  const user = await getCurrentUser();
  if (!user) return json({ ...await getPlayState(null, mode), isGuest: true });
  return json({ ...await getPlayState(user.id, mode), isGuest: user.isGuest });
}

export async function POST(request: Request) {
  const body = await readJson<{ mode?: string }>(request);
  const mode = modeFrom(body?.mode ?? null);
  if (!mode) return fail("Only the daily dive is currently available.");
  let user = await getCurrentUser();
  if (!user) {
    const limit = limitRequest(request, "guest", 30, HOUR);
    if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
    user = await createGuestSession();
  }

  return json({ ...await startRun(user.id, mode), isGuest: user.isGuest });
}
