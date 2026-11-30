import {
  BILL_TRACKER_STAGES,
  type BillCardData,
  type VoteColumn,
} from "@/lib/home-mock";
import {
  formatCommentCount,
  formatMemberDisplayName,
  truncateText,
} from "./format";
import type {
  ApiBill,
  ApiBillTracker,
  ApiPresidentialAction,
  ApiSupremeCourtCase,
} from "./types";
import { parseViewerUserVoteFromUnknown } from "./viewer-vote";
import { voteColumnsFromReps } from "./your-reps";

export { voteColumnsFromReps } from "./your-reps";

/** Same 0–4 step index as mobile `ApiBillPresentationMapper`. */
export function legislativeStepIndex(tracker?: ApiBillTracker | null): number {
  if (!tracker) return 0;
  if (tracker.became_law_at || tracker.current_step === "became_law") return 4;
  if (tracker.to_president_at || tracker.current_step === "to_president") {
    return 3;
  }
  if (tracker.passed_senate_at || tracker.current_step === "passed_senate") {
    return 2;
  }
  if (tracker.passed_house_at || tracker.current_step === "passed_house") {
    return 1;
  }
  switch (tracker.current_step) {
    case "became_law":
      return 4;
    case "to_president":
      return 3;
    case "passed_senate":
      return 2;
    case "passed_house":
      return 1;
    case "introduced":
    default:
      return 0;
  }
}

export function emptyVoteColumns(): VoteColumn[] {
  return [
    { label: "yes", names: [] },
    { label: "no", names: [] },
    { label: "no vote", names: [] },
  ];
}

function billSummary(bill: ApiBill): string {
  // Keep enough text for the card “…more” expand; UI clamps the preview.
  if (bill.summary?.trim()) return truncateText(bill.summary, 1200);
  if (bill.latest_action?.text?.trim()) {
    return truncateText(`Latest action: ${bill.latest_action.text}`, 1200);
  }
  return "";
}

function cosponsorCountFor(bill: ApiBill): number {
  const count = bill.counts?.cosponsors;
  return typeof count === "number" && count > 0 ? count : 0;
}

/** Maps HeyHaam bill list rows → website card model (mobile presentation parity). */
export function mapBillToCard(
  bill: ApiBill,
  extras?: {
    cosponsors?: BillCardData["cosponsors"];
  },
): BillCardData {
  const chamber = (bill.origin_chamber ?? "").trim().toLowerCase();
  const votes = voteColumnsFromReps(bill.your_reps_votes);
  const viewerUserVote = parseViewerUserVoteFromUnknown(bill.viewer);
  const cosponsorCount = cosponsorCountFor(bill);
  const cosponsors = extras?.cosponsors ?? [];
  const showPlus =
    cosponsorCount > 0 &&
    (cosponsors.length === 0 || cosponsorCount > cosponsors.length);

  return {
    id: bill.bill_id,
    kind: "bill",
    title: bill.title,
    jurisdictionLabel: chamber ? `federal · ${chamber}` : "federal",
    introducer: formatMemberDisplayName(
      bill.sponsor ?? {
        bioguide_id: "",
        full_name: "",
      },
    ),
    introducerParty: bill.sponsor?.party?.code ?? null,
    introducerBioguideId: bill.sponsor?.bioguide_id?.trim() || null,
    introducerExtra:
      showPlus && cosponsors.length === 0 ? ` +${cosponsorCount}` : "",
    cosponsors,
    cosponsorCount,
    summary: billSummary(bill),
    tags: [],
    tracker: {
      stages: BILL_TRACKER_STAGES,
      currentIndex: legislativeStepIndex(bill.tracker),
    },
    votes,
    showVotes: true,
    viewerUserVote,
    comments: formatCommentCount(bill.comment_count),
  };
}

function scotusDescription(item: ApiSupremeCourtCase): string {
  const petitioner = item.petitioner?.trim();
  const respondent = item.respondent?.trim();
  if (petitioner && respondent) return `${petitioner} v. ${respondent}`;
  return "";
}

/** Maps SCOTUS case list rows → website card model. */
export function mapCaseToCard(item: ApiSupremeCourtCase): BillCardData {
  return {
    id: item.case_id,
    kind: "case",
    title: item.title,
    jurisdictionLabel: "supreme court",
    introducer: "",
    introducerParty: null,
    introducerBioguideId: null,
    introducerExtra: "",
    summary: truncateText(scotusDescription(item), 260),
    tags: [],
    votes: emptyVoteColumns(),
    // Empty yes / no / no vote boxes — no community count numbers in the name slots.
    showVotes: true,
    comments: "0",
  };
}

export function presidentialActionLabel(
  item: Pick<ApiPresidentialAction, "action_type"> | { action_type?: string | null },
): string {
  const type = (item.action_type ?? "").trim().toLowerCase().replace(/_/g, " ");
  return type || "presidential action";
}

/**
 * Strip Federal Register TOC citation noise from card copy, e.g.
 * `(Proc. 11081)`, `(EO 14414)`, `(Presidential Determination No. …)`,
 * and semicolon-separated FR tails.
 */
export function cleanPresidentialCardText(text: string): string {
  let out = text.trim();
  if (!out) return "";

  out = out.replace(
    /\s*\((?:Proc\.?|E\.?\s*O\.?|Executive Order|Presidential Determination No\.)[^)]*\)/gi,
    "",
  );
  out = out.replace(/\s*\(Presidential Determination[^)]*\)/gi, "");

  const semi = out.indexOf(";");
  if (semi !== -1) out = out.slice(0, semi);

  return out.replace(/\s+/g, " ").replace(/[;,\s]+$/g, "").trim();
}

/**
 * Maps presidential-actions list rows → website card model
 * (mobile Home → President / Exec Orders).
 */
export function mapPresidentialActionToCard(
  item: ApiPresidentialAction,
): BillCardData {
  const title = cleanPresidentialCardText(item.title) || item.title.trim();
  // Mobile: use summary when present; never invent one by copying title.
  const rawSummary = item.summary?.trim() ?? "";
  const summary = cleanPresidentialCardText(rawSummary);
  return {
    id: item.document_number,
    kind: "presidential_action",
    title,
    jurisdictionLabel: presidentialActionLabel(item),
    introducer: item.president?.trim() || "the president",
    introducerParty: null,
    introducerBioguideId: null,
    introducerExtra: "",
    summary:
      summary && summary.toLowerCase() !== title.toLowerCase()
        ? truncateText(summary, 1200)
        : "",
    tags: [],
    votes: emptyVoteColumns(),
    // List has no poll totals; boxes stay empty (same as mobile list).
    showVotes: true,
    comments: "0",
  };
}
