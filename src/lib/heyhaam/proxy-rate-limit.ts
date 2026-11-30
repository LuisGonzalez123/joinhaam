/** Sliding-window budget for `/api/heyhaam/*` (single Node instance). */
export const HEYHAAM_PROXY_RATE_LIMIT = 30;
export const HEYHAAM_PROXY_RATE_WINDOW_MS = 60_000;

type RateLimitStore = Map<string, number[]>;

const globalStore: RateLimitStore = new Map();

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

/**
 * In-memory sliding window. Fine for one Node process; replace with Redis
 * when running multiple instances / serverless replicas.
 */
export function checkSlidingWindowRateLimit(
  key: string,
  {
    limit = HEYHAAM_PROXY_RATE_LIMIT,
    windowMs = HEYHAAM_PROXY_RATE_WINDOW_MS,
    now = Date.now(),
    store = globalStore,
  }: {
    limit?: number;
    windowMs?: number;
    now?: number;
    store?: RateLimitStore;
  } = {},
): RateLimitResult {
  const windowStart = now - windowMs;
  let stamps = store.get(key) ?? [];
  stamps = stamps.filter((t) => t > windowStart);

  if (stamps.length >= limit) {
    store.set(key, stamps);
    const oldest = stamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  stamps.push(now);
  store.set(key, stamps);

  // Soft prune to avoid unbounded map growth.
  if (store.size > 5_000) {
    for (const [k, times] of store) {
      const fresh = times.filter((t) => t > windowStart);
      if (fresh.length === 0) store.delete(k);
      else store.set(k, fresh);
    }
  }

  return { allowed: true };
}

/** Test helper — clears the process-global store. */
export function resetHeyhaamProxyRateLimitStore(): void {
  globalStore.clear();
}

export function clientIpFromRequest(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
