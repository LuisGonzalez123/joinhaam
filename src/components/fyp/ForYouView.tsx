"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { CommentCalendar } from "@/components/bill/CommentCalendar";
import { FypCommentCard } from "@/components/fyp/FypCommentCard";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import {
  fetchCommentReplies,
  todayKey,
  toggleCommentLike,
  type CalendarDayView,
  type CommentView,
} from "@/lib/heyhaam/comments";
import {
  fetchFypCalendarClient,
  fetchFypFeedClient,
  type FypCommentView,
  type FypUiSort,
} from "@/lib/heyhaam/fyp";

const SORTS: { id: FypUiSort; label: string }[] = [
  { id: "new", label: "new" },
  { id: "top", label: "top" },
];

type FeedMode = { kind: "live" } | { kind: "day"; day: string };

export function ForYouView() {
  const { user, openAuth } = useAuth();
  const [sort, setSort] = useState<FypUiSort>("new");
  const [mode, setMode] = useState<FeedMode>({ kind: "live" });
  const [calendar, setCalendar] = useState<CalendarDayView[]>([]);
  const [calendarExpanded, setCalendarExpanded] = useState(false);
  const [comments, setComments] = useState<FypCommentView[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [dayEndsAt, setDayEndsAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<
    Record<number, CommentView[] | undefined>
  >({});
  const [loadingReplies, setLoadingReplies] = useState<Record<number, boolean>>(
    {},
  );
  const [likePending, setLikePending] = useState<Record<number, boolean>>({});

  const today = todayKey();
  const activeDay = mode.kind === "day" ? mode.day : today;
  const isLive = mode.kind === "live";

  const loadFeed = useCallback(
    async (
      nextSort: FypUiSort,
      nextMode: FeedMode,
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
        const page = await fetchFypFeedClient({
          sort: nextSort,
          day: nextMode.kind === "day" ? nextMode.day : null,
          cursor: refresh ? null : options.cursor ?? null,
        });
        setComments((prev) =>
          refresh ? page.comments : [...prev, ...page.comments],
        );
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
        if (page.dayEndsAt) setDayEndsAt(page.dayEndsAt);
      } catch (err) {
        const status =
          err && typeof err === "object" && "status" in err
            ? Number((err as { status: number }).status)
            : 0;
        if (status === 401) openAuth("login");
        setError("Could not load comments");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [openAuth],
  );

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setLoading(true);
      try {
        const [cal, page] = await Promise.all([
          fetchFypCalendarClient().catch(() => [] as CalendarDayView[]),
          fetchFypFeedClient({ sort: "new" }),
        ]);
        if (cancelled) return;
        setCalendar(cal);
        setComments(page.comments);
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
        setDayEndsAt(page.dayEndsAt);
      } catch {
        if (!cancelled) setError("Could not load comments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  async function changeSort(next: FypUiSort) {
    setSort(next);
    setExpandedReplies({});
    await loadFeed(next, mode, { refresh: true });
  }

  async function selectDay(day: string) {
    if (day === activeDay && calendarExpanded) {
      setCalendarExpanded(false);
      return;
    }
    const nextMode: FeedMode =
      day === today ? { kind: "live" } : { kind: "day", day };
    setMode(nextMode);
    setCalendarExpanded(false);
    setExpandedReplies({});
    await loadFeed(sort, nextMode, { refresh: true });
  }

  async function handleLike(comment: FypCommentView) {
    if (!user) {
      openAuth("login");
      return;
    }
    if (comment.isTombstone || likePending[comment.id]) return;
    setLikePending((prev) => ({ ...prev, [comment.id]: true }));
    const previous = {
      hasLiked: comment.hasLiked,
      likeCount: comment.likeCount,
    };
    setComments((rows) =>
      rows.map((row) =>
        row.id === comment.id
          ? {
              ...row,
              hasLiked: !row.hasLiked,
              likeCount: Math.max(0, row.likeCount + (row.hasLiked ? -1 : 1)),
            }
          : row,
      ),
    );
    try {
      const result = await toggleCommentLike({
        commentId: comment.id,
        liked: previous.hasLiked,
      });
      setComments((rows) =>
        rows.map((row) =>
          row.id === comment.id
            ? {
                ...row,
                hasLiked: result.liked,
                likeCount: result.likeCount || row.likeCount,
              }
            : row,
        ),
      );
    } catch (err) {
      setComments((rows) =>
        rows.map((row) =>
          row.id === comment.id
            ? {
                ...row,
                hasLiked: previous.hasLiked,
                likeCount: previous.likeCount,
              }
            : row,
        ),
      );
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setLikePending((prev) => ({ ...prev, [comment.id]: false }));
    }
  }

  async function handleToggleReplies(comment: FypCommentView) {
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
      setExpandedReplies((prev) => ({ ...prev, [comment.id]: [] }));
    } finally {
      setLoadingReplies((prev) => ({ ...prev, [comment.id]: false }));
    }
  }

  let emptyTitle = "Nothing in the last 24 hours";
  let emptyBody = "pick a day from the calendar.";
  if (!isLive) {
    emptyTitle = "No comments this day";
    emptyBody = "Pick another day from the calendar.";
  }

  return (
    <section className="fyp-page" aria-label="comments feed">
      <RecordRecentItem
        id="route:for-you"
        href="/for-you"
        title="comments"
        meta="feed"
      />

      <CommentCalendar
        days={calendar}
        selectedDay={activeDay}
        expanded={calendarExpanded}
        onToggleExpanded={() => setCalendarExpanded((open) => !open)}
        onSelectDay={(day) => {
          void selectDay(day);
        }}
        dayEndsAt={isLive ? dayEndsAt : null}
      />

      <div className="bill-comments__sorts fyp-page__sorts" role="tablist" aria-label="sort">
        {SORTS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={sort === item.id}
            className={`bill-comments__sort${sort === item.id ? " is-active" : ""}`}
            onClick={() => {
              void changeSort(item.id);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="fyp-page__loading" aria-busy="true">
          <div className="fyp-page__loading-bar" />
          <div className="fyp-page__loading-bar" />
          <div className="fyp-page__loading-bar" />
        </div>
      ) : error ? (
        <div className="fyp-page__empty">
          <p className="fyp-page__empty-title">{error}</p>
          <button
            type="button"
            className="auth-nav-btn auth-nav-btn--ghost"
            onClick={() => {
              void loadFeed(sort, mode, { refresh: true });
            }}
          >
            retry
          </button>
        </div>
      ) : comments.length === 0 ? (
        <div className="fyp-page__empty">
          <p className="fyp-page__empty-title">{emptyTitle}</p>
          <p className="fyp-page__empty-body">{emptyBody}</p>
        </div>
      ) : (
        <div className="fyp-page__list">
          {comments.map((comment, index) => (
            <FypCommentCard
              key={`${comment.id}-${index}`}
              comment={comment}
              rank={index + 1}
              day={activeDay}
              onLike={handleLike}
              onToggleReplies={(row) => {
                void handleToggleReplies(row);
              }}
              replies={expandedReplies[comment.id]}
              repliesLoading={loadingReplies[comment.id]}
              likePending={likePending[comment.id]}
            />
          ))}
          {hasMore ? (
            <button
              type="button"
              className="auth-nav-btn auth-nav-btn--ghost bill-comments__more"
              disabled={loadingMore}
              onClick={() => {
                void loadFeed(sort, mode, {
                  refresh: false,
                  cursor: nextCursor,
                });
              }}
            >
              {loadingMore ? "Loading…" : "load more"}
            </button>
          ) : null}
        </div>
      )}
    </section>
  );
}
