import { describe, expect, it } from "vitest";
import {
  HEYHAAM_PROXY_MAX_BODY_BYTES,
  isAbortError,
  readResponseBodyLimited,
} from "./proxy-limits";

describe("readResponseBodyLimited", () => {
  it("returns text under the cap", async () => {
    const response = new Response('{"ok":true}', {
      headers: { "Content-Type": "application/json" },
    });
    const result = await readResponseBodyLimited(response, 1_024);
    expect(result).toEqual({ ok: true, text: '{"ok":true}' });
  });

  it("rejects when Content-Length exceeds the cap", async () => {
    const response = new Response("x".repeat(100), {
      headers: { "Content-Length": "99999" },
    });
    const result = await readResponseBodyLimited(response, 50);
    expect(result).toEqual({ ok: false, reason: "too_large" });
  });

  it("rejects when streamed body exceeds the cap", async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("a".repeat(40)));
        controller.enqueue(new TextEncoder().encode("b".repeat(40)));
        controller.close();
      },
    });
    const response = new Response(stream);
    const result = await readResponseBodyLimited(response, 50);
    expect(result).toEqual({ ok: false, reason: "too_large" });
  });

  it("uses a 1.5 MiB default cap", () => {
    expect(HEYHAAM_PROXY_MAX_BODY_BYTES).toBe(Math.floor(1.5 * 1024 * 1024));
  });
});

describe("isAbortError", () => {
  it("detects AbortError", () => {
    const error = new DOMException("Aborted", "AbortError");
    expect(isAbortError(error)).toBe(true);
    expect(isAbortError(new Error("nope"))).toBe(false);
  });
});
