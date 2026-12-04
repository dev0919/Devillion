import { getCurrentUser } from "@/lib/auth";
import { diveNumber, isDayKey, todayKey } from "@/lib/daily";
import { leaderboard } from "@/lib/social";
import { fail, json } from "@/lib/api";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") === "friends" ? "friends" : "global";
  const dayParam = url.searchParams.get("day");
  const day = isDayKey(dayParam) ? dayParam : todayKey();

  const user = await getCurrentUser();
  if (scope === "friends" && !user) return fail("Sign in to see the friends board.", 401);

  return json({
    day,
    diveNumber: diveNumber(day),
    scope,
    entries: await leaderboard(day, scope, user?.id ?? null),
  });
}
