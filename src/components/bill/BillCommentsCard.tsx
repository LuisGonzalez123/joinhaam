"use client";

import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";

type BillCommentsCardProps = {
  billId: string;
  commentsLabel: string;
  commentTotal: number;
};

/**
 * Shared bill-detail comment box (all bill screens).
 * Preview + composer; tap opens the day thread.
 */
export function BillCommentsCard({
  billId,
  commentsLabel,
  commentTotal,
}: BillCommentsCardProps) {
  return (
    <TargetCommentsCard
      target={{ kind: "bill", id: billId }}
      commentsLabel={commentsLabel}
      commentTotal={commentTotal}
      emptyHint="be the first comment today!"
    />
  );
}
