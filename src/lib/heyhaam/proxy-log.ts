import { createHash } from "node:crypto";

export type HeyhaamProxyLogFields = {
  path: string | null;
  status: number;
  durationMs: number;
  /** Short hash of Supabase user id — never the JWT. */
  userHash: string | null;
  rateLimited?: boolean;
  upstreamStatus?: number | null;
  outcome?:
    | "ok"
    | "not_found"
    | "unauthorized"
    | "rate_limited"
    | "timeout"
    | "too_large"
    | "proxy_error";
};

/** Stable short id for logs (not reversible enough to be useful as a secret). */
export function hashUserIdForLog(userId: string | null | undefined): string | null {
  if (!userId) return null;
  return createHash("sha256").update(userId).digest("hex").slice(0, 12);
}

/** One JSON line to stdout — scrapable later; no tokens/cookies/bodies. */
export function logHeyhaamProxy(fields: HeyhaamProxyLogFields): void {
  const line = {
    event: "heyhaam_proxy",
    ts: new Date().toISOString(),
    path: fields.path,
    status: fields.status,
    durationMs: fields.durationMs,
    userHash: fields.userHash,
    rateLimited: fields.rateLimited ?? false,
    upstreamStatus: fields.upstreamStatus ?? null,
    outcome: fields.outcome ?? null,
  };
  console.info(JSON.stringify(line));
}
