import Link from "next/link";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { FederalDebtViewModel } from "@/lib/heyhaam/debt-types";

type FederalDebtViewProps = {
  debt: FederalDebtViewModel;
};

function formatChange(percent: number | null): string | null {
  if (percent == null || !Number.isFinite(percent)) return null;
  const rounded = Math.abs(percent).toFixed(2);
  const sign = percent > 0 ? "+" : percent < 0 ? "−" : "";
  return `${sign}${rounded}%`;
}

export function FederalDebtView({ debt }: FederalDebtViewProps) {
  const debtChange = formatChange(debt.debtChangePercent);
  const deficitChange = formatChange(debt.deficitChangePercent);

  return (
    <article className="budget-page">
      <RecordRecentItem
        id="launcher:debt"
        href="/debt"
        title="national debt"
        meta={debt.debtDate ?? "federal"}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/launcher"
          className="bill-detail__back"
          aria-label="back to launcher"
        >
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={{ kind: "debt" }}
        commentTotal={debt.commentTotal}
        emptyHint="be the first comment today!"
      />

      <header className="budget-page__header">
        <h1 className="budget-page__title">national debt</h1>
        <p className="budget-page__period">
          debt and deficit · fiscal year series
        </p>
      </header>

      <section className="debt-stats" aria-label="latest figures">
        <div className="debt-stat">
          <p className="debt-stat__label">national debt</p>
          <p className="debt-stat__value">{debt.debtDisplay}</p>
          {debt.debtDate ? (
            <p className="debt-stat__meta">as of {debt.debtDate}</p>
          ) : null}
          {debtChange ? (
            <p className="debt-stat__change">{debtChange} vs prior</p>
          ) : null}
        </div>
        <div className="debt-stat">
          <p className="debt-stat__label">deficit / surplus</p>
          <p className="debt-stat__value">{debt.deficitDisplay}</p>
          {debt.deficitDate ? (
            <p className="debt-stat__meta">as of {debt.deficitDate}</p>
          ) : null}
          {deficitChange ? (
            <p className="debt-stat__change">{deficitChange} vs prior</p>
          ) : null}
        </div>
      </section>

      {debt.debtSeries.length > 0 ? (
        <section className="debt-series" aria-label="debt history">
          <h2 className="budget-breakdown__title">debt over time</h2>
          <ul className="debt-series__list">
            {debt.debtSeries.slice(0, 12).map((row) => (
              <li key={`debt-${row.date}`} className="debt-series__row">
                <span>{row.date.slice(0, 4)}</span>
                <span>{row.display}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {debt.deficitSeries.length > 0 ? (
        <section className="debt-series" aria-label="deficit history">
          <h2 className="budget-breakdown__title">deficit over time</h2>
          <ul className="debt-series__list">
            {debt.deficitSeries.slice(0, 12).map((row) => (
              <li key={`deficit-${row.date}`} className="debt-series__row">
                <span>{row.date.slice(0, 4)}</span>
                <span>{row.display}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export function FederalDebtError() {
  return (
    <article className="budget-page">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link
          href="/launcher"
          className="bill-detail__back"
          aria-label="back to launcher"
        >
          ←
        </Link>
      </nav>
      <h1 className="budget-page__title">national debt</h1>
      <p className="feed-error" role="alert">
        could not load national debt.
      </p>
    </article>
  );
}
