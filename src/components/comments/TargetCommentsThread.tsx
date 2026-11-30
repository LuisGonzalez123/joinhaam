"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { CommentCalendar } from "@/components/bill/CommentCalendar";
import { CommentRow } from "@/components/bill/CommentRow";
import { SendIcon } from "@/components/home/Icons";
import {
  commentTargetKey,
  commentsDetailHref,
  commentsThreadPath,
  parseCommentTargetKey,
  type CommentTarget,
} from "@/lib/heyhaam/comment-targets";
import {
  deleteComment,
  editComment,
  fetchCommentReplies,
  fetchTargetCommentsCalendar,
  fetchTargetCommentsDay,
  fetchTargetTopToday,
  postTargetComment,
  reportComment,
  todayKey,
  toggleCommentLike,
  type CalendarDayView,
  type CommentReportReason,
  type CommentsApiError,
  type CommentView,
} from "@/lib/heyhaam/comments";
import type { CommentSort } from "@/lib/heyhaam/comment-types";

type TargetCommentsThreadProps = {
  target: CommentTarget;
  title: string;
  initialDay?: string;
};

const SORTS: { id: CommentSort; label: string }[] = [
  { id: "new", label: "new" },
  { id: "top", label: "top" },
];

/**
 * Mobile `CommentDayThreadScreen` parity for any comment target.
 */
