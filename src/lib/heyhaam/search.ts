/**
 * Universal search — HeyHaam `GET /api/v1/search/` via BFF.
 * One ranked stream over `search_index`; no client multi-source merge.
 */

export type SearchEntityType =
  | "bill"
  | "member"
  | "scotus_case"
  | "justice"
  | "presidential_action"
  | "clemency"
  | "election"
  | "committee"
  | "comment"
  | "unknown";

export type SearchHit = {
  entityType: SearchEntityType;
  entityTypeRaw: string;
  entityId: string;
  title: string;
  subtitle: string | null;
  rank: number;
  href: string | null;
  dedupeKey: string;
};

export type SearchPage = {
  results: SearchHit[];
  nextCursor: string | null;
  hasMore: boolean;
  count: number | null;
};

export class SearchRequestError extends Error {
  readonly status: number;
  readonly kind: "validation" | "network" | "other";

  constructor(
    message: string,
    status: number,
    kind: "validation" | "network" | "other" = "other",
  ) {
    super(message);
    this.name = "SearchRequestError";
    this.status = status;
    this.kind = kind;
  }
}

const TYPE_LABELS: Record<SearchEntityType, string> = {
  bill: "bill",
  member: "member",
  scotus_case: "scotus case",
  justice: "justice",
  presidential_action: "presidential action",
  clemency: "clemency",
  election: "election",
  committee: "committee",
  comment: "comment",
  unknown: "result",
};

export function searchEntityLabel(type: SearchEntityType): string {
  return TYPE_LABELS[type];
}

function parseEntityType(raw: unknown): SearchEntityType {
  const value = String(raw ?? "")
    .trim()
    .toLowerCase();
  switch (value) {
    case "bill":
    case "member":
    case "scotus_case":
    case "justice":
    case "presidential_action":
    case "clemency":
    case "election":
    case "committee":
    case "comment":
      return value;
    default:
      return "unknown";
  }
}

function pathId(id: string): string {
  return id
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * App-router href for a hit. Returns null when the site has no detail screen.
 */
export function searchHitHref(hit: SearchHit): string | null {
  const id = hit.entityId.trim();
  if (!id) return null;

  switch (hit.entityType) {
    case "bill":
      return `/bills/${pathId(id)}`;
    case "member":
      return `/members/${pathId(id)}`;
    case "scotus_case":
      return `/supreme-court/cases/${pathId(id)}`;
    case "justice":
      return `/supreme-court/justices/${pathId(id)}`;
    case "presidential_action":
      return `/presidential-actions/${pathId(id)}`;
    case "clemency":
      return `/clemency/${pathId(id)}`;
    case "election":
    case "committee":
    case "comment":
    case "unknown":
      return null;
  }
}

function mapHit(raw: Record<string, unknown>): SearchHit | null {
  const entityId = String(raw.entity_id ?? "").trim();
  const title = String(raw.title ?? "").trim();
  if (!entityId || !title) return null;

  const entityTypeRaw = String(raw.entity_type ?? "").trim();
  const entityType = parseEntityType(entityTypeRaw);
  const subtitleRaw = raw.subtitle;
  const subtitle =
    subtitleRaw == null || String(subtitleRaw).trim() === ""
      ? null
      : String(subtitleRaw).trim();
  const hrefRaw = raw.href;
  const href =
    hrefRaw == null || String(hrefRaw).trim() === ""
      ? null
      : String(hrefRaw).trim();
  const rank = typeof raw.rank === "number" ? raw.rank : Number(raw.rank) || 0;

  return {
    entityType,
    entityTypeRaw: entityTypeRaw || entityType,
    entityId,
    title,
    subtitle,
    rank,
    href,
    dedupeKey: `${entityType}:${entityId}`,
  };
}

function detailFromBody(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  for (const key of ["detail", "message", "error"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

export async function fetchSearchPage(options: {
  query: string;
  cursor?: string | null;
  pageSize?: number;
  signal?: AbortSignal;
}): Promise<SearchPage> {
  const q = options.query.trim();
  if (!q) {
    return { results: [], nextCursor: null, hasMore: false, count: 0 };
  }

  const url = new URL("/api/heyhaam/search/", window.location.origin);
  url.searchParams.set("q", q.slice(0, 200));
  url.searchParams.set("page_size", String(options.pageSize ?? 20));
  if (options.cursor) url.searchParams.set("cursor", options.cursor);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new SearchRequestError("Couldn't load search results.", 0, "network");
  }

  const text = await response.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text) as unknown;
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const detail = detailFromBody(json);
    if (response.status === 400) {
      throw new SearchRequestError(
        detail ?? "That search isn't valid. Try a word or number.",
        400,
        "validation",
      );
    }
    throw new SearchRequestError(
      detail ?? "Couldn't load search results.",
      response.status,
      "other",
    );
  }

  const root =
    json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  const rawResults = Array.isArray(root.results) ? root.results : [];
  const results: SearchHit[] = [];
  for (const row of rawResults) {
    if (!row || typeof row !== "object") continue;
    const hit = mapHit(row as Record<string, unknown>);
    if (hit) results.push(hit);
  }

  const pagination =
    root.pagination && typeof root.pagination === "object"
      ? (root.pagination as Record<string, unknown>)
      : {};
  const nextCursorRaw = pagination.next_cursor;
  const nextCursor =
    nextCursorRaw == null || String(nextCursorRaw).trim() === ""
      ? null
      : String(nextCursorRaw);
  const hasMoreFlag = Boolean(pagination.has_more);
  const count =
    typeof pagination.count === "number"
      ? pagination.count
      : Number(pagination.count) || null;

  return {
    results,
    nextCursor,
    hasMore: hasMoreFlag && Boolean(nextCursor),
    count,
  };
}
