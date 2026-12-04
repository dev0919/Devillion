import { getCurrentUser } from "@/lib/auth";
import { reportMissingAnswer } from "@/lib/daily";
import { errorMessage, fail, json, readJson } from "@/lib/api";
import { MINUTE, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Start a dive before reporting an answer.", 401);
  const body = await readJson<{ runId?: string; index?: number; answer?: string }>(request);
  if (!body || typeof body.runId !== "string" || typeof body.answer !== "string" || !Number.isInteger(body.index)) {
    return fail("runId, index, and answer are required.");
  }
  const limit = rateLimit(`play-report:${user.id}`, 20, MINUTE);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
  try {
    return json(await reportMissingAnswer(user.id, body.runId, body.index!, body.answer));
  } catch (error) {
    return fail(errorMessage(error));
  }
}
