import { getCurrentUser } from "@/lib/auth";
import { roomState, submitRoomAnswer } from "@/lib/rooms";
import { errorMessage, fail, json, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ code: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) return fail("Sign in first.", 401);

  const body = await readJson<{ answer?: string }>(request);
  if (typeof body?.answer !== "string") return fail("answer must be a string.");

  try {
    submitRoomAnswer(code, user.id, body.answer);
    const state = roomState(code, user.id);
    if (!state) return fail("Room not found.", 404);
    return json(state);
  } catch (error) {
    return fail(errorMessage(error), 409);
  }
}
