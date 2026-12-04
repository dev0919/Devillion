import { getCurrentUser } from "@/lib/auth";
import { searchUsers } from "@/lib/social";
import { fail, json } from "@/lib/api";
import { MINUTE, limitRequest, tooManyRequests } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);

  const limit = limitRequest(request, "search", 60, MINUTE);
  if (limit && !limit.ok) return tooManyRequests(limit.retryAfterSeconds);

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) return json({ users: [] });
  return json({ users: await searchUsers(q.slice(0, 30), user.id) });
}
