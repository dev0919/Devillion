import "server-only";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function fail(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

export async function readJson<T>(request: Request): Promise<T | null> {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim();
  if (contentType !== "application/json") return null;
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(process.env.DEVILION_SITE_URL ?? request.url).origin) return null;
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function modeFrom(value: string | null): "daily" | "unlimited" | null {
  return value === "daily" || value === "unlimited" ? value : null;
}
