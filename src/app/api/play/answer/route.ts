import { getCurrentUser } from "@/lib/auth";
import { submitAnswer } from "@/lib/daily";
import { errorMessage, fail, json, readJson } from "@/lib/api";

import { MINUTE, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Start a daily dive first.", 401);

  const body = await readJson<{ runId?: string; answer?: string; index?: number }>(request);
  if (typeof body?.runId !== "string") return fail("runId is required.");
  if (typeof body?.answer !== "string") return fail("answer must be a string.");
  if (body.index !== undefined && (!Number.isInteger(body.index) || body.index < 0 || body.index > 6)) return fail("Invalid prompt index.");

  const limit = rateLimit(`play-answer:${user.id}`, 90, MINUTE);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);

  try {
    return json(await submitAnswer(user.id, body.runId, body.answer, body.index));
  } catch (error) {
    return fail(errorMessage(error), 409);
  }
}
