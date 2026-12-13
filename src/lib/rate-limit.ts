export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSeconds: number;
}

export interface InMemoryRateLimiter {
  check: (key: string, now?: number) => RateLimitResult;
  reset: (key?: string) => void;
}

/**
 * Creates a lightweight in-memory sliding-window rate limiter keyed by client IP
 * or identifier. Prunes expired timestamps to prevent unbounded memory growth.
 */
export function createInMemoryRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  maxKeys?: number;
}): InMemoryRateLimiter {
  const { windowMs, maxRequests, maxKeys = 5000 } = options;
  const buckets = new Map<string, number[]>();

  function pruneStaleKeys(cutoff: number): void {
    if (buckets.size <= maxKeys) {
      return;
    }
    for (const [key, timestamps] of buckets.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, active);
      }
      if (buckets.size <= maxKeys) {
        break;
      }
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      const normalizedKey = key.trim() || "unknown";
      const cutoff = now - windowMs;
      const existing = buckets.get(normalizedKey) ?? [];
      const active = existing.filter((ts) => ts > cutoff);

      if (active.length >= maxRequests) {
        const oldestActive = active[0] ?? now;
        const retryAfterMs = Math.max(1000, oldestActive + windowMs - now);
        buckets.set(normalizedKey, active);
        return {
          allowed: false,
          remaining: 0,
          limit: maxRequests,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      active.push(now);
      buckets.set(normalizedKey, active);
      pruneStaleKeys(cutoff);

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        limit: maxRequests,
        retryAfterSeconds: 0,
      };
    },

    reset(key?: string): void {
      if (key !== undefined) {
        buckets.delete(key.trim() || "unknown");
      } else {
        buckets.clear();
      }
    },
  };
}

/**
 * Extracts a best-effort client IP from standard proxy headers for rate limiting.
 */
export function extractClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "127.0.0.1";
}
