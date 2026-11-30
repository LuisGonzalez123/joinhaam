import Link from "next/link";
import { BillTracker } from "@/components/home/BillTracker";
import { BILL_TRACKER_STAGES } from "@/lib/home-mock";
import type { ProfilePositionView } from "@/lib/heyhaam/profile";

type BillActivityCardProps = {
  position: ProfilePositionView;
};

/**
 * Profile legislation row — mobile `BillActivityCard` parity.
 * Full-bleed list row (divider from `.profile-list`), not a bordered card.
 */
export function BillActivityCard({ position }: BillActivityCardProps) {
  const body = (
    <>
      {position.jurisdiction ? (
        <p className="bill-activity__jurisdiction">{position.jurisdiction}</p>
      ) : null}
      <p className="bill-activity__title">{position.billTitle}</p>
      {position.latestAction ? (
        <p className="bill-activity__action">{position.latestAction}</p>
      ) : null}
      {position.trackerIndex != null ? (
        <BillTracker
          tracker={{
            stages: BILL_TRACKER_STAGES,
            currentIndex: position.trackerIndex,
          }}
        />
      ) : null}
      <p
        className={`bill-activity__vote bill-activity__vote--${position.positionTone}`}
      >
        {position.positionLabel}
      </p>
    </>
  );

  if (position.billId) {
    return (
      <Link
        href={`/bills/${encodeURIComponent(position.billId)}`}
        className="bill-activity"
      >
        {body}
      </Link>
    );
  }

  return <article className="bill-activity">{body}</article>;
}
