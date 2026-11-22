import { getCurrentUser } from "@/lib/auth";
import { getPlayState, startRun } from "@/lib/daily";
import { fail, json, modeFrom, readJson } from "@/lib/api";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to dive.", 401);

  const mode = modeFrom(new URL(request.url).searchParams.get("mode"));
  if (!mode) return fail("mode must be daily or unlimited.");

  return json(getPlayState(user.id, mode));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to dive.", 401);

  const body = await readJson<{ mode?: string }>(request);
  const mode = modeFrom(body?.mode ?? null);
  if (!mode) return fail("mode must be daily or unlimited.");

  return json(startRun(user.id, mode));
}
