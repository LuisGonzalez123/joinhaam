"use client";

import { useState } from "react";
import { MessagesIcon } from "@/components/home/Icons";
import type {
  CommentReportReason,
  CommentView,
} from "@/lib/heyhaam/comments";

type CommentRowProps = {
  comment: CommentView;
  isTopToday?: boolean;
  onLike?: (comment: CommentView) => void;
  onReply?: (comment: CommentView) => void;
  onToggleReplies?: (comment: CommentView) => void;
  onEdit?: (comment: CommentView, body: string) => Promise<void> | void;
  onDelete?: (comment: CommentView) => Promise<void> | void;
  onReport?: (
    comment: CommentView,
    reason: CommentReportReason,
    detail?: string,
  ) => Promise<void> | void;
  replies?: CommentView[];
  repliesLoading?: boolean;
  likePending?: boolean;
  depth?: number;
  showLike?: boolean;
};

const REPORT_REASONS: { id: CommentReportReason; label: string }[] = [
  { id: "spam", label: "spam" },
  { id: "harassment", label: "harassment" },
  { id: "hate", label: "hate" },
  { id: "misinformation", label: "misinformation" },
  { id: "other", label: "other" },
];

export function CommentRow({
  comment,
  isTopToday,
  onLike,
  onReply,
  onToggleReplies,
  onEdit,
  onDelete,
  onReport,
  replies,
  repliesLoading,
  likePending,
  depth = 0,
  showLike = true,
}: CommentRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(comment.body);
  const [saving, setSaving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportReason, setReportReason] =
    useState<CommentReportReason>("spam");
  const [reportDetail, setReportDetail] = useState("");
  const [busy, setBusy] = useState(false);

  const showMenu =
    !comment.isTombstone &&
    ((comment.isAuthor && (onEdit || onDelete)) ||
      (!comment.isAuthor && onReport && !comment.hasReported));

  async function saveEdit() {
    const body = editDraft.trim();
    if (!body || !onEdit) return;
    setSaving(true);
    try {
      await onEdit(comment, body);
      setEditing(false);
      setMenuOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!onDelete) return;
    if (!window.confirm("delete this comment?")) return;
    setBusy(true);
    try {
      await onDelete(comment);
      setMenuOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function submitReport() {
    if (!onReport) return;
    setBusy(true);
    try {
      await onReport(
        comment,
        reportReason,
        reportReason === "other" ? reportDetail : undefined,
      );
      setReporting(false);
      setMenuOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article
      className={`bill-thread__item${depth > 0 ? " bill-thread__item--reply" : ""}`}
    >
      <div
        className="bill-thread__avatar"
        style={{
          background: `linear-gradient(160deg, color-mix(in srgb, ${comment.authorColor} 45%, white), ${comment.authorColor}, color-mix(in srgb, ${comment.authorColor} 70%, black))`,
        }}
        aria-hidden
      >
        {comment.authorEmoji}
      </div>
      <div className="bill-thread__content">
        <div className="bill-thread__meta">
          <span className="bill-thread__author">{comment.authorLabel}</span>
          {comment.createdAt ? (
            <time dateTime={comment.createdAt}>
              {comment.createdAt.slice(0, 10)}
            </time>
          ) : null}
          {comment.editedAt && !comment.isTombstone ? (
            <span className="bill-thread__edited">edited</span>
          ) : null}
          {isTopToday ? (
            <span className="bill-thread__badge">🏆 top comment</span>
          ) : null}
          {showMenu ? (
            <div className="bill-thread__menu">
              <button
                type="button"
                className="bill-thread__menu-toggle"
                aria-expanded={menuOpen}
                aria-label="comment actions"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setMenuOpen((open) => !open);
                  setReporting(false);
                  setEditing(false);
                }}
              >
                ⋯
              </button>
              {menuOpen ? (
                <div className="bill-thread__menu-panel" role="menu">
                  {comment.isAuthor && onEdit ? (
                    <button
                      type="button"
                      role="menuitem"
                      className="bill-thread__menu-item"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setEditDraft(comment.body);
                        setEditing(true);
                        setReporting(false);
                      }}
                    >
                      edit
                    </button>
                  ) : null}
                  {comment.isAuthor && onDelete ? (
                    <button
                      type="button"
                      role="menuitem"
                      className="bill-thread__menu-item"
                      disabled={busy}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        void confirmDelete();
                      }}
                    >
                      delete
                    </button>
                  ) : null}
                  {!comment.isAuthor && onReport && !comment.hasReported ? (
                    <button
                      type="button"
                      role="menuitem"
                      className="bill-thread__menu-item"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setReporting(true);
                        setEditing(false);
                      }}
                    >
                      report
                    </button>
                  ) : null}
                  {!comment.isAuthor && comment.hasReported ? (
                    <span className="bill-thread__menu-item is-muted">
                      reported
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {editing ? (
          <div className="bill-thread__edit">
            <textarea
              className="bill-comments__input bill-comments__input--compact"
              rows={3}
              value={editDraft}
              maxLength={2000}
              onChange={(event) => setEditDraft(event.target.value)}
              onClick={(event) => event.stopPropagation()}
            />
            <div className="bill-comments-card__actions">
              <button
                type="button"
                className="auth-nav-btn auth-nav-btn--ghost"
                disabled={saving}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setEditing(false);
                }}
              >
                cancel
              </button>
              <button
                type="button"
                className="auth-nav-btn auth-nav-btn--solid"
                disabled={saving || !editDraft.trim()}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  void saveEdit();
                }}
              >
                {saving ? "saving…" : "save"}
              </button>
            </div>
          </div>
        ) : (
          <p
            className={`bill-thread__body${comment.isTombstone ? " is-tombstone" : ""}`}
          >
            {comment.body}
          </p>
        )}

        {reporting ? (
          <div
            className="bill-thread__report"
            onClick={(event) => event.stopPropagation()}
          >
            <label className="bill-thread__report-label">
              reason
              <select
                value={reportReason}
                onChange={(event) =>
                  setReportReason(event.target.value as CommentReportReason)
                }
              >
                {REPORT_REASONS.map((reason) => (
                  <option key={reason.id} value={reason.id}>
                    {reason.label}
                  </option>
                ))}
              </select>
            </label>
            {reportReason === "other" ? (
              <textarea
                className="bill-comments__input bill-comments__input--compact"
                rows={2}
                placeholder="optional detail…"
                value={reportDetail}
                maxLength={2000}
                onChange={(event) => setReportDetail(event.target.value)}
              />
            ) : null}
            <div className="bill-comments-card__actions">
              <button
                type="button"
                className="auth-nav-btn auth-nav-btn--ghost"
                disabled={busy}
                onClick={() => setReporting(false)}
              >
                cancel
              </button>
              <button
                type="button"
                className="auth-nav-btn auth-nav-btn--solid"
                disabled={busy}
                onClick={() => void submitReport()}
              >
                {busy ? "sending…" : "submit report"}
              </button>
            </div>
          </div>
        ) : null}

        {!comment.isTombstone &&
        !editing &&
        (showLike || onToggleReplies || onReply) ? (
          <div className="bill-thread__actions">
            {showLike && onLike ? (
              <button
                type="button"
                className={`bill-thread__like${comment.hasLiked ? " is-liked" : ""}`}
                disabled={likePending}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onLike(comment);
                }}
              >
                ♥ {comment.likeCount}
              </button>
            ) : null}
            {depth === 0 && onReply ? (
              <button
                type="button"
                className="bill-thread__replies-btn"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onReply(comment);
                }}
              >
                <MessagesIcon size={14} className="bill-thread__reply-icon" />
                reply
              </button>
            ) : null}
            {depth === 0 && onToggleReplies ? (
              <button
                type="button"
                className="bill-thread__replies-btn"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onToggleReplies(comment);
                }}
              >
                {repliesLoading
                  ? "loading…"
                  : replies
                    ? "hide replies"
                    : `replies${comment.replyCount ? ` (${comment.replyCount})` : ""}`}
              </button>
            ) : null}
          </div>
        ) : null}
        {repliesLoading ? (
          <p className="feed-empty">loading replies…</p>
        ) : null}
        {replies?.map((reply) => (
          <CommentRow
            key={reply.id}
            comment={reply}
            depth={1}
            onLike={onLike}
            onEdit={onEdit}
            onDelete={onDelete}
            onReport={onReport}
            likePending={likePending}
            showLike={showLike}
          />
        ))}
      </div>
    </article>
  );
}
