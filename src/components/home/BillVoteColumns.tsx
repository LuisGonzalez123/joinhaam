"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { heyhaamAuthFetch } from "@/lib/heyhaam/auth-client";
import {
  clearBillPosition,
  columnFromPosition,
  positionFromColumn,
  setBillPosition,
  type BillPositionValue,
  type VoteColumnLabel,
} from "@/lib/heyhaam/positions";
import type { ApiBillDetailScreen } from "@/lib/heyhaam/types";
import {
  hasRepNames,
  voteColumnsFromReps,
} from "@/lib/heyhaam/your-reps";
import type { VoteColumn } from "@/lib/home-mock";

type BillVoteColumnsProps = {
  billId: string;
  columns: VoteColumn[];
  viewerUserVote?: BillPositionValue | null;
  /** When false, columns are display-only (e.g. SCOTUS counts). */
  interactive?: boolean;
  /** Fires after a successful vote change (including clear → null). */
  onViewerVoteChange?: (vote: BillPositionValue | null) => void;
  /** Optional note to keep on the position when changing vote. */
  voteNote?: string | null;
};

const LABELS: Record<VoteColumnLabel, string> = {
  yes: "yes",
  no: "no",
  "no vote": "no vote",
};

function toneClass(label: VoteColumnLabel) {
  if (label === "yes") return "vote-col--yes";
  if (label === "no") return "vote-col--no";
  return "vote-col--none";
}

function joinRepNames(names: string[]) {
  if (names.length === 0) return null;
  if (names.length === 1) return names[0];
  return names
    .map((name, index) => (index < names.length - 1 ? `${name},` : name))
    .join("\n");
}

/**
 * Mobile `HaamVoteColumns` parity: YES / NO / NO VOTE with rep names,
 * idle siblings after you vote, and a “you” chip on the selected column.
 */
export function BillVoteColumns({
  billId,
  columns,
  viewerUserVote = null,
  interactive = true,
  onViewerVoteChange,
  voteNote = null,
}: BillVoteColumnsProps) {
  const { user, loading: authLoading, openAuth } = useAuth();
  const [selected, setSelected] = useState<VoteColumnLabel | null>(
    () => columnFromPosition(viewerUserVote),
  );
  const [pending, setPending] = useState(false);
  const [liveColumns, setLiveColumns] = useState(columns);

  useEffect(() => {
    setLiveColumns(columns);
  }, [columns]);

  useEffect(() => {
    setSelected(columnFromPosition(viewerUserVote));
  }, [viewerUserVote]);

  // List/SSR often omit your_reps_votes; hydrate from bill-detail once auth is ready.
  useEffect(() => {
    if (!interactive || authLoading || hasRepNames(columns)) return;
    if (!user) return;

    let cancelled = false;
    void (async () => {
      try {
        const screen = await heyhaamAuthFetch<ApiBillDetailScreen>(
          `screens/bill-detail/${encodeURIComponent(billId)}/`,
        );
        if (cancelled) return;
        const next = voteColumnsFromReps(screen.your_reps_votes);
        if (hasRepNames(next)) {
          setLiveColumns(next);
        }
      } catch {
        // Leave empty boxes when request fails.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, billId, columns, interactive, user]);

  async function handleTap(label: VoteColumnLabel) {
    if (!interactive || pending) return;
    if (!user) {
      openAuth("login");
      return;
    }

    const next = selected === label ? null : label;
    const previous = selected;
    setSelected(next);
    setPending(true);
    try {
      if (next == null) {
        await clearBillPosition(billId);
        onViewerVoteChange?.(null);
      } else {
        const position = positionFromColumn(next);
        await setBillPosition(billId, position, {
          note: voteNote?.trim() || undefined,
        });
        onViewerVoteChange?.(position);
      }
    } catch (err) {
      setSelected(previous);
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setPending(false);
    }
  }

  const hasSelection = selected != null;

  return (
    <div
      className={`vote-row${hasSelection ? " vote-row--has-selection" : ""}`}
      role={interactive ? "group" : undefined}
      aria-label={interactive ? "cast your vote" : "votes"}
    >
      {liveColumns.map((col) => {
        const isSelected = selected === col.label;
        const idle = hasSelection && !isSelected;
        const namesLabel = joinRepNames(col.names);

        const className = [
          "vote-col",
          toneClass(col.label),
          interactive ? "vote-col--interactive" : "",
          namesLabel ? "vote-col--has-names" : "",
          isSelected ? "is-selected" : "",
          idle ? "is-idle" : "",
          pending ? "is-pending" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const body = (
          <>
            <span className="vote-col__label">{LABELS[col.label]}</span>
            {namesLabel ? (
              <span className="vote-col__name">{namesLabel}</span>
            ) : null}
            {isSelected ? <span className="you-pill">you</span> : null}
          </>
        );

        if (!interactive) {
          return (
            <div key={col.label} className={className}>
              {body}
            </div>
          );
        }

        return (
          <button
            key={col.label}
            type="button"
            className={className}
            disabled={pending}
            aria-pressed={isSelected}
            onClick={() => void handleTap(col.label)}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}
