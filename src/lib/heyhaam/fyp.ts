import {
  mapCalendar,
  mapComment,
  type CalendarDayView,
  type CommentView,
} from "./comments";
import type {
  ApiCommentCalendar,
  ApiCommentsPage,
  ApiHaamComment,
  CommentSort,
} from "./comment-types";
import { getFypCalendar, getFypDay, getFypFeed } from "./client";
import {
  timezoneHeaders,
  viewerTimezone,
} from "./viewer-timezone";

export type FypUiSort = CommentSort | "guest";

export type FypSourceView = {
  type: string;
  id: string;
  label: string;
  href: string | null;
};

export type FypLatestReplyView = {
  id: number | null;
  body: string;
  createdAt: string | null;
  authorLabel: string;
  authorEmoji: string;
  authorColor: string;
  authorPosition: string | null;
};

export type FypCommentView = CommentView & {
  resurfaced: boolean;
  latestReply: FypLatestReplyView | null;
  source: FypSourceView | null;
  authorId: string | null;
};

export type FypFeedPage = {
  comments: FypCommentView[];
  nextCursor: string | null;
  hasMore: boolean;
  timezone: string | null;
  dayEndsAt: string | null;
};

const BILL_CITE =
  /^(?:(\d{2,3})-)?(hjres|sjres|hconres|sconres|hres|sres|hr|s)-?(\d+)(?:-\d{2,3})?$/i;

function formatBillCite(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const compact = value.replace(/[\s.]+/g, "");
  const match = BILL_CITE.exec(compact);
  if (!match) return null;
  return `${match[2]} ${match[3]}`;
}

function sourceDisplayLabel(raw: ApiHaamComment["source"]): string | null {
  for (const candidate of [raw?.title, raw?.label]) {
    const value = candidate?.trim();
    if (!value) continue;
    if (!formatBillCite(value)) return value;
  }
  for (const candidate of [raw?.label, raw?.id]) {
    const formatted = formatBillCite(candidate);
    if (formatted) return formatted;
    const value = candidate?.trim();
    if (value) return value;
  }
  const type = (raw?.type ?? "").trim().toLowerCase();
  if (type === "budget") return "federal budget";
  if (type === "debt" || type === "deficit") return "national debt";
  if (type) return type.replace(/_/g, " ");
  return null;
}

