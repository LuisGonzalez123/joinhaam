"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { heyhaamAuthFetch } from "@/lib/heyhaam/auth-client";
import type { ApiBillDetailScreen } from "@/lib/heyhaam/types";
import type { ApiUserProfile } from "@/lib/heyhaam/user-types";
import {
  yourRepCardsFromVotes,
  type YourRepCard,
} from "@/lib/heyhaam/your-reps";

type YourRepsVotesProps = {
  billId: string;
  reps: YourRepCard[];
};

function positionLabel(position: string) {
  switch (position) {
    case "yea":
    case "yes":
      return "voted yes";
    case "nay":
    case "no":
      return "voted no";
    case "present":
      return "present";
    case "not_voting":
    case "no_vote":
      return "no vote";
    default:
      return position || "—";
  }
}

function partyTone(party: string | null) {
  const code = party?.trim().toUpperCase();
  if (code === "R") return "rep-vote-card--r";
  if (code === "D") return "rep-vote-card--d";
  return "rep-vote-card--d";
}

/**
 * Mobile `_YourRepVoteCard` parity: party-colored rows with vote pills.
 * Hydrates from bill-detail when SSR had no your_reps_votes.
 */
export function YourRepsVotes({ billId, reps }: YourRepsVotesProps) {
  const { user, loading: authLoading } = useAuth();
  const [liveReps, setLiveReps] = useState(reps);
  const [emptyReason, setEmptyReason] = useState<string | null>(null);

  useEffect(() => {
    setLiveReps(reps);
    if (reps.length > 0) setEmptyReason(null);
  }, [reps]);

  useEffect(() => {
    if (authLoading || liveReps.length > 0) return;
    if (!user) {
      setEmptyReason("sign in to see how your reps voted");
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const screen = await heyhaamAuthFetch<ApiBillDetailScreen>(
          `screens/bill-detail/${encodeURIComponent(billId)}/`,
        );
        if (cancelled) return;
        const next = yourRepCardsFromVotes(screen.your_reps_votes);
        if (next.length > 0) {
          setLiveReps(next);
          setEmptyReason(null);
          return;
        }

        let districtSet = false;
        try {
          const profile = await heyhaamAuthFetch<ApiUserProfile>("users/me/");
          districtSet = Boolean(
            profile.state?.trim() &&
              (profile.district != null || profile.district === 0),
          );
        } catch {
          districtSet = false;
        }
        if (cancelled) return;
        setEmptyReason(
          districtSet
            ? "no roll-call votes from your reps on this bill yet"
            : "set your district in your profile to see how your reps voted",
        );
      } catch {
        if (!cancelled) {
          setEmptyReason("could not load how your reps voted");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, billId, liveReps.length, user]);

  if (liveReps.length === 0) {
    return (
      <p className="rep-votes-empty">
        {emptyReason ?? "how your reps voted is not available yet"}
      </p>
    );
  }

  return (
    <ul className="rep-votes">
      {liveReps.map((rep) => {
        const isNay = rep.position === "nay" || rep.position === "no";
        const className = [
          "rep-vote-card",
          partyTone(rep.party),
          isNay ? "rep-vote-card--nay" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const body = (
          <>
            <span className="rep-vote-card__avatar" aria-hidden>
              {rep.imageUrl ? (
                <img src={rep.imageUrl} alt="" width={48} height={48} />
              ) : (
                <span className="rep-vote-card__avatar-fallback">?</span>
              )}
            </span>
            <span className="rep-vote-card__name">{rep.name}</span>
            <span className="rep-vote-card__pill">{positionLabel(rep.position)}</span>
          </>
        );

        return (
          <li key={`${rep.bioguideId ?? rep.name}-${rep.position}`}>
            {rep.bioguideId ? (
              <Link
                href={`/members/${encodeURIComponent(rep.bioguideId)}`}
                className={className}
              >
                {body}
              </Link>
            ) : (
              <div className={className}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
