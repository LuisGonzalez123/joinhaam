"use client";

import { useState } from "react";
import type { BudgetCategoryView } from "@/lib/heyhaam/budget-types";

type BudgetBreakdownProps = {
  preview: BudgetCategoryView[];
  categories: BudgetCategoryView[];
  hasMore: boolean;
};

export function BudgetBreakdown({
  preview,
  categories,
  hasMore,
}: BudgetBreakdownProps) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? categories : preview;

  return (
    <section className="budget-breakdown" aria-labelledby="budget-breakdown-title">
      <div className="budget-breakdown__head">
        <h2 id="budget-breakdown-title" className="budget-breakdown__title">
          budget breakdown
        </h2>
        {hasMore ? (
          <button
            type="button"
            className="budget-breakdown__more"
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? "less" : "more"}
          </button>
        ) : null}
      </div>

      <ul className="budget-breakdown__list">
        {rows.map((row) => (
          <li key={row.id} className="budget-breakdown__row">
            <span
              className="budget-breakdown__icon"
              style={{ background: row.fill }}
              aria-hidden
            >
              {row.emoji}
            </span>
            <span className="budget-breakdown__copy">
              <span className="budget-breakdown__name">{row.name.toLowerCase()}</span>
              {row.percentLabel ? (
                <span className="budget-breakdown__pct">{row.percentLabel}</span>
              ) : null}
            </span>
            <span className="budget-breakdown__amount">{row.display}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