function pathId(id: string): string {
  return id
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function sourceHref(type: string, id: string): string | null {
  switch (type) {
    case "bill":
      return id ? `/bills/${pathId(id)}` : null;
    case "member":
      return id ? `/members/${pathId(id)}` : null;
    case "budget":
      return "/budget";
    case "debt":
    case "deficit":
      return "/debt";
    case "justice":
      return id ? `/supreme-court/justices/${pathId(id)}` : null;
    case "scotus_case":
      return id ? `/supreme-court/cases/${pathId(id)}` : null;
    case "presidential_action":
      return id ? `/presidential-actions/${pathId(id)}` : null;
    case "clemency":
      return id ? `/clemency/${pathId(id)}` : null;
    default:
      return null;
  }
}

function threadHref(
  source: FypSourceView | null,
  day: string,
): string | null {
  if (!source) return null;
  const q = `?day=${encodeURIComponent(day)}`;
  if (source.type === "bill" && source.id) {
    return `/bills/${pathId(source.id)}/comments${q}`;
  }
  if (source.type === "member" && source.id) {
    return `/members/${pathId(source.id)}/comments${q}`;
  }
  if (source.type === "budget") {
    return `/budget/comments${q}`;
  }
  if (source.type === "debt" || source.type === "deficit") {
    return `/debt/comments${q}`;
  }
  if (source.type === "justice" && source.id) {
    return `/supreme-court/justices/${pathId(source.id)}/comments${q}`;
  }
  if (source.type === "scotus_case" && source.id) {
    return `/supreme-court/cases/${pathId(source.id)}/comments${q}`;
  }
  if (source.type === "presidential_action" && source.id) {
    return `/presidential-actions/${pathId(source.id)}/comments${q}`;
  }
  if (source.type === "clemency" && source.id) {
    return `/clemency/${pathId(source.id)}/comments${q}`;
  }
  return source.href;
}

function positionSegment(raw: string | null | undefined): string | null {
  const value = raw?.trim().toLowerCase();
  if (!value) return null;
  if (value === "yea" || value === "yes" || value === "aye") return "voted YES";
  if (value === "nay" || value === "no") return "voted NO";
  if (value === "no_vote" || value === "not_voting" || value === "novote") {
    return "NO VOTE";
  }
  return null;
}

function mapLatestReply(
  raw: ApiHaamComment["latest_reply"],
): FypLatestReplyView | null {
  if (!raw) return null;
  const stub = mapComment({
    id: raw.id ?? 0,
    body: raw.body,
    created_at: raw.created_at,
    author: raw.author,
  });
  return {
    id: raw.id ?? null,
    body: stub.body,
    createdAt: stub.createdAt,
    authorLabel: stub.authorLabel,
    authorEmoji: stub.authorEmoji,
    authorColor: stub.authorColor,
    authorPosition: stub.authorPosition,
  };
}

export function mapFypComment(raw: ApiHaamComment): FypCommentView {
  const base = mapComment(raw);
  const type = (raw.source?.type ?? "").trim().toLowerCase();
  const id = (raw.source?.id ?? "").trim();
  const label = sourceDisplayLabel(raw.source);
  const latestReply = mapLatestReply(raw.latest_reply);

  return {
    ...base,
    resurfaced: Boolean(raw.resurfaced) && latestReply != null,
    latestReply,
    authorId: raw.author?.id != null ? String(raw.author.id) : null,
    source:
      type || label
        ? {
            type: type || "discussion",
            id,
            label: label || type.replace(/_/g, " ") || "discussion",
            href: sourceHref(type, id),
          }
        : null,
  };
}

function clientTimezone() {
  return viewerTimezone();
}

function mapPage(page: ApiCommentsPage, guestOnly = false): FypFeedPage {
  let comments = (page.results ?? []).map(mapFypComment);
  if (guestOnly) {
    comments = comments.filter((row) => row.authorId == null);
  }
  return {
    comments,
    nextCursor: page.pagination?.next_cursor ?? null,
    hasMore: Boolean(page.pagination?.has_more),
    timezone: page.timezone ?? null,
    dayEndsAt: page.day_ends_at ?? null,
  };
}

/** Server-side initial FYP page. */
export async function loadFypFeed(options?: {
  sort?: FypUiSort;
  cursor?: string | null;
  day?: string | null;
  pageSize?: number;
  timezone?: string;
  accessToken?: string | null;
}): Promise<FypFeedPage> {
  const uiSort = options?.sort ?? "new";
  const apiSort: CommentSort = uiSort === "guest" ? "new" : uiSort;
  const timezone = options?.timezone ?? "America/New_York";
  const pageSize = options?.pageSize ?? 20;

  const page = options?.day
    ? await getFypDay({
        day: options.day,
        sort: apiSort,
        cursor: options.cursor,
        pageSize,
        timezone,
        accessToken: options.accessToken,
      })
    : await getFypFeed({
        sort: apiSort,
        cursor: options?.cursor,
        pageSize,
        timezone,
        accessToken: options?.accessToken,
      });

  return mapPage(page, uiSort === "guest");
}

export async function loadFypCalendarDays(
  timezone = "America/New_York",
  accessToken?: string | null,
): Promise<CalendarDayView[]> {
  const payload = await getFypCalendar({ timezone, accessToken });
  return mapCalendar(payload);
}

async function proxyFetch<T>(
  path: string,
  init?: {
    method?: "GET" | "POST" | "DELETE";
    searchParams?: Record<string, string | number | undefined>;
  },
): Promise<T> {
  const clean = path.replace(/^\/+/, "").replace(/\/?$/, "/");
  const url = new URL(`/api/heyhaam/${clean}`, window.location.origin);
  if (init?.searchParams) {
    for (const [key, value] of Object.entries(init.searchParams)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  const response = await fetch(url, {
    method: init?.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...timezoneHeaders(),
    },
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    const err = new Error(`fyp ${path} failed: ${response.status}`);
    (err as Error & { status: number }).status = response.status;
    throw err;
  }
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

/** Browser fetch via BFF (auth cookie for likes / viewer). */
export async function fetchFypFeedClient(options: {
  sort?: FypUiSort;
  cursor?: string | null;
  day?: string | null;
  pageSize?: number;
}): Promise<FypFeedPage> {
  const uiSort = options.sort ?? "new";
  const apiSort: CommentSort = uiSort === "guest" ? "new" : uiSort;
  const timezone = clientTimezone();
  const path = options.day ? `fyp/day/${options.day}/` : "fyp/";
  const page = await proxyFetch<ApiCommentsPage>(path, {
    searchParams: {
      sort: apiSort,
      cursor: options.cursor ?? undefined,
      page_size: options.pageSize ?? 20,
      timezone,
    },
  });
  return mapPage(page, uiSort === "guest");
}

export async function fetchFypCalendarClient(): Promise<CalendarDayView[]> {
  const payload = await proxyFetch<ApiCommentCalendar>("fyp/calendar/", {
    searchParams: { timezone: clientTimezone() },
  });
  return mapCalendar(payload);
}

export function hoursLeftLabel(
  dayEndsAt: string | null | undefined,
): string | null {
  const now = new Date();
  let end: Date;
  if (dayEndsAt) {
    const parsed = Date.parse(dayEndsAt);
    if (Number.isNaN(parsed)) return null;
    end = new Date(parsed);
  } else {
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  }
  const ms = end.getTime() - now.getTime();
  if (ms <= 0) return null;
  const hours = Math.floor(ms / (1000 * 60 * 60));
  if (hours >= 1) return `${hours}h left`;
  const minutes = Math.max(1, Math.floor(ms / (1000 * 60)));
  return `${minutes}m left`;
}

export function relativeTimeLabel(iso: string | null): string | null {
  if (!iso) return null;
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const sec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function formatDayHeadline(day: string): string {
  const parts = day.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !n)) return day;
  const [y, m, d] = parts;
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];
  return `${months[m - 1]} ${d} ${y}`;
}

export function authorMetaLine(
  comment: Pick<
    CommentView,
    "authorLabel" | "authorPosition" | "createdAt" | "isTombstone"
  >,
  options?: { includeCommented?: boolean },
): string {
  if (comment.isTombstone) return comment.authorLabel;
  const parts = [comment.authorLabel];
  if (options?.includeCommented !== false) parts.push("commented");
  const position = positionSegment(comment.authorPosition);
  if (position) parts.push(position);
  const relative = relativeTimeLabel(comment.createdAt);
  if (relative) parts.push(relative);
  return parts.join(" · ");
}

export function fypThreadHref(
  comment: FypCommentView,
  day: string,
): string | null {
  return threadHref(comment.source, day);
}
