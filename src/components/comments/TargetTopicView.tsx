import Link from "next/link";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import type { CommentTarget } from "@/lib/heyhaam/comment-targets";

type TargetTopicViewProps = {
  target: CommentTarget;
  title: string;
  subtitle?: string | null;
  body?: string | null;
  backHref?: string;
};

export function TargetTopicView({
  target,
  title,
  subtitle,
  body,
  backHref = "/",
}: TargetTopicViewProps) {
  return (
    <article className="budget-page">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href={backHref}
          className="bill-detail__back"
          aria-label="back"
        >
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={target}
        emptyHint="be the first comment today!"
      />

      <header className="budget-page__header">
        <h1 className="budget-page__title">{title}</h1>
        {subtitle ? <p className="budget-page__period">{subtitle}</p> : null}
      </header>

      {body ? <p className="target-topic__body">{body}</p> : null}
    </article>
  );
}

export function TargetTopicError({
  title,
  backHref = "/",
}: {
  title: string;
  backHref?: string;
}) {
  return (
    <article className="budget-page">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href={backHref} className="bill-detail__back" aria-label="back">
          ←
        </Link>
      </nav>
      <h1 className="budget-page__title">{title}</h1>
      <p className="feed-error" role="alert">
        could not load this page.
      </p>
    </article>
  );
}

export function pickString(
  raw: Record<string, unknown> | null | undefined,
  keys: string[],
): string | null {
  if (!raw) return null;
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}
