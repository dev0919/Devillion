import { createSession, findUserByName, verifyPassword } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/api";

export async function POST(request: Request) {
  const body = await readJson<{ username?: string; password?: string }>(request);
  if (typeof body?.username !== "string" || typeof body?.password !== "string") {
    return fail("Username and password are required.");
  }

  const row = findUserByName(body.username.trim());
  if (!row || !verifyPassword(body.password, row.password_hash)) {
    return fail("Wrong username or password.", 401);
  }

  await createSession(row.id);
  return json({ user: { id: row.id, username: row.username } });
}
