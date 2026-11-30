"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { CommentRow } from "@/components/bill/CommentRow";
import { SendIcon } from "@/components/home/Icons";
import {
  commentTargetKey,
  commentsOpenHref,
  parseCommentTargetKey,
  type CommentTarget,
} from "@/lib/heyhaam/comment-targets";
import {
  fetchTargetCommentsList,
  fetchTargetTopToday,
  postTargetComment,
  toggleCommentLike,
  type CommentView,
} from "@/lib/heyhaam/comments";

type TargetCommentsCardProps = {
  target?: CommentTarget | null;
  openHref?: string;
  commentsLabel?: string;
  commentTotal?: number;
  emptyHint?: string;
};

/**
 * Mobile `HaamCommentsCard`: count + today's top comment + composer.
 * Tap opens today's day thread for that target.
 * Featured is local-today only — never all-time likes.
 */
export function TargetCommentsCard({
  target = null,
  openHref,
  commentsLabel = "0",
  commentTotal = 0,
  emptyHint = "be the first comment today!",
}: TargetCommentsCardProps) {
  const router = useRouter();
  const { user, openAuth } = useAuth();
  const inputId = useId();
  const [featured, setFeatured] = useState<CommentView | null>(null);
  const [totalHint, setTotalHint] = useState(commentTotal);
  const [loading, setLoading] = useState(Boolean(target));
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [likePending, setLikePending] = useState(false);

  const threadHref =
    openHref ?? (target ? commentsOpenHref(target) : "/for-you");
  const canWrite = target != null;
  const targetKey = target ? commentTargetKey(target) : "";

  useEffect(() => {
    if (!targetKey) {
      setLoading(false);
      setFeatured(null);
      return;
    }
    const activeTarget = parseCommentTargetKey(targetKey);
    if (!activeTarget) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [top, page] = await Promise.all([
          fetchTargetTopToday(activeTarget!),
          fetchTargetCommentsList({ target: activeTarget! }).catch(() => null),
        ]);
        if (cancelled) return;
        setFeatured(top);
        setTotalHint(
          commentTotal > 0
            ? commentTotal
            : (page?.totalHint ?? 0),
        );
      } catch {
        if (!cancelled) setFeatured(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [targetKey, commentTotal]);

  function openThread() {
    router.push(threadHref);
  }

  async function handlePost(event: { preventDefault: () => void }) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    if (!user) {
      openAuth("login");
      return;
    }
    if (!canWrite || !target) {
      router.push(threadHref);
      return;
    }
    setPosting(true);
    try {
      await postTargetComment({ target, body });
      setDraft("");
      setTotalHint((n) => Math.max(n, 0) + 1);
      // After posting, reopen today thread — don't invent a featured row
      // if top-today hasn't ranked this comment yet.
      router.push(threadHref);
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setPosting(false);
    }
  }

  async function handleLike(comment: CommentView) {
    if (!user) {
      openAuth("login");
      return;
    }
    setLikePending(true);
    try {
      const result = await toggleCommentLike({
        commentId: comment.id,
        liked: comment.hasLiked,
      });
      setFeatured((prev) =>
        prev && prev.id === comment.id
          ? {
              ...prev,
              hasLiked: result.liked,
              likeCount: result.likeCount || prev.likeCount,
            }
          : prev,
      );
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setLikePending(false);
    }
  }

  const n = titleCountNumber(totalHint, commentsLabel);

  return (
    <section
      className="bill-comments-card"
      aria-label="comments"
      role="link"
      tabIndex={0}
      onClick={openThread}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openThread();
        }
      }}
    >
      <div className="bill-comments-card__head">
        <h2 className="bill-comments-card__title">comments ({n})</h2>
        <Link
          href={threadHref}
          className="bill-comments-card__open"
          onClick={(event) => event.stopPropagation()}
        >
          see all
        </Link>
      </div>

      <div className="bill-comments-card__preview">
        {loading ? (
          <div className="bill-comments-card__loading" aria-busy="true">
            <p className="feed-empty">Loading…</p>
          </div>
        ) : featured ? (
          <CommentRow
            comment={featured}
            isTopToday
            showLike
            onLike={handleLike}
            likePending={likePending}
          />
        ) : (
          <p className="feed-empty">{emptyHint}</p>
        )}
      </div>

      <form
        className="bill-comments__composer bill-comments-card__composer"
        onSubmit={handlePost}
        onClick={(event) => event.stopPropagation()}
      >
        <label className="visually-hidden" htmlFor={inputId}>
          say something
        </label>
        <div className="bill-comments__composer-row">
          <textarea
            id={inputId}
            className="bill-comments__input bill-comments__input--compact"
            rows={2}
            placeholder={
              user ? "say something…" : "sign in to say something…"
            }
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onFocus={() => {
              if (!user) openAuth("login");
            }}
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="submit"
            className="bill-comments__send"
            disabled={posting || !draft.trim()}
            aria-label={posting ? "sending" : "send comment"}
            onClick={(event) => event.stopPropagation()}
          >
            <SendIcon size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}

function titleCountNumber(
  totalHint: number,
  commentsLabel: string,
): number {
  if (totalHint > 0) return totalHint;
  const parsed = Number.parseInt(String(commentsLabel).replace(/\D/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}
