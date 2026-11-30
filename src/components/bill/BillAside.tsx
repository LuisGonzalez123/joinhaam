import Link from "next/link";
import { YouVsYourReps } from "@/components/bill/YouVsYourReps";
import { BillVoteColumns } from "@/components/home/BillVoteColumns";
import type { BillDetailViewModel } from "@/lib/heyhaam/bill-detail";

type BillAsideProps = {
  bill: BillDetailViewModel;
};

function partyClass(party: string | null) {
  if (party === "R") return " bill-card__introducer--r";
  if (party === "D") return " bill-card__introducer--d";
  return "";
}

function truncate(text: string, max = 120) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Right rail on bill detail — about card + you vs your reps.
 * Top donors live under overview in the main column.
 */
export function BillAside({ bill }: BillAsideProps) {
  const stage =
    bill.tracker.stages[bill.tracker.currentIndex] ??
    bill.tracker.status?.toLowerCase() ??
    null;

  return (
    <aside className="trending-panel bill-aside" aria-label="about this bill">
      <div className="trending-panel__stack bill-aside__stack">
        <div className="trending-box bill-aside__card">
          <p className="bill-aside__eyebrow">{bill.jurisdictionLabel}</p>
          <h2 className="bill-aside__number">{truncate(bill.title, 100)}</h2>

          <dl className="bill-aside__meta">
            <div>
              <dt>sponsor</dt>
              <dd>
                {bill.sponsorBioguideId ? (
                  <Link
                    href={`/members/${bill.sponsorBioguideId}`}
                    className={`bill-card__introducer${partyClass(bill.sponsorParty)}`}
                  >
                    {bill.sponsorName}
                  </Link>
                ) : (
                  <span
                    className={`bill-card__introducer${partyClass(bill.sponsorParty)}`}
                  >
                    {bill.sponsorName}
                  </span>
                )}
              </dd>
            </div>
            {stage ? (
              <div>
                <dt>status</dt>
                <dd>{stage}</dd>
              </div>
            ) : null}
          </dl>

          <dl className="bill-aside__stats" aria-label="bill stats">
            <div className="bill-aside__stat">
              <dt>comments</dt>
              <dd>{bill.commentsLabel}</dd>
            </div>
            <div className="bill-aside__stat">
              <dt>cosponsors</dt>
              <dd>{bill.cosponsorTotal}</dd>
            </div>
          </dl>

          <div className="bill-aside__votes">
            <BillVoteColumns
              billId={bill.billId}
              columns={bill.repVotes}
              viewerUserVote={bill.viewerUserVote}
              interactive
            />
          </div>
        </div>

        <div
          className="trending-box bill-aside__card bill-aside__yvr"
          aria-label="how your reps voted"
        >
          <YouVsYourReps
            billId={bill.billId}
            reps={bill.yourReps}
            viewerUserVote={bill.viewerUserVote}
          />
        </div>
      </div>
    </aside>
  );
}

export function BillAsideFallback() {
  return (
    <aside
      className="trending-panel bill-aside"
      aria-busy="true"
      aria-label="loading bill summary"
    >
      <div className="trending-panel__stack bill-aside__stack">
        <div className="trending-box bill-aside__card">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--block" />
        </div>
        <div className="trending-box bill-aside__card bill-aside__yvr">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--block" />
        </div>
      </div>
    </aside>
  );
}
