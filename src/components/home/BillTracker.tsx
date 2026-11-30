import type { BillTrackerData } from "@/lib/home-mock";

type BillTrackerProps = {
  tracker: BillTrackerData;
};

export function BillTracker({ tracker }: BillTrackerProps) {
  const index = Math.min(
    Math.max(tracker.currentIndex, 0),
    tracker.stages.length - 1,
  );

  return (
    <div className="bill-tracker" aria-label="Legislative tracker">
      {tracker.stages.map((stage, i) => {
        const state =
          i < index ? "done" : i === index ? "current" : "pending";
        return (
          <span key={stage} className="bill-tracker__item">
            {i > 0 ? (
              <span className="bill-tracker__arrow" aria-hidden>
                ›
              </span>
            ) : null}
            <span className={`bill-tracker__stage bill-tracker__stage--${state}`}>
              {stage}
            </span>
          </span>
        );
      })}
    </div>
  );
}
