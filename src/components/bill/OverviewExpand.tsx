"use client";

import { useState } from "react";

const PREVIEW_LENGTH = 320;

type OverviewExpandProps = {
  text: string;
};

export function OverviewExpand({ text }: OverviewExpandProps) {
  const [expanded, setExpanded] = useState(false);
  const needsTruncate = text.length > PREVIEW_LENGTH;
  const shown =
    !needsTruncate || expanded
      ? text
      : `${text.slice(0, PREVIEW_LENGTH).trimEnd()}…`;

  return (
    <div className="bill-detail__overview-wrap">
      <p className="bill-detail__overview">{shown}</p>
      {needsTruncate ? (
        <button
          type="button"
          className="bill-detail__read-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "show less" : "read more"}
        </button>
      ) : null}
    </div>
  );
}
