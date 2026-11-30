import { BillVoteColumns } from "@/components/home/BillVoteColumns";
import type { ScotusCaseDetailViewModel } from "@/lib/heyhaam/scotus-detail";

type ScotusCaseAsideProps = {
  caseDetail: ScotusCaseDetailViewModel;
};

function truncate(text: string, max = 100) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

export function ScotusCaseAside({ caseDetail }: ScotusCaseAsideProps) {
  return (
    <aside className="trending-panel bill-aside" aria-label="about this case">
      <div className="trending-panel__stack">
        <div className="trending-box bill-aside__card">
          <p className="bill-aside__eyebrow">{caseDetail.jurisdictionLabel}</p>
          <h2 className="bill-aside__number">{truncate(caseDetail.title)}</h2>

          <dl className="bill-aside__meta">
            {caseDetail.status ? (
              <div>
                <dt>status</dt>
                <dd>{caseDetail.status}</dd>
              </div>
            ) : null}
            {caseDetail.parties ? (
              <div>
                <dt>parties</dt>
                <dd>{caseDetail.parties}</dd>
              </div>
            ) : null}
          </dl>

          <div className="bill-aside__votes">
            <BillVoteColumns
              billId={caseDetail.caseId}
              columns={caseDetail.votes}
              interactive={false}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

export function ScotusCaseAsideFallback() {
  return (
    <aside
      className="trending-panel bill-aside"
      aria-busy="true"
      aria-label="loading case summary"
    >
      <div className="trending-panel__stack">
        <div className="trending-box bill-aside__card">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--block" />
        </div>
      </div>
    </aside>
  );
}
