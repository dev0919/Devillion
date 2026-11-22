import { createSession, createUser, findUserByName, validateCredentials } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/api";

export async function POST(request: Request) {
  const body = await readJson<{ username?: string; password?: string }>(request);
  const parsed = validateCredentials(body?.username, body?.password);
  if (!parsed.ok) return fail(parsed.error);

  if (findUserByName(parsed.username)) {
    return fail("That username is taken.", 409);
  }

  const user = createUser(parsed.username, parsed.password);
  await createSession(user.id);
  return json({ user: { id: user.id, username: user.username } }, 201);
}
