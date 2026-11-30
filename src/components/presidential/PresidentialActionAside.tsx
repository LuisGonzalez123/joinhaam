import { BillVoteColumns } from "@/components/home/BillVoteColumns";
import type { PresidentialActionDetailViewModel } from "@/lib/heyhaam/presidential-detail";

type PresidentialActionAsideProps = {
  action: PresidentialActionDetailViewModel;
};

function truncate(text: string, max = 100) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

export function PresidentialActionAside({
  action,
}: PresidentialActionAsideProps) {
  return (
    <aside className="trending-panel bill-aside" aria-label="about this action">
      <div className="trending-panel__stack">
        <div className="trending-box bill-aside__card">
          <p className="bill-aside__eyebrow">{action.jurisdictionLabel}</p>
          <h2 className="bill-aside__number">{truncate(action.title)}</h2>

          <dl className="bill-aside__meta">
            {action.president ? (
              <div>
                <dt>president</dt>
                <dd>{action.president}</dd>
              </div>
            ) : null}
            {action.signingDate ? (
              <div>
                <dt>signed</dt>
                <dd>{action.signingDate}</dd>
              </div>
            ) : null}
            {action.publicationDate ? (
              <div>
                <dt>published</dt>
                <dd>{action.publicationDate}</dd>
              </div>
            ) : null}
          </dl>

          <div className="bill-aside__votes">
            <BillVoteColumns
              billId={action.documentNumber}
              columns={action.votes}
              interactive={false}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}

export function PresidentialActionAsideFallback() {
  return (
    <aside
      className="trending-panel bill-aside"
      aria-busy="true"
      aria-label="loading action summary"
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
