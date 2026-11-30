import Link from "next/link";
import { BillCommentsCard } from "@/components/bill/BillCommentsCard";
import { FloorVoteBars } from "@/components/bill/FloorVoteBars";
import { OverviewExpand } from "@/components/bill/OverviewExpand";
import { BillSponsorMeta } from "@/components/home/BillSponsorMeta";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { BillDetailViewModel } from "@/lib/heyhaam/bill-detail";

type BillDetailViewProps = {
  bill: BillDetailViewModel;
};

export function BillDetailView({ bill }: BillDetailViewProps) {
  return (
    <article className="bill-detail">
      <RecordRecentItem
        id={`bill:${bill.billId}`}
        href={`/bills/${encodeURIComponent(bill.billId)}`}
        title={bill.title}
        meta={bill.jurisdictionLabel}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/" className="bill-detail__back" aria-label="back to feed">
          ←
        </Link>
      </nav>

      <BillCommentsCard
        billId={bill.billId}
        commentsLabel={bill.commentsLabel}
        commentTotal={bill.commentTotal}
      />

      <header className="bill-detail__header">
        <p className="bill-card__jurisdiction">{bill.jurisdictionLabel}</p>
        <h1 className="bill-detail__title">{bill.title}</h1>
        <BillSponsorMeta
          billId={bill.billId}
          sponsor={{
            name: bill.sponsorName,
            party: bill.sponsorParty,
            bioguideId: bill.sponsorBioguideId,
          }}
          cosponsors={bill.cosponsors}
          cosponsorTotal={bill.cosponsorTotal}
        />
      </header>

      <section className="bill-detail__section" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="bill-detail__section-title">
          overview
        </h2>
        <OverviewExpand text={bill.overview} />
      </section>

      {bill.topDonors.length > 0 ? (
        <section
          className="bill-detail__section"
          aria-labelledby="donors-heading"
        >
          <h2 id="donors-heading" className="bill-detail__section-title">
            top donors &quot;MOCK&quot;
          </h2>
          <ul className="bill-detail__donors">
            {bill.topDonors.map((donor) => (
              <li key={donor.name} className="bill-detail__donor">
                <div className="bill-detail__donor-copy">
                  <span className="bill-detail__donor-name">{donor.name}</span>
                  {donor.industry ? (
                    <span className="bill-detail__donor-meta">
                      {donor.industry}
                    </span>
                  ) : null}
                </div>
                <span className="bill-detail__donor-amount">{donor.amount}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {bill.committees.length > 0 ? (
        <section
          className="bill-detail__section"
          aria-labelledby="committees-heading"
        >
          <h2 id="committees-heading" className="bill-detail__section-title">
            committees
          </h2>
          <ul className="bill-detail__committees">
            {bill.committees.map((row) => (
              <li
                key={`${row.name}-${row.chamber ?? ""}-${row.relationship ?? ""}`}
                className="bill-detail__committee"
              >
                <span className="bill-detail__committee-name">{row.name}</span>
                {row.chamber || row.relationship ? (
                  <span className="bill-detail__committee-meta">
                    {[row.chamber, row.relationship]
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

      {bill.timeline.length > 0 ? (
        <section className="bill-detail__section" aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="bill-detail__section-title">
            timeline
          </h2>
          <ol className="bill-timeline">
            {bill.timeline.map((step, index) => {
              const isLast = index === bill.timeline.length - 1;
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

      {bill.vote ? (
        <section className="bill-detail__section" aria-label="floor vote">
          {bill.vote.result ? (
            <p className="bill-detail__vote-result">{bill.vote.result}</p>
          ) : null}
          <FloorVoteBars
            total={{
              yea: bill.vote.yea,
              nay: bill.vote.nay,
              notVoting: bill.vote.notVoting,
            }}
            byParty={bill.vote.byParty}
          />
        </section>
      ) : null}

    </article>
  );
}

export function BillDetailFallback() {
  return (
    <div className="bill-detail" aria-busy="true" aria-label="loading bill">
      <div className="skeleton skeleton--block" />
      <div className="skeleton skeleton--crumb" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--line-short" />
    </div>
  );
}

export function BillDetailError() {
  return (
    <div className="bill-detail">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/" className="bill-detail__back" aria-label="back to feed">
          ←
        </Link>
      </nav>
      <p className="feed-error" role="alert">
        could not load this bill.
      </p>
    </div>
  );
}
