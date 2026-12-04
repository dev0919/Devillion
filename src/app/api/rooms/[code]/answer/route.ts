import { getCurrentUser } from "@/lib/auth";
import { roomState, submitRoomAnswer } from "@/lib/rooms";
import { errorMessage, fail, json, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ code: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user || user.isGuest) return fail("Sign in first.", 401);

  const body = await readJson<{ answer?: string; round?: number }>(request);
  if (typeof body?.answer !== "string") return fail("answer must be a string.");

  if (typeof body.round !== "number" || !Number.isInteger(body.round) || body.round < 1) return fail("round is required.");

  try {
    const outcome = await submitRoomAnswer(code, user.id, body.answer, body.round);
    if (outcome?.rejected) return json(outcome, 409);
    const state = await roomState(code, user.id);
    if (!state) return fail("Room not found.", 404);
    return json(state);
  } catch (error) {
    return fail(errorMessage(error), 409);
  }
}
