import "server-only";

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
  if (buckets.size > MAX_BUCKETS) {
    for (const [existingKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(existingKey);
    }
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > max) {
    return { ok: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/** Best-effort client identity from proxy headers. */
function requestIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = forwarded || request.headers.get("x-real-ip")?.trim() || "";
  // Node reports loopback as IPv4-mapped IPv6 (::ffff:127.0.0.1) and some
  // proxies bracket IPv6 addresses — normalize both.
  return raw.replace(/^::ffff:/, "").replace(/^\[(.+)\]$/, "$1");
}

const LOCAL_IPS = new Set(["127.0.0.1", "::1", "localhost", ""]);

/**
 * IP-scoped limit for a request. Returns null (no limit) when the request is
 * loopback or unproxied: local dev, the test suite, and bare deployments
 * without a reverse proxy are not limited.
 */
export function limitRequest(
  request: Request,
  scope: string,
  max: number,
  windowMs: number,
): RateLimitResult | null {
  const ip = requestIp(request);
  if (LOCAL_IPS.has(ip)) return null;
  return rateLimit(`${scope}:${ip}`, max, windowMs);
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
