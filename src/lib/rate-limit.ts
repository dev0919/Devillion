import "server-only";
import { isIP } from "node:net";

/**
 * Small in-memory fixed-window rate limiter.
 *
 * Good enough for a single-process SQLite deployment; swap in a shared store
 * (Redis, the database) before scaling to multiple replicas.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

export function rateLimit(key: string, max: number, windowMs: number): RateLimitResult {
  const now = Date.now();

  // Opportunistic cleanup so the map cannot grow without bound.
  if (buckets.size >= MAX_BUCKETS) {
    for (const [existingKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(existingKey);
    }
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (!bucket && buckets.size >= MAX_BUCKETS) return { ok: false, retryAfterSeconds: 60 };
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > max) {
    return { ok: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/**
 * The configured reverse proxy must overwrite X-Real-IP. Without one, use
 * a bounded shared bucket instead of trusting caller-controlled headers.
 */
export function limitRequest(
  request: Request,
  scope: string,
  max: number,
  windowMs: number,
): RateLimitResult {
  const ip = process.env.DEVILION_TRUST_PROXY === "1"
    ? request.headers.get("x-real-ip")?.trim() ?? ""
    : "";
  return rateLimit(`${scope}:${isIP(ip) ? ip : "unproxied"}`, max, windowMs);
}

export function tooManyRequests(
  retryAfterSeconds: number,
  message = "Too many requests. Slow down and try again shortly.",
): Response {
  return Response.json(
    { error: message },
    {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, retryAfterSeconds)) },
    },
  );
}
