import { createGuestSession, getCurrentUser } from "@/lib/auth";
import { getPlayState, startRun } from "@/lib/daily";
import { HOUR, limitRequest, tooManyRequests } from "@/lib/rate-limit";
import { fail, json, modeFrom, readJson } from "@/lib/api";

export async function GET(request: Request) {
  const mode = modeFrom(new URL(request.url).searchParams.get("mode"));
  if (!mode) return fail("mode must be daily or unlimited.");
  const user = await getCurrentUser();
  if (!user && mode === "daily") return json({ ...getPlayState(null, mode), isGuest: true });
  if (!user || (user.isGuest && mode === "unlimited")) return fail("Sign in to dive.", 401);
  return json({ ...getPlayState(user.id, mode), isGuest: user.isGuest });
}

export async function POST(request: Request) {
  const body = await readJson<{ mode?: string }>(request);
  const mode = modeFrom(body?.mode ?? null);
  if (!mode) return fail("mode must be daily or unlimited.");
  let user = await getCurrentUser();
  if (mode === "unlimited" && (!user || user.isGuest)) return fail("Sign in to dive.", 401);
  if (!user) {
    const limit = limitRequest(request, "guest", 30, HOUR);
    if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
    user = await createGuestSession();
  }

  return json({ ...startRun(user.id, mode), isGuest: user.isGuest });
}
