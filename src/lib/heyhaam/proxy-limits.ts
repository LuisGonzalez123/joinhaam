/** Upstream wait budget for the BFF hop (shorter than mobile’s 30s). */
export const HEYHAAM_PROXY_TIMEOUT_MS = 12_000;

/** Reject responses larger than this (bytes). */
export const HEYHAAM_PROXY_MAX_BODY_BYTES = Math.floor(1.5 * 1024 * 1024); // 1.5 MiB

export type LimitedBodyResult =
  | { ok: true; text: string }
  | { ok: false; reason: "too_large" };

/**
 * Read a fetch Response body with a hard byte cap.
 * Cancels the stream if Content-Length or cumulative size exceeds the limit.
 */
export async function readResponseBodyLimited(
  response: Response,
  maxBytes: number = HEYHAAM_PROXY_MAX_BODY_BYTES,
): Promise<LimitedBodyResult> {
  const contentLength = response.headers.get("content-length");
  if (contentLength) {
    const length = Number(contentLength);
    if (Number.isFinite(length) && length > maxBytes) {
      await response.body?.cancel().catch(() => undefined);
      return { ok: false, reason: "too_large" };
    }
  }

  if (!response.body) {
    return { ok: true, text: await response.text() };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, reason: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => undefined);
    throw new Error("body_read_failed");
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder("utf-8").decode(merged) };
}

export function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String(error.name) : "";
  return name === "AbortError" || name === "TimeoutError";
}
