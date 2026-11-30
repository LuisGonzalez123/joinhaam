import type {
  ApiCommentCalendar,
  ApiCommentCalendarDay,
  ApiCommentsPage,
  ApiCommentLikeResult,
  ApiHaamComment,
  ApiTopToday,
  CommentSort,
} from "./comment-types";
import {
  commentsCalendarPath,
  commentsDayPath,
  commentsListPath,
  commentsTopTodayPath,
  type CommentTarget,
} from "./comment-targets";
import { avatarColorForUserId, avatarEmojiForEmail } from "./profile";
import {
  timezoneHeaders,
  timezoneSearchParam,
  todayKey as viewerTodayKey,
} from "./viewer-timezone";

export { todayKey } from "./viewer-timezone";

export type CommentView = {
  id: number;
  body: string;
  createdAt: string | null;
  editedAt: string | null;
  likeCount: number;
  replyCount: number;
  isDeleted: boolean;
  isRemoved: boolean;
  isTombstone: boolean;
  authorLabel: string;
  authorEmoji: string;
  authorColor: string;
  authorPosition: string | null;
  hasLiked: boolean;
  hasReported: boolean;
  isAuthor: boolean;
  parentId: number | null;
};

export type CommentReportReason =
  | "spam"
  | "harassment"
  | "hate"
  | "misinformation"
  | "other";

export type CalendarDayView = {
  date: string;
  count: number;
  isToday: boolean;
};

export type CommentsApiError = Error & {
  status: number;
  code?: string;
};

export function mapComment(raw: ApiHaamComment): CommentView {
  const isDeleted = Boolean(raw.is_deleted);
  const isRemoved = Boolean(raw.is_removed);
  const author = raw.author;
  const handle = author?.handle?.trim();
  const display = author?.display_name?.trim();
  const email = author?.email?.trim() || null;
  let authorLabel = "citizen";
  if (handle) authorLabel = handle.startsWith("@") ? handle : `@${handle}`;
  else if (display) authorLabel = display;
  else if (email) authorLabel = email;

  const seed = author?.id != null ? String(author.id) : `c:${raw.id}`;

  return {
    id: raw.id,
    body: isDeleted || isRemoved
      ? isRemoved
        ? "comment removed"
        : "comment deleted"
      : (raw.body?.trim() || "…"),
    createdAt: raw.created_at ?? null,
    editedAt: raw.edited_at ?? null,
    likeCount: raw.like_count ?? 0,
    replyCount: raw.reply_count ?? 0,
    isDeleted,
    isRemoved,
    isTombstone: isDeleted || isRemoved,
    authorLabel,
    authorEmoji: avatarEmojiForEmail(email, `user:${seed}`),
    authorColor: avatarColorForUserId(seed),
    authorPosition: (raw.author_position ?? null)?.toLowerCase() ?? null,
    hasLiked: Boolean(raw.viewer?.has_liked),
    hasReported: Boolean(raw.viewer?.has_reported),
    isAuthor: Boolean(raw.viewer?.is_author),
    parentId: raw.parent_id ?? null,
  };
}

function calendarRows(
  payload: ApiCommentCalendar,
): Array<ApiCommentCalendarDay | string> {
  const raw =
    payload.dates ?? payload.days ?? payload.results ?? payload.calendar ?? [];
  return Array.isArray(raw) ? raw : [];
}

