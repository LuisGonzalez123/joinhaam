"use client";

import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";

type BillCommentsThreadProps = {
  billId: string;
  billTitle: string;
  initialDay?: string;
};

/** Bill day thread — thin wrapper around shared `TargetCommentsThread`. */
export function BillCommentsThread({
  billId,
  billTitle,
  initialDay,
}: BillCommentsThreadProps) {
  return (
    <TargetCommentsThread
      target={{ kind: "bill", id: billId }}
      title={billTitle}
      initialDay={initialDay}
    />
  );
}
