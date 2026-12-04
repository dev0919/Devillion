import { getCurrentUser } from "@/lib/auth";
import { computeStreak } from "@/lib/daily";
import { json } from "@/lib/api";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return json({ user: null });
  return json({
    user: { id: user.id, username: user.username },
    streak: await computeStreak(user.id),
  });
}
