import { getCurrentUser } from "@/lib/auth";
import { joinRoom, leaveRoom, roomState, startRoom } from "@/lib/rooms";
import { errorMessage, fail, json, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ code: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { code } = await params;
  const user = await getCurrentUser();
  const state = await roomState(code, user?.id ?? null);
  if (!state) return fail("Room not found.", 404);
  return json(state);
}

export async function POST(request: Request, { params }: Ctx) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user || user.isGuest) return fail("Sign in first.", 401);

  const body = await readJson<{ action?: string }>(request);
  try {
    if (body?.action === "join") await joinRoom(code, user.id);
    else if (body?.action === "leave") await leaveRoom(code, user.id);
    else if (body?.action === "start") await startRoom(code, user.id);
    else return fail("action must be join, leave, or start.");

    return json(await roomState(code, user.id));
  } catch (error) {
    return fail(errorMessage(error), 409);
  }
}
