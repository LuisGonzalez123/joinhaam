import Link from "next/link";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { FederalBudgetViewModel } from "@/lib/heyhaam/budget-types";
import { BudgetBreakdown } from "./BudgetBreakdown";
import { BudgetDonut } from "./BudgetDonut";

type FederalBudgetViewProps = {
  budget: FederalBudgetViewModel;
};

export function FederalBudgetView({ budget }: FederalBudgetViewProps) {
  return (
    <article className="budget-page">
      <RecordRecentItem
        id="launcher:budget"
        href="/budget"
        title="federal budget"
        meta={budget.periodLabel}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/launcher" className="bill-detail__back" aria-label="back to launcher">
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={{ kind: "budget" }}
        emptyHint="be the first comment today!"
      />

      <header className="budget-page__header">
        <h1 className="budget-page__title">federal budget</h1>
        <p className="budget-page__period">{budget.periodLabel}</p>
      </header>

      {budget.categories.length === 0 ? (
        <p className="budget-page__empty">
          no budget data available for this fiscal year.
        </p>
      ) : (
        <>
          <BudgetDonut
            categories={budget.categories}
            totalDisplay={budget.totalDisplay}
          />
          <BudgetBreakdown
            preview={budget.preview}
            categories={budget.categories}
            hasMore={budget.hasMore}
          />
        </>
      )}
    </article>
  );
}

export function FederalBudgetError() {
  return (
    <article className="budget-page">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/launcher" className="bill-detail__back" aria-label="back to launcher">
          ←
        </Link>
      </nav>
      <h1 className="budget-page__title">federal budget</h1>
      <p className="feed-error" role="alert">
        could not load federal budget.
      </p>
    </article>
  );
}