export function mapCalendar(payload: ApiCommentCalendar): CalendarDayView[] {
  const today = viewerTodayKey();
  return calendarRows(payload)
    .map((row): CalendarDayView | null => {
      if (typeof row === "string") {
        const date = row.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
        return { date, count: 0, isToday: date === today };
      }
      const date = (row.date ?? row.day ?? "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
      return {
        date,
        count: row.comment_count ?? row.count ?? 0,
        isToday: row.is_today === true || date === today,
      };
    })
    .filter((row): row is CalendarDayView => row != null)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function parseTopToday(
  payload: ApiTopToday | ApiHaamComment[] | ApiHaamComment | null,
): CommentView | null {
  if (!payload) return null;
  if (Array.isArray(payload)) {
    const first = payload[0];
    return first ? mapComment(first) : null;
  }
  if ("comment" in payload) {
    return payload.comment ? mapComment(payload.comment) : null;
  }
  if ("results" in payload && Array.isArray(payload.results)) {
    const first = payload.results[0];
    return first ? mapComment(first) : null;
  }
  if ("id" in payload && typeof payload.id === "number") {
    return mapComment(payload);
  }
  return null;
}

/** Highest likes among live comments; if all tombstones, first row. */
export function featuredFromList(comments: CommentView[]): CommentView | null {
  if (!comments.length) return null;
  const live = comments.filter((c) => !c.isTombstone);
  const pool = live.length ? live : comments;
  return pool.reduce((best, row) =>
    row.likeCount > best.likeCount ? row : best,
  );
}

async function proxyFetch<T>(
  path: string,
  init?: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    searchParams?: Record<string, string | number | undefined>;
    body?: unknown;
  },
): Promise<T> {
  const clean = path.replace(/^\/+/, "").replace(/\/?$/, "/");
  const url = new URL(`/api/heyhaam/${clean}`, window.location.origin);
  const params = init?.searchParams;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    method: init?.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...timezoneHeaders(),
      ...(init?.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    credentials: "same-origin",
    cache: "no-store",
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

  if (!response.ok) {
    let code: string | undefined;
    try {
      const payload = (await response.clone().json()) as {
        code?: string;
        error?: string;
        detail?: string;
      };
      code = payload.code ?? payload.error ?? payload.detail;
    } catch {
      /* ignore */
    }
    const err = new Error(
      `comments ${path} failed: ${response.status}${code ? ` (${code})` : ""}`,
    ) as CommentsApiError;
    err.status = response.status;
    if (code) err.code = String(code);
    throw err;
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

/** Preview / list for any comment target (bill, member, budget, debt). */
export async function fetchTargetCommentsList(options: {
  target: CommentTarget;
  pageSize?: number;
}): Promise<{ comments: CommentView[]; totalHint: number }> {
  const page = await proxyFetch<ApiCommentsPage>(
    commentsListPath(options.target),
    {
      searchParams: {
        ...timezoneSearchParam(),
        page_size: options.pageSize ?? 20,
      },
    },
  );
  return {
    comments: (page.results ?? []).map(mapComment),
    totalHint: page.pagination?.count ?? page.results?.length ?? 0,
  };
}

/** Preview card list — `GET bills/{id}/comments/` (no day filter). */
export async function fetchBillCommentsList(options: {
  billId: string;
  pageSize?: number;
}): Promise<{ comments: CommentView[]; totalHint: number }> {
  return fetchTargetCommentsList({
    target: { kind: "bill", id: options.billId },
    pageSize: options.pageSize,
  });
}

export async function fetchTargetCommentsDay(options: {
  target: CommentTarget;
  day: string;
  sort?: CommentSort;
  cursor?: string | null;
  pageSize?: number;
}): Promise<{ comments: CommentView[]; nextCursor: string | null; hasMore: boolean }> {
  const page = await proxyFetch<ApiCommentsPage>(
    commentsDayPath(options.target, options.day),
    {
      searchParams: {
        ...timezoneSearchParam(),
        page_size: options.pageSize ?? 20,
        sort: options.sort ?? "new",
        cursor: options.cursor ?? undefined,
      },
    },
  );
  return {
    comments: (page.results ?? []).map(mapComment),
    nextCursor: page.pagination?.next_cursor ?? null,
    hasMore: Boolean(page.pagination?.has_more),
  };
}

export async function fetchBillCommentsDay(options: {
  billId: string;
  day: string;
  sort?: CommentSort;
  cursor?: string | null;
  pageSize?: number;
}): Promise<{ comments: CommentView[]; nextCursor: string | null; hasMore: boolean }> {
  return fetchTargetCommentsDay({
    target: { kind: "bill", id: options.billId },
    day: options.day,
    sort: options.sort,
    cursor: options.cursor,
    pageSize: options.pageSize,
  });
}

export async function fetchTargetCommentsCalendar(
  target: CommentTarget,
): Promise<CalendarDayView[]> {
  const payload = await proxyFetch<ApiCommentCalendar>(
    commentsCalendarPath(target),
    { searchParams: timezoneSearchParam() },
  );
  return mapCalendar(payload);
}

export async function fetchBillCommentsCalendar(
  billId: string,
): Promise<CalendarDayView[]> {
  return fetchTargetCommentsCalendar({ kind: "bill", id: billId });
}

export async function fetchTargetTopToday(
  target: CommentTarget,
): Promise<CommentView | null> {
  const payload = await proxyFetch<ApiTopToday>(
    commentsTopTodayPath(target),
    { searchParams: timezoneSearchParam() },
  );
  return parseTopToday(payload);
}

export async function fetchBillTopToday(
  billId: string,
): Promise<CommentView | null> {
  return fetchTargetTopToday({ kind: "bill", id: billId });
}

export async function fetchCommentReplies(
  commentId: number,
): Promise<CommentView[]> {
  const page = await proxyFetch<ApiCommentsPage>(
    `comments/${commentId}/replies/`,
    { searchParams: { page_size: 50 } },
  );
  return (page.results ?? []).map(mapComment);
}

export async function postTargetComment(options: {
  target: CommentTarget;
  body: string;
  parentId?: number | null;
}): Promise<CommentView> {
  const created = await proxyFetch<ApiHaamComment>(
    commentsListPath(options.target),
    {
      method: "POST",
      searchParams: timezoneSearchParam(),
      body: {
        body: options.body,
        ...(options.parentId != null ? { parent_id: options.parentId } : {}),
      },
    },
  );
  return mapComment(created);
}

export async function postBillComment(options: {
  billId: string;
  body: string;
  parentId?: number | null;
}): Promise<CommentView> {
  return postTargetComment({
    target: { kind: "bill", id: options.billId },
    body: options.body,
    parentId: options.parentId,
  });
}

export async function toggleCommentLike(options: {
  commentId: number;
  liked: boolean;
}): Promise<{ liked: boolean; likeCount: number }> {
  const result = await proxyFetch<ApiCommentLikeResult>(
    `comments/${options.commentId}/like/`,
    { method: options.liked ? "DELETE" : "POST" },
  );
  return {
    liked: options.liked ? false : Boolean(result?.liked ?? true),
    likeCount: result?.like_count ?? result?.count ?? 0,
  };
}

export async function editComment(options: {
  commentId: number;
  body: string;
}): Promise<CommentView> {
  const updated = await proxyFetch<ApiHaamComment>(
    `comments/${options.commentId}/`,
    {
      method: "PATCH",
      body: { body: options.body },
    },
  );
  return mapComment(updated);
}

export async function deleteComment(options: {
  commentId: number;
}): Promise<void> {
  await proxyFetch<void>(`comments/${options.commentId}/`, {
    method: "DELETE",
  });
}

export async function reportComment(options: {
  commentId: number;
  reason: CommentReportReason;
  detail?: string;
}): Promise<void> {
  await proxyFetch(`comments/${options.commentId}/report/`, {
    method: "POST",
    body: {
      reason: options.reason,
      ...(options.detail?.trim()
        ? { detail: options.detail.trim() }
        : {}),
    },
  });
}
