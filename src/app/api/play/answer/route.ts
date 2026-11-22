import { getCurrentUser } from "@/lib/auth";
import { submitAnswer } from "@/lib/daily";
import { errorMessage, fail, json, readJson } from "@/lib/api";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in to dive.", 401);

  const body = await readJson<{ runId?: string; answer?: string }>(request);
  if (typeof body?.runId !== "string") return fail("runId is required.");
  if (typeof body?.answer !== "string") return fail("answer must be a string.");

  try {
    return json(submitAnswer(user.id, body.runId, body.answer));
  } catch (error) {
    return fail(errorMessage(error), 409);
  }
}
