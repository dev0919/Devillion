import { getCurrentUser } from "@/lib/auth";
import { searchUsers } from "@/lib/social";
import { fail, json } from "@/lib/api";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) return json({ users: [] });
  return json({ users: searchUsers(q.slice(0, 30), user.id) });
}
