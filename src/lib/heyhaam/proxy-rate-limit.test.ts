import { afterEach, describe, expect, it } from "vitest";
import {
  checkSlidingWindowRateLimit,
  clientIpFromRequest,
  resetHeyhaamProxyRateLimitStore,
} from "./proxy-rate-limit";

afterEach(() => {
  resetHeyhaamProxyRateLimitStore();
});

describe("checkSlidingWindowRateLimit", () => {
  it("allows up to the limit then blocks", () => {
    const store = new Map<string, number[]>();
    const base = 1_000_000;

    for (let i = 0; i < 30; i += 1) {
      const result = checkSlidingWindowRateLimit("user:a", {
        limit: 30,
        windowMs: 60_000,
        now: base + i,
        store,
      });
      expect(result.allowed).toBe(true);
    }

    const blocked = checkSlidingWindowRateLimit("user:a", {
      limit: 30,
      windowMs: 60_000,
      now: base + 30,
      store,
    });
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    }
  });

  it("resets after the window slides", () => {
    const store = new Map<string, number[]>();
    const base = 1_000_000;

    for (let i = 0; i < 30; i += 1) {
      checkSlidingWindowRateLimit("user:b", {
        limit: 30,
        windowMs: 60_000,
        now: base + i,
        store,
      });
    }

    const afterWindow = checkSlidingWindowRateLimit("user:b", {
      limit: 30,
      windowMs: 60_000,
      now: base + 60_001,
      store,
    });
    expect(afterWindow.allowed).toBe(true);
  });
});

describe("clientIpFromRequest", () => {
  it("prefers the first x-forwarded-for hop", () => {
    const headers = new Headers({
      "x-forwarded-for": "1.2.3.4, 10.0.0.1",
      "x-real-ip": "9.9.9.9",
    });
    expect(clientIpFromRequest(headers)).toBe("1.2.3.4");
  });
});
