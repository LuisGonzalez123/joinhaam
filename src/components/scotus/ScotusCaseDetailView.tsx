import Link from "next/link";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import { OverviewExpand } from "@/components/bill/OverviewExpand";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { ScotusCaseDetailViewModel } from "@/lib/heyhaam/scotus-detail";

type ScotusCaseDetailViewProps = {
  caseDetail: ScotusCaseDetailViewModel;
};

export function ScotusCaseDetailView({ caseDetail }: ScotusCaseDetailViewProps) {
  return (
    <article className="bill-detail">
      <RecordRecentItem
        id={`scotus:${caseDetail.caseId}`}
        href={caseDetail.href}
        title={caseDetail.title}
        meta={caseDetail.jurisdictionLabel}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/?tab=supreme-court"
          className="bill-detail__back"
          aria-label="back to supreme court"
        >
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={{ kind: "scotus_case", id: caseDetail.caseId }}
        emptyHint="be the first comment today!"
      />

      <header className="bill-detail__header">
        <p className="bill-card__jurisdiction">{caseDetail.jurisdictionLabel}</p>
        <h1 className="bill-detail__title">{caseDetail.title}</h1>
        {caseDetail.parties ? (
          <p className="bill-detail__overview">{caseDetail.parties}</p>
        ) : null}
        {caseDetail.status ? (
          <p className="bill-card__jurisdiction">{caseDetail.status}</p>
        ) : null}
      </header>

      <section className="bill-detail__section" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="bill-detail__section-title">
          overview
        </h2>
        <OverviewExpand text={caseDetail.overview} />
      </section>

      {caseDetail.question ? (
        <section
          className="bill-detail__section"
          aria-labelledby="question-heading"
        >
          <h2 id="question-heading" className="bill-detail__section-title">
            question
          </h2>
          <OverviewExpand text={caseDetail.question} />
        </section>
      ) : null}

      {caseDetail.conclusion ? (
        <section
          className="bill-detail__section"
          aria-labelledby="conclusion-heading"
        >
          <h2 id="conclusion-heading" className="bill-detail__section-title">
            conclusion
          </h2>
          <OverviewExpand text={caseDetail.conclusion} />
        </section>
      ) : null}

      {caseDetail.timeline.length > 0 ? (
        <section
          className="bill-detail__section"
          aria-labelledby="timeline-heading"
        >
          <h2 id="timeline-heading" className="bill-detail__section-title">
            timeline
          </h2>
          <ol className="bill-timeline">
            {caseDetail.timeline.map((step, index) => {
              const isLast = index === caseDetail.timeline.length - 1;
              return (
                <li
                  key={step.key}
                  className={`bill-timeline__item bill-timeline__item--${step.state}`}
                >
                  <div className="bill-timeline__rail" aria-hidden>
                    <span className="bill-timeline__dot" />
                    {!isLast ? <span className="bill-timeline__line" /> : null}
                  </div>
                  <div className="bill-timeline__body">
                    <div className="bill-timeline__row">
                      <span className="bill-timeline__label">{step.label}</span>
                      {step.date ? (
                        <time className="bill-timeline__date" dateTime={step.date}>
                          {step.date}
                        </time>
                      ) : (
                        <span className="bill-timeline__date bill-timeline__date--pending">
                          —
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {caseDetail.justices.length > 0 ? (
        <section
          className="bill-detail__section"
          aria-labelledby="justices-heading"
        >
          <h2 id="justices-heading" className="bill-detail__section-title">
            justices
          </h2>
          <ul className="bill-aside__list">
            {caseDetail.justices.map((justice) => (
              <li key={justice.id}>
                <Link
                  href={`/supreme-court/justices/${encodeURIComponent(justice.id)}`}
                >
                  {justice.name}
                </Link>
                {justice.role || justice.vote ? (
                  <span className="bill-aside__muted">
                    {[justice.role, justice.vote]
                      .filter(Boolean)
                      .join(" · ")
                      .toLowerCase()}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export function ScotusCaseDetailFallback() {
  return (
    <div className="bill-detail" aria-busy="true" aria-label="loading case">
      <div className="skeleton skeleton--block" />
      <div className="skeleton skeleton--crumb" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
    </div>
  );
}

export function ScotusCaseDetailError() {
  return (
    <div className="bill-detail">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/?tab=supreme-court"
          className="bill-detail__back"
          aria-label="back to supreme court"
        >
          ←
        </Link>
      </nav>
      <p className="feed-error" role="alert">
        could not load this case.
      </p>
    </div>
  );
}
