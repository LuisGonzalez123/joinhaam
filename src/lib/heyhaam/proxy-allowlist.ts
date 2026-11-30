/**
 * BFF path rules for `/api/heyhaam/...`.
 * Exact keys = profile; patterns = bill comments / comment actions.
 */

export type ProxyAuthMode = "required" | "optional";

export type ProxyMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ResolvedProxyPath = {
  /** Upstream relative path without leading slash, with trailing slash. */
  upstreamPath: string;
  /** Log / rate-limit key (normalized). */
  key: string;
  auth: ProxyAuthMode;
  methods: readonly ProxyMethod[];
};

const PROFILE_GET = ["users/me", "users/me/comments", "users/me/positions"] as const;

/** Query keys safe to forward. */
const ALLOWED_SEARCH_PARAMS = new Set([
  "page_size",
  "cursor",
  "type",
  "timezone",
  "sort",
  "filter",
  "q",
]);

const BILL_ID = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
const BIOGUIDE_ID = /^[a-z][a-z0-9]{0,31}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const COMMENT_ID = /^\d+$/;
/** Justice slug, document number, grant id, etc. */
const SLUG_ID = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
const SCOTUS_TERM = /^\d{4}$/;
const SCOTUS_DOCKET = /^[a-z0-9][a-z0-9._-]{0,31}$/i;

function resolveTargetCommentsPath(
  parts: string[],
  lower: string[],
  prefixLen: number,
  keyPrefix: string,
): ResolvedProxyPath | null {
  // …/comments
  if (lower.length === prefixLen + 1 && lower[prefixLen] === "comments") {
    return {
      upstreamPath: `${parts.slice(0, prefixLen).join("/")}/comments/`,
      key: `${keyPrefix}/comments`,
      auth: "optional",
      methods: ["GET", "POST"],
    };
  }
  // …/comments/calendar|top-today
  if (
    lower.length === prefixLen + 2 &&
    lower[prefixLen] === "comments" &&
    (lower[prefixLen + 1] === "calendar" ||
      lower[prefixLen + 1] === "top-today")
  ) {
    return {
      upstreamPath: `${parts.slice(0, prefixLen).join("/")}/comments/${lower[prefixLen + 1]}/`,
      key: `${keyPrefix}/comments/${lower[prefixLen + 1]}`,
      auth: "optional",
      methods: ["GET"],
    };
  }
  // …/comments/day/{YYYY-MM-DD}
  if (
    lower.length === prefixLen + 3 &&
    lower[prefixLen] === "comments" &&
    lower[prefixLen + 1] === "day" &&
    DAY.test(parts[prefixLen + 2] ?? "")
  ) {
    return {
      upstreamPath: `${parts.slice(0, prefixLen).join("/")}/comments/day/${parts[prefixLen + 2]}/`,
      key: `${keyPrefix}/comments/day/*`,
      auth: "optional",
      methods: ["GET"],
    };
  }
  return null;
}

function normalizeParts(pathParts: string[]): string[] | null {
  const parts: string[] = [];
  for (const raw of pathParts) {
    if (!raw) continue;
    let decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      return null;
    }
    if (
      !decoded ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      decoded.includes("%")
    ) {
      return null;
    }
    parts.push(decoded);
  }
  return parts.length ? parts : null;
}

/**
 * Resolve catch-all segments to an allowlisted upstream path, or null.
 * Preserves bill-id casing for HeyHaam.
 */
