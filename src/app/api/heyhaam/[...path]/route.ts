import { NextRequest, NextResponse } from "next/server";
import { HEYHAAM_API_BASE, HEYHAAM_CLIENT_VERSION } from "@/lib/heyhaam/config";
import {
  applyAllowedSearchParams,
  resolveAllowedProxyPath,
  type ProxyMethod,
} from "@/lib/heyhaam/proxy-allowlist";
import {
  HEYHAAM_PROXY_TIMEOUT_MS,
  isAbortError,
  readResponseBodyLimited,
} from "@/lib/heyhaam/proxy-limits";
import { hashUserIdForLog, logHeyhaamProxy } from "@/lib/heyhaam/proxy-log";
import {
  checkSlidingWindowRateLimit,
  clientIpFromRequest,
} from "@/lib/heyhaam/proxy-rate-limit";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

type SessionAuth = {
  accessToken: string;
  userId: string | null;
};

type ProxyLogCtx = {
  startedAt: number;
  path: string | null;
  userHash: string | null;
};

function jsonError(
  status: number,
  detail: string,
  extraHeaders?: Record<string, string>,
) {
  return NextResponse.json(
    { detail },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...extraHeaders,
      },
    },
  );
}

function finish(
  log: ProxyLogCtx,
  response: NextResponse,
  extra?: {
    rateLimited?: boolean;
    upstreamStatus?: number | null;
    outcome?: Parameters<typeof logHeyhaamProxy>[0]["outcome"];
  },
) {
  logHeyhaamProxy({
    path: log.path,
    status: response.status,
    durationMs: Date.now() - log.startedAt,
    userHash: log.userHash,
    rateLimited: extra?.rateLimited,
    upstreamStatus: extra?.upstreamStatus,
    outcome: extra?.outcome,
  });
  return response;
}

async function resolveSessionAuth(): Promise<SessionAuth | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) return null;
  return {
    accessToken,
    userId: data.session?.user?.id ?? null,
  };
}

function sanitizeUpstreamBody(status: number, body: string): string {
  if (status >= 200 && status < 500 && status !== 401) {
    return body;
  }
  if (status === 401) {
    return JSON.stringify({ detail: "authentication required" });
  }
  return JSON.stringify({ detail: "upstream error" });
}

async function proxyHeyHaam(
  request: NextRequest,
  pathParts: string[],
  method: ProxyMethod,
): Promise<NextResponse> {
  const log: ProxyLogCtx = {
    startedAt: Date.now(),
    path: null,
    userHash: null,
  };

  const allowed = resolveAllowedProxyPath(pathParts);
  if (!allowed) {
    log.path = pathParts.filter(Boolean).join("/") || null;
    return finish(log, jsonError(404, "not found"), { outcome: "not_found" });
  }
  log.path = allowed.key;

  if (!allowed.methods.includes(method)) {
    return finish(log, jsonError(405, "method not allowed"), {
      outcome: "not_found",
    });
  }

  const session = await resolveSessionAuth();
  if (allowed.auth === "required" && !session) {
    return finish(log, jsonError(401, "authentication required"), {
      outcome: "unauthorized",
    });
  }
  log.userHash = hashUserIdForLog(session?.userId);

  const ip = clientIpFromRequest(request.headers);
  const rateKey = session?.userId ? `user:${session.userId}` : `ip:${ip}`;
  const rate = checkSlidingWindowRateLimit(rateKey);
  if (!rate.allowed) {
    return finish(
      log,
      jsonError(429, "rate limit exceeded", {
        "Retry-After": String(rate.retryAfterSeconds),
      }),
      { rateLimited: true, outcome: "rate_limited" },
    );
  }

  const upstream = new URL(
    allowed.upstreamPath,
    `${HEYHAAM_API_BASE.replace(/\/?$/, "/")}`,
  );
  applyAllowedSearchParams(upstream, request.nextUrl.searchParams);

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Client-Version": HEYHAAM_CLIENT_VERSION,
  };
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }
  const viewerTimezone = request.headers.get("x-timezone")?.trim();
  if (viewerTimezone) {
    headers["X-Timezone"] = viewerTimezone;
  }

  let body: string | undefined;
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    headers["Content-Type"] = "application/json";
    body = await request.text();
    if (!body) body = "{}";
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEYHAAM_PROXY_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(upstream, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    if (isAbortError(error)) {
      return finish(log, jsonError(504, "upstream unavailable"), {
        outcome: "timeout",
      });
    }
    return finish(log, jsonError(502, "proxy error"), {
      outcome: "proxy_error",
    });
  } finally {
    clearTimeout(timer);
  }

  let bodyResult;
  try {
    bodyResult = await readResponseBodyLimited(response);
  } catch {
    return finish(log, jsonError(502, "proxy error"), {
      upstreamStatus: response.status,
      outcome: "proxy_error",
    });
  }

  if (!bodyResult.ok) {
    return finish(log, jsonError(502, "upstream response too large"), {
      upstreamStatus: response.status,
      outcome: "too_large",
    });
  }

  const contentType =
    response.headers.get("content-type") ?? "application/json";

  return finish(
    log,
    new NextResponse(sanitizeUpstreamBody(response.status, bodyResult.text), {
      status: response.status,
      headers: {
        "Content-Type": contentType.includes("json")
          ? "application/json"
          : contentType,
        "Cache-Control": "no-store",
      },
    }),
    {
      upstreamStatus: response.status,
      outcome: response.ok ? "ok" : "proxy_error",
    },
  );
}

async function handle(
  request: NextRequest,
  context: RouteContext,
  method: ProxyMethod,
) {
  const { path } = await context.params;
  if (!path?.length) {
    const log: ProxyLogCtx = {
      startedAt: Date.now(),
      path: null,
      userHash: null,
    };
    return finish(log, jsonError(404, "not found"), { outcome: "not_found" });
  }

  try {
    return await proxyHeyHaam(request, path, method);
  } catch {
    const log: ProxyLogCtx = {
      startedAt: Date.now(),
      path: path.filter(Boolean).join("/") || null,
      userHash: null,
    };
    return finish(log, jsonError(502, "proxy error"), {
      outcome: "proxy_error",
    });
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handle(request, context, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handle(request, context, "POST");
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handle(request, context, "PUT");
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handle(request, context, "PATCH");
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return handle(request, context, "DELETE");
}
