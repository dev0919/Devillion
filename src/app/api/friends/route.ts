import { getCurrentUser } from "@/lib/auth";
import { friendRows, follow, unfollow } from "@/lib/social";
import { db } from "@/lib/db";
import { errorMessage, fail, json, readJson } from "@/lib/api";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);
  return json({ friends: await friendRows(user.id) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);

  const body = await readJson<{ userId?: string; action?: string }>(request);
  if (typeof body?.userId !== "string") return fail("userId is required.");
  if (body.userId === user.id) return fail("You cannot follow yourself.");

  const target = await db().prepare("SELECT 1 FROM users WHERE id = ?").get(body.userId);
  if (!target) return fail("That diver does not exist.", 404);

  try {
    if (body.action === "unfollow") await unfollow(user.id, body.userId);
    else await follow(user.id, body.userId);
    return json({ ok: true });
  } catch (error) {
    return fail(errorMessage(error), 500);
  }
}