export function resolveAllowedProxyPath(
  pathParts: string[],
): ResolvedProxyPath | null {
  const parts = normalizeParts(pathParts);
  if (!parts) return null;

  const lower = parts.map((p) => p.toLowerCase());
  const joinedLower = lower.join("/");

  if ((PROFILE_GET as readonly string[]).includes(joinedLower)) {
    return {
      upstreamPath: `${joinedLower}/`,
      key: joinedLower,
      auth: "required",
      methods: ["GET"],
    };
  }

  // bills/{id}/cosponsors/
  if (lower.length === 3 && lower[0] === "bills" && lower[2] === "cosponsors") {
    if (!BILL_ID.test(parts[1])) return null;
    return {
      upstreamPath: `bills/${parts[1]}/cosponsors/`,
      key: "bills/*/cosponsors",
      auth: "optional",
      methods: ["GET"],
    };
  }

  // bills/{id}/comments/
  if (lower.length === 3 && lower[0] === "bills" && lower[2] === "comments") {
    if (!BILL_ID.test(parts[1])) return null;
    const path = `bills/${parts[1]}/comments/`;
    return {
      upstreamPath: path,
      key: `bills/*/comments`,
      auth: "optional",
      methods: ["GET", "POST"],
    };
  }

  // bills/{id}/comments/calendar/
  if (
    lower.length === 4 &&
    lower[0] === "bills" &&
    lower[2] === "comments" &&
    lower[3] === "calendar"
  ) {
    if (!BILL_ID.test(parts[1])) return null;
    return {
      upstreamPath: `bills/${parts[1]}/comments/calendar/`,
      key: `bills/*/comments/calendar`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // bills/{id}/comments/top-today/
  if (
    lower.length === 4 &&
    lower[0] === "bills" &&
    lower[2] === "comments" &&
    lower[3] === "top-today"
  ) {
    if (!BILL_ID.test(parts[1])) return null;
    return {
      upstreamPath: `bills/${parts[1]}/comments/top-today/`,
      key: `bills/*/comments/top-today`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // bills/{id}/comments/day/{YYYY-MM-DD}/
  if (
    lower.length === 5 &&
    lower[0] === "bills" &&
    lower[2] === "comments" &&
    lower[3] === "day"
  ) {
    if (!BILL_ID.test(parts[1]) || !DAY.test(parts[4])) return null;
    return {
      upstreamPath: `bills/${parts[1]}/comments/day/${parts[4]}/`,
      key: `bills/*/comments/day/*`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // comments/{id}/ — author edit / soft-delete
  if (lower.length === 2 && lower[0] === "comments") {
    if (!COMMENT_ID.test(parts[1])) return null;
    return {
      upstreamPath: `comments/${parts[1]}/`,
      key: "comments/*",
      auth: "required",
      methods: ["PATCH", "DELETE"],
    };
  }

  // comments/{id}/replies/
  if (
    lower.length === 3 &&
    lower[0] === "comments" &&
    lower[2] === "replies"
  ) {
    if (!COMMENT_ID.test(parts[1])) return null;
    return {
      upstreamPath: `comments/${parts[1]}/replies/`,
      key: `comments/*/replies`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // comments/{id}/like/
  if (lower.length === 3 && lower[0] === "comments" && lower[2] === "like") {
    if (!COMMENT_ID.test(parts[1])) return null;
    return {
      upstreamPath: `comments/${parts[1]}/like/`,
      key: `comments/*/like`,
      auth: "required",
      methods: ["POST", "DELETE"],
    };
  }

  // comments/{id}/report/
  if (
    lower.length === 3 &&
    lower[0] === "comments" &&
    lower[2] === "report"
  ) {
    if (!COMMENT_ID.test(parts[1])) return null;
    return {
      upstreamPath: `comments/${parts[1]}/report/`,
      key: "comments/*/report",
      auth: "required",
      methods: ["POST"],
    };
  }

  // bills/{id}/position/
  if (lower.length === 3 && lower[0] === "bills" && lower[2] === "position") {
    if (!BILL_ID.test(parts[1])) return null;
    return {
      upstreamPath: `bills/${parts[1]}/position/`,
      key: `bills/*/position`,
      auth: "required",
      methods: ["PUT", "DELETE"],
    };
  }

  // screens/bill-detail/{id}/ — your_reps_votes for logged-in viewers
  if (
    lower.length === 3 &&
    lower[0] === "screens" &&
    lower[1] === "bill-detail"
  ) {
    if (!BILL_ID.test(parts[2])) return null;
    return {
      upstreamPath: `screens/bill-detail/${parts[2]}/`,
      key: `screens/bill-detail/*`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // members/{bioguide}/comments/
  if (
    lower.length === 3 &&
    lower[0] === "members" &&
    lower[2] === "comments"
  ) {
    if (!BIOGUIDE_ID.test(parts[1])) return null;
    return {
      upstreamPath: `members/${parts[1]}/comments/`,
      key: "members/*/comments",
      auth: "optional",
      methods: ["GET", "POST"],
    };
  }

  // members/{bioguide}/comments/calendar|top-today/
  if (
    lower.length === 4 &&
    lower[0] === "members" &&
    lower[2] === "comments" &&
    (lower[3] === "calendar" || lower[3] === "top-today")
  ) {
    if (!BIOGUIDE_ID.test(parts[1])) return null;
    return {
      upstreamPath: `members/${parts[1]}/comments/${lower[3]}/`,
      key: `members/*/comments/${lower[3]}`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // members/{bioguide}/comments/day/{YYYY-MM-DD}/
  if (
    lower.length === 5 &&
    lower[0] === "members" &&
    lower[2] === "comments" &&
    lower[3] === "day" &&
    DAY.test(parts[4])
  ) {
    if (!BIOGUIDE_ID.test(parts[1])) return null;
    return {
      upstreamPath: `members/${parts[1]}/comments/day/${parts[4]}/`,
      key: "members/*/comments/day/*",
      auth: "optional",
      methods: ["GET"],
    };
  }

  // budget|debt/comments/
  if (
    lower.length === 2 &&
    (lower[0] === "budget" || lower[0] === "debt") &&
    lower[1] === "comments"
  ) {
    return {
      upstreamPath: `${lower[0]}/comments/`,
      key: `${lower[0]}/comments`,
      auth: "optional",
      methods: ["GET", "POST"],
    };
  }

  // budget|debt/comments/calendar|top-today/
  if (
    lower.length === 3 &&
    (lower[0] === "budget" || lower[0] === "debt") &&
    lower[1] === "comments" &&
    (lower[2] === "calendar" || lower[2] === "top-today")
  ) {
    return {
      upstreamPath: `${lower[0]}/comments/${lower[2]}/`,
      key: `${lower[0]}/comments/${lower[2]}`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // budget|debt/comments/day/{YYYY-MM-DD}/
  if (
    lower.length === 4 &&
    (lower[0] === "budget" || lower[0] === "debt") &&
    lower[1] === "comments" &&
    lower[2] === "day" &&
    DAY.test(parts[3])
  ) {
    return {
      upstreamPath: `${lower[0]}/comments/day/${parts[3]}/`,
      key: `${lower[0]}/comments/day/*`,
      auth: "optional",
      methods: ["GET"],
    };
  }

  // supreme-court/justices/{id}/comments/…
  if (
    lower[0] === "supreme-court" &&
    lower[1] === "justices" &&
    SLUG_ID.test(parts[2] ?? "")
  ) {
    const resolved = resolveTargetCommentsPath(
      parts,
      lower,
      3,
      "supreme-court/justices/*",
    );
    if (resolved) return resolved;
  }

  // supreme-court/cases/{term}/{docket}/comments/… (case_id has a slash)
  if (
    lower[0] === "supreme-court" &&
    lower[1] === "cases" &&
    SCOTUS_TERM.test(parts[2] ?? "") &&
    SCOTUS_DOCKET.test(parts[3] ?? "")
  ) {
    const resolved = resolveTargetCommentsPath(
      parts,
      lower,
      4,
      "supreme-court/cases/*",
    );
    if (resolved) return resolved;
  }

  // supreme-court/cases/{caseId}/comments/… (encoded single segment)
  if (
    lower[0] === "supreme-court" &&
    lower[1] === "cases" &&
    SLUG_ID.test(parts[2] ?? "")
  ) {
    const resolved = resolveTargetCommentsPath(
      parts,
      lower,
      3,
      "supreme-court/cases/*",
    );
    if (resolved) return resolved;
  }

  // presidential-actions/{document_number}/comments/…
  if (
    lower[0] === "presidential-actions" &&
    SLUG_ID.test(parts[1] ?? "")
  ) {
    const resolved = resolveTargetCommentsPath(
      parts,
      lower,
      2,
      "presidential-actions/*",
    );
    if (resolved) return resolved;
  }

  // clemency/{grant_id}/comments/…
  if (lower[0] === "clemency" && SLUG_ID.test(parts[1] ?? "")) {
    const resolved = resolveTargetCommentsPath(
      parts,
      lower,
      2,
      "clemency/*",
    );
    if (resolved) return resolved;
  }

  // search/ — universal FTS (anonymous OK)
  if (lower.length === 1 && lower[0] === "search") {
    return {
      upstreamPath: "search/",
      key: "search",
      auth: "optional",
      methods: ["GET"],
    };
  }

  // fyp/
  if (lower.length === 1 && lower[0] === "fyp") {
    return {
      upstreamPath: "fyp/",
      key: "fyp",
      auth: "optional",
      methods: ["GET"],
    };
  }

  // fyp/calendar/
  if (lower.length === 2 && lower[0] === "fyp" && lower[1] === "calendar") {
    return {
      upstreamPath: "fyp/calendar/",
      key: "fyp/calendar",
      auth: "optional",
      methods: ["GET"],
    };
  }

  // fyp/day/{YYYY-MM-DD}/
  if (
    lower.length === 3 &&
    lower[0] === "fyp" &&
    lower[1] === "day" &&
    DAY.test(parts[2])
  ) {
    return {
      upstreamPath: `fyp/day/${parts[2]}/`,
      key: "fyp/day/*",
      auth: "optional",
      methods: ["GET"],
    };
  }

  return null;
}

export function applyAllowedSearchParams(
  upstream: URL,
  incoming: URLSearchParams,
): void {
  for (const [key, value] of incoming.entries()) {
    if (!ALLOWED_SEARCH_PARAMS.has(key)) continue;
    if (value === "") continue;
    upstream.searchParams.append(key, value);
  }
}

/** @deprecated use resolveAllowedProxyPath — kept for older tests */
export function upstreamRelativePath(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}
