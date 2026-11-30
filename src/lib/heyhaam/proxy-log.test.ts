import { describe, expect, it, vi } from "vitest";
import { hashUserIdForLog, logHeyhaamProxy } from "./proxy-log";

describe("hashUserIdForLog", () => {
  it("returns a short stable hash", () => {
    const a = hashUserIdForLog("user-123");
    const b = hashUserIdForLog("user-123");
    expect(a).toBe(b);
    expect(a).toHaveLength(12);
    expect(a).not.toContain("user-123");
  });

  it("returns null for empty ids", () => {
    expect(hashUserIdForLog(null)).toBeNull();
    expect(hashUserIdForLog("")).toBeNull();
  });
});

describe("logHeyhaamProxy", () => {
  it("writes one JSON line without secrets", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    logHeyhaamProxy({
      path: "users/me",
      status: 200,
      durationMs: 42,
      userHash: "abcdef123456",
      outcome: "ok",
    });
    expect(spy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(spy.mock.calls[0]?.[0]));
    expect(payload.event).toBe("heyhaam_proxy");
    expect(payload.path).toBe("users/me");
    expect(payload.status).toBe(200);
    expect(payload.durationMs).toBe(42);
    expect(payload.userHash).toBe("abcdef123456");
    expect(JSON.stringify(payload)).not.toMatch(/bearer|eyJ/i);
    spy.mockRestore();
  });
});