export function TargetCommentsThread({
  target,
  title,
  initialDay,
}: TargetCommentsThreadProps) {
  const { user, openAuth } = useAuth();
  const [selectedDay, setSelectedDay] = useState(initialDay || todayKey());
  const [sort, setSort] = useState<CommentSort>("new");
  const [calendar, setCalendar] = useState<CalendarDayView[]>([]);
  const [calendarExpanded, setCalendarExpanded] = useState(false);
  const [comments, setComments] = useState<CommentView[]>([]);
  const [topToday, setTopToday] = useState<CommentView | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [replyTo, setReplyTo] = useState<CommentView | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<
    Record<number, CommentView[] | undefined>
  >({});
  const [loadingReplies, setLoadingReplies] = useState<Record<number, boolean>>(
    {},
  );
  const [likePending, setLikePending] = useState<Record<number, boolean>>({});

  const today = todayKey();
  const isArchived = selectedDay !== today;
  const detailHref = commentsDetailHref(target);
  const threadPath = commentsThreadPath(target);
  const targetKey = commentTargetKey(target);

  const loadDay = useCallback(
    async (
      day: string,
      nextSort: CommentSort,
      options: { refresh?: boolean; cursor?: string | null } = {},
    ) => {
      const refresh = options.refresh !== false;
      if (refresh) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }
      try {
        const page = await fetchTargetCommentsDay({
          target,
          day,
          sort: nextSort,
          cursor: refresh ? null : options.cursor ?? null,
        });
        setComments((prev) =>
          refresh ? page.comments : [...prev, ...page.comments],
        );
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (err) {
        const status =
          err && typeof err === "object" && "status" in err
            ? Number((err as { status: number }).status)
            : 0;
        if (status === 401) openAuth("login");
        setError("could not load comments");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [target, openAuth],
  );

  useEffect(() => {
    const bootTarget = parseCommentTargetKey(targetKey);
    if (!bootTarget) return;

    let cancelled = false;
    async function boot() {
      setLoading(true);
      try {
        const [cal, top] = await Promise.all([
          fetchTargetCommentsCalendar(bootTarget!).catch(
            () => [] as CalendarDayView[],
          ),
          fetchTargetTopToday(bootTarget!).catch(() => null),
        ]);
        if (cancelled) return;
        setCalendar(cal);
        setTopToday(top);
        // Prefer explicit day (from detail card = today); never fall back to archive.
        const day =
          initialDay && /^\d{4}-\d{2}-\d{2}$/.test(initialDay)
            ? initialDay
            : todayKey();
        setSelectedDay(day);
        const page = await fetchTargetCommentsDay({
          target: bootTarget!,
          day,
          sort: "new",
        });
        if (cancelled) return;
        setComments(page.comments);
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch {
        if (!cancelled) setError("could not load comments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, [targetKey, initialDay]);

  async function selectDay(day: string) {
    setSelectedDay(day);
    setCalendarExpanded(false);
    setExpandedReplies({});
    setReplyTo(null);
    const url = new URL(window.location.href);
    url.searchParams.set("day", day);
    window.history.replaceState({}, "", url.toString());
    await loadDay(day, sort, { refresh: true });
    if (day === today) {
      setTopToday(await fetchTargetTopToday(target).catch(() => null));
    } else {
      setTopToday(null);
    }
  }

  async function changeSort(next: CommentSort) {
    setSort(next);
    setExpandedReplies({});
    await loadDay(selectedDay, next, { refresh: true });
  }

  async function handlePost() {
    const body = draft.trim();
    if (!body) return;
    if (!user) {
      openAuth("login");
      return;
    }
    const parentId = replyTo?.id ?? null;
    if (isArchived && parentId == null) return;

    setPosting(true);
    setError(null);
    try {
      const created = await postTargetComment({
        target,
        body,
        parentId,
      });
      setDraft("");
      if (parentId != null) {
        setExpandedReplies((prev) => ({
          ...prev,
          [parentId]: [...(prev[parentId] ?? []), created],
        }));
        setComments((prev) =>
          prev.map((row) =>
            row.id === parentId
              ? { ...row, replyCount: row.replyCount + 1 }
              : row,
          ),
        );
        setReplyTo(null);
      } else {
        setComments((prev) => [created, ...prev]);
      }
    } catch (err) {
      const apiErr = err as CommentsApiError;
      const status = apiErr?.status ?? 0;
      const code = (apiErr?.code ?? "").toLowerCase();
      if (status === 401) openAuth("login");
      else if (code.includes("historical_day_readonly")) {
        setError("this day is archived — reply only");
      } else {
        setError("could not post comment");
      }
    } finally {
      setPosting(false);
    }
  }

  async function handleLike(comment: CommentView) {
    if (!user) {
      openAuth("login");
      return;
    }
    setLikePending((prev) => ({ ...prev, [comment.id]: true }));
    try {
      const result = await toggleCommentLike({
        commentId: comment.id,
        liked: comment.hasLiked,
      });
      const patch = (row: CommentView): CommentView =>
        row.id === comment.id
          ? {
              ...row,
              hasLiked: result.liked,
              likeCount: result.likeCount || row.likeCount,
            }
          : row;
      setComments((prev) => prev.map(patch));
      setTopToday((prev) => (prev ? patch(prev) : prev));
      setExpandedReplies((prev) => {
        const next: typeof prev = {};
        for (const [key, list] of Object.entries(prev)) {
          next[Number(key)] = list?.map(patch);
        }
        return next;
      });
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setLikePending((prev) => ({ ...prev, [comment.id]: false }));
    }
  }

  async function handleToggleReplies(comment: CommentView) {
    if (expandedReplies[comment.id]) {
      setExpandedReplies((prev) => {
        const next = { ...prev };
        delete next[comment.id];
        return next;
      });
      return;
    }
    setLoadingReplies((prev) => ({ ...prev, [comment.id]: true }));
    try {
      const replies = await fetchCommentReplies(comment.id);
      setExpandedReplies((prev) => ({ ...prev, [comment.id]: replies }));
    } catch {
      setError("could not load replies");
    } finally {
      setLoadingReplies((prev) => ({ ...prev, [comment.id]: false }));
    }
  }

  function patchCommentEverywhere(
    commentId: number,
    patch: (row: CommentView) => CommentView,
  ) {
    setComments((prev) => prev.map((row) => (row.id === commentId ? patch(row) : row)));
    setTopToday((prev) =>
      prev && prev.id === commentId ? patch(prev) : prev,
    );
    setExpandedReplies((prev) => {
      const next: typeof prev = {};
      for (const [key, list] of Object.entries(prev)) {
        next[Number(key)] = list?.map((row) =>
          row.id === commentId ? patch(row) : row,
        );
      }
      return next;
    });
  }

  async function handleEdit(comment: CommentView, body: string) {
    if (!user) {
      openAuth("login");
      return;
    }
    try {
      const updated = await editComment({ commentId: comment.id, body });
      patchCommentEverywhere(comment.id, () => updated);
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
      else setError("could not edit comment");
      throw err;
    }
  }

  async function handleDelete(comment: CommentView) {
    if (!user) {
      openAuth("login");
      return;
    }
    try {
      await deleteComment({ commentId: comment.id });
      patchCommentEverywhere(comment.id, (row) => ({
        ...row,
        body: "comment deleted",
        isDeleted: true,
        isTombstone: true,
      }));
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
      else setError("could not delete comment");
      throw err;
    }
  }

  async function handleReport(
    comment: CommentView,
    reason: CommentReportReason,
    detail?: string,
  ) {
    if (!user) {
      openAuth("login");
      return;
    }
    try {
      await reportComment({ commentId: comment.id, reason, detail });
      patchCommentEverywhere(comment.id, (row) => ({
        ...row,
        hasReported: true,
      }));
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
      else setError("could not report comment");
      throw err;
    }
  }

  const composerPlaceholder = replyTo
    ? `reply to ${replyTo.authorLabel}…`
    : isArchived
      ? "archived · reply only — pick a comment to reply"
      : user
        ? "say something…"
        : "sign in to say something…";

  return (
    <article className="bill-comments-thread">
      <nav className="bill-comments-thread__back" aria-label="Back">
        <Link
          href={detailHref}
          className="bill-comments-thread__back-btn"
          aria-label="back"
        >
          ←
        </Link>
      </nav>

      <CommentCalendar
        days={calendar}
        selectedDay={selectedDay}
        expanded={calendarExpanded}
        onToggleExpanded={() => setCalendarExpanded((open) => !open)}
        onSelectDay={(day) => void selectDay(day)}
      />

      <header className="bill-comments-thread__header">
        <h1 className="bill-comments-thread__bill">
          <Link href={detailHref}>{title}</Link>
        </h1>
      </header>

      <div className="bill-comments__composer bill-comments-thread__composer">
        {replyTo ? (
          <div className="bill-comments__replying">
            <span>replying to {replyTo.authorLabel}</span>
            <button
              type="button"
              className="bill-comments__replying-clear"
              onClick={() => setReplyTo(null)}
            >
              cancel
            </button>
          </div>
        ) : null}
        <label className="visually-hidden" htmlFor="target-thread-comment">
          join the conversation
        </label>
        <div className="bill-comments__composer-row">
          <textarea
            id="target-thread-comment"
            className="bill-comments__input bill-comments__input--compact"
            rows={2}
            placeholder={composerPlaceholder}
            value={draft}
            disabled={isArchived && replyTo == null}
            onChange={(event) => setDraft(event.target.value)}
            onFocus={() => {
              if (!user) openAuth("login");
            }}
          />
          <button
            type="button"
            className="bill-comments__send"
            disabled={
              posting ||
              !draft.trim() ||
              (isArchived && replyTo == null)
            }
            aria-label={
              posting ? "sending" : replyTo ? "send reply" : "send comment"
            }
            onClick={() => void handlePost()}
          >
            <SendIcon size={18} />
          </button>
        </div>
      </div>

      <div className="bill-comments__daybar">
        <div className="bill-comments__sorts" role="tablist" aria-label="sort">
          {SORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={sort === item.id}
              className={`bill-comments__sort${sort === item.id ? " is-active" : ""}`}
              onClick={() => void changeSort(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isArchived ? (
        <p className="bill-comments-thread__archive">
          this discussion is archived · reply only
        </p>
      ) : null}

      {error ? (
        <p className="feed-error" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="bill-comments__loading" aria-busy="true">
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--block" />
        </div>
      ) : (
        <div className="bill-thread" aria-label="comment thread">
          {comments.length === 0 ? (
            <p className="feed-empty">no comments on this day.</p>
          ) : (
            comments.map((comment) => (
              <CommentRow
                key={comment.id}
                comment={comment}
                isTopToday={topToday?.id === comment.id}
                onLike={handleLike}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onReport={handleReport}
                onReply={
                  comment.isTombstone
                    ? undefined
                    : (row) => {
                        setReplyTo(row);
                        if (!user) openAuth("login");
                      }
                }
                onToggleReplies={handleToggleReplies}
                replies={expandedReplies[comment.id]}
                repliesLoading={loadingReplies[comment.id]}
                likePending={likePending[comment.id]}
              />
            ))
          )}
          {hasMore ? (
            <button
              type="button"
              className="auth-nav-btn auth-nav-btn--ghost bill-comments__more"
              disabled={loadingMore}
              onClick={() =>
                void loadDay(selectedDay, sort, {
                  refresh: false,
                  cursor: nextCursor,
                })
              }
            >
              {loadingMore ? "loading…" : "load more"}
            </button>
          ) : null}
        </div>
      )}

      {/* keep path stable for history when day changes */}
      <span className="visually-hidden" data-thread-path={threadPath} />
    </article>
  );
}
