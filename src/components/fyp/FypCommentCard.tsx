"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartIcon, MessagesIcon } from "@/components/home/Icons";
import type { CommentView } from "@/lib/heyhaam/comments";
import {
  authorMetaLine,
  fypThreadHref,
  type FypCommentView,
} from "@/lib/heyhaam/fyp";

type FypCommentCardProps = {
  comment: FypCommentView;
  rank: number;
  day: string;
  onLike: (comment: FypCommentView) => void;
  onToggleReplies: (comment: FypCommentView) => void;
  replies?: CommentView[];
  repliesLoading?: boolean;
  likePending?: boolean;
};

export function FypCommentCard({
  comment,
  rank,
  day,
  onLike,
  onToggleReplies,
  replies,
  repliesLoading,
  likePending,
}: FypCommentCardProps) {
  const resurfaced = comment.resurfaced && comment.latestReply != null;
  const header = resurfaced
    ? {
        authorLabel: comment.latestReply!.authorLabel,
        authorEmoji: comment.latestReply!.authorEmoji,
        authorColor: comment.latestReply!.authorColor,
        authorPosition: comment.latestReply!.authorPosition,
        createdAt: comment.latestReply!.createdAt,
        body: comment.latestReply!.body,
        isTombstone: false,
      }
    : {
        authorLabel: comment.authorLabel,
        authorEmoji: comment.authorEmoji,
        authorColor: comment.authorColor,
        authorPosition: comment.authorPosition,
        createdAt: comment.createdAt,
        body: comment.body,
        isTombstone: comment.isTombstone,
      };

  const router = useRouter();
  const meta = authorMetaLine(header, {
    includeCommented: !resurfaced,
  });
  const threadHref = fypThreadHref(comment, day);

  const sourcePill = comment.source ? (
    comment.source.href ? (
      <Link
        href={comment.source.href}
        className="fyp-card__source"
        onClick={(event) => event.stopPropagation()}
      >
        {comment.source.label}
      </Link>
    ) : (
      <span className="fyp-card__source is-static">{comment.source.label}</span>
    )
  ) : null;

  function openThread() {
    if (threadHref) router.push(threadHref);
  }

  return (
    <article
      className="fyp-card"
      role={threadHref ? "link" : undefined}
      tabIndex={threadHref ? 0 : undefined}
      onClick={threadHref ? openThread : undefined}
      onKeyDown={
        threadHref
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openThread();
              }
            }
          : undefined
      }
    >
      <div className="fyp-card__main">
        <div className="fyp-card__avatar-wrap">
          <div
            className="fyp-card__avatar"
            style={{
              background: `linear-gradient(160deg, color-mix(in srgb, ${header.authorColor} 45%, white), ${header.authorColor}, color-mix(in srgb, ${header.authorColor} 70%, black))`,
            }}
            aria-hidden
          >
            {header.authorEmoji}
          </div>
          <span
            className="fyp-card__rank"
            title={`#${rank} by likes today`}
            aria-label={`rank ${rank} by likes today`}
          >
            {rank}
          </span>
        </div>

        <div className="fyp-card__body-col">
          <p className="fyp-card__meta">{meta}</p>
          {sourcePill}
          <p
            className={`fyp-card__body${header.isTombstone ? " is-tombstone" : ""}`}
          >
            {header.body}
          </p>

          {resurfaced ? (
            <div className="fyp-card__quote">
              <div
                className="fyp-card__quote-avatar"
                style={{
                  background: `linear-gradient(160deg, color-mix(in srgb, ${comment.authorColor} 45%, white), ${comment.authorColor}, color-mix(in srgb, ${comment.authorColor} 70%, black))`,
                }}
                aria-hidden
              >
                {comment.authorEmoji}
              </div>
              <div className="fyp-card__quote-content">
                <p className="fyp-card__quote-meta">
                  {authorMetaLine(comment, { includeCommented: true })}
                </p>
                <p
                  className={`fyp-card__quote-body${comment.isTombstone ? " is-tombstone" : ""}`}
                >
                  {comment.body}
                </p>
              </div>
            </div>
          ) : null}

          <div className="fyp-card__footer">
            <div className="fyp-card__footer-left">
              {threadHref ? (
                <Link
                  href={threadHref}
                  className="fyp-card__reply"
                  onClick={(event) => event.stopPropagation()}
                >
                  <MessagesIcon size={16} className="fyp-card__reply-icon" />
                  reply
                </Link>
              ) : (
                <span className="fyp-card__reply is-muted">
                  <MessagesIcon size={16} className="fyp-card__reply-icon" />
                  reply
                </span>
              )}
              {comment.replyCount > 0 || replies ? (
                <button
                  type="button"
                  className="fyp-card__replies-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleReplies(comment);
                  }}
                >
                  {repliesLoading
                    ? "loading replies…"
                    : replies
                      ? "hide replies"
                      : `View replies (${comment.replyCount})`}
                </button>
              ) : null}
            </div>

            {!comment.isTombstone ? (
              <button
                type="button"
                className={`fyp-card__like${comment.hasLiked ? " is-liked" : ""}`}
                disabled={likePending}
                onClick={(event) => {
                  event.stopPropagation();
                  onLike(comment);
                }}
                aria-label={comment.hasLiked ? "unlike" : "like"}
              >
                <HeartIcon size={18} className="fyp-card__like-icon" />
                <span>{comment.likeCount}</span>
              </button>
            ) : null}
          </div>

          {repliesLoading ? (
            <p className="fyp-card__replies-status">loading replies…</p>
          ) : null}
          {replies?.length ? (
            <div className="fyp-card__replies">
              {replies.map((reply) => (
                <div key={reply.id} className="fyp-card__reply-row">
                  <p className="fyp-card__meta">
                    {authorMetaLine(reply, { includeCommented: false })}
                  </p>
                  <p
                    className={`fyp-card__body${reply.isTombstone ? " is-tombstone" : ""}`}
                  >
                    {reply.body}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
