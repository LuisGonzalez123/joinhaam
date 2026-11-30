import Link from "next/link";
import { OverviewExpand } from "@/components/bill/OverviewExpand";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { PresidentialActionDetailViewModel } from "@/lib/heyhaam/presidential-detail";

type PresidentialActionDetailViewProps = {
  action: PresidentialActionDetailViewModel;
};

export function PresidentialActionDetailView({
  action,
}: PresidentialActionDetailViewProps) {
  return (
    <article className="bill-detail">
      <RecordRecentItem
        id={`presidential-action:${action.documentNumber}`}
        href={action.href}
        title={action.title}
        meta={action.jurisdictionLabel}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/?tab=president"
          className="bill-detail__back"
          aria-label="back to president"
        >
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={{ kind: "presidential_action", id: action.documentNumber }}
        emptyHint="be the first comment today!"
      />

      <header className="bill-detail__header">
        <p className="bill-card__jurisdiction">{action.jurisdictionLabel}</p>
        <h1 className="bill-detail__title">{action.title}</h1>
        {action.president ? (
          <p className="bill-detail__overview">president: {action.president}</p>
        ) : null}
      </header>

      <section className="bill-detail__section" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="bill-detail__section-title">
          overview
        </h2>
        <OverviewExpand text={action.overview} />
      </section>

      {action.signingDate || action.publicationDate ? (
        <section
          className="bill-detail__section"
          aria-labelledby="dates-heading"
        >
          <h2 id="dates-heading" className="bill-detail__section-title">
            dates
          </h2>
          <ul className="bill-aside__list bill-aside__list--stack">
            {action.signingDate ? (
              <li>
                <span>signed</span>
                <time dateTime={action.signingDate}>{action.signingDate}</time>
              </li>
            ) : null}
            {action.publicationDate ? (
              <li>
                <span>published</span>
                <time dateTime={action.publicationDate}>
                  {action.publicationDate}
                </time>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {action.documentLinks.length > 0 ? (
        <section
          className="bill-detail__section"
          aria-labelledby="documents-heading"
        >
          <h2 id="documents-heading" className="bill-detail__section-title">
            documents
          </h2>
          <ul className="bill-aside__list">
            {action.documentLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export function PresidentialActionDetailFallback() {
  return (
    <div className="bill-detail" aria-busy="true" aria-label="loading action">
      <div className="skeleton skeleton--block" />
      <div className="skeleton skeleton--crumb" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
    </div>
  );
}

export function PresidentialActionDetailError() {
  return (
    <div className="bill-detail">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/?tab=president"
          className="bill-detail__back"
          aria-label="back to president"
        >
          ←
        </Link>
      </nav>
      <p className="feed-error" role="alert">
        could not load this presidential action.
      </p>
    </div>
  );
}
