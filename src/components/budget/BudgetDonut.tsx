import type { BudgetCategoryView } from "@/lib/heyhaam/budget-types";

type BudgetDonutProps = {
  categories: BudgetCategoryView[];
  totalDisplay: string;
};

/** Simple SVG donut from category percents (mobile federal-budget parity). */
export function BudgetDonut({ categories, totalDisplay }: BudgetDonutProps) {
  const radius = 54;
  const stroke = 18;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const slices = categories.map((cat) => {
    const match = cat.percentLabel.match(/([\d.]+)%/);
    const pct = match ? Number(match[1]) : 0;
    const length = (pct / 100) * circumference;
    const slice = {
      id: cat.id,
      color: cat.chartColor,
      dasharray: `${Math.max(length, 0)} ${circumference}`,
      dashoffset: -offset,
    };
    offset += length;
    return slice;
  });

  return (
    <div className="budget-donut" role="img" aria-label={`total budget ${totalDisplay}`}>
      <svg viewBox="0 0 140 140" className="budget-donut__svg" aria-hidden>
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="var(--color-chip)"
          strokeWidth={stroke}
        />
        {slices.map((slice) => (
          <circle
            key={slice.id}
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={slice.color}
            strokeWidth={stroke}
            strokeDasharray={slice.dasharray}
            strokeDashoffset={slice.dashoffset}
            strokeLinecap="butt"
            transform="rotate(-90 70 70)"
          />
        ))}
      </svg>
      <div className="budget-donut__center">
        <span className="budget-donut__heading">total budget</span>
        <span className="budget-donut__total">{totalDisplay}</span>
      </div>
    </div>
  );
}
