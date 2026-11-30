import { getBillDetailScreen, getBillSummaries } from "./client";
import {
  formatCommentCount,
  formatMemberDisplayName,
  stripHtmlToPlainText,
} from "./format";
import { legislativeStepIndex } from "./mappers";
import { getHeyHaamAccessToken } from "./server-auth";
import type {
  ApiBillDetailScreen,
  ApiBillSummary,
  ApiBillVote,
  ApiCosponsor,
} from "./types";
import {
  BILL_TRACKER_STAGES,
  type ViewerUserVote,
  type VoteColumn,
} from "@/lib/home-mock";
import { parseViewerUserVoteFromUnknown } from "@/lib/heyhaam/viewer-vote";
import {
  voteColumnsFromReps,
  yourRepCardsFromVotes,
} from "./your-reps";

export type BillDetailViewModel = {
  billId: string;
  title: string;
  displayNumber: string;
  chamberLabel: string;
  jurisdictionLabel: string;
  sponsorName: string;
  sponsorParty: string | null;
  sponsorBioguideId: string | null;
  policyArea: string | null;
  overview: string;
  latestAction: string | null;
  latestActionDate: string | null;
  tracker: {
    stages: readonly string[];
    currentIndex: number;
    status: string | null;
  };
  timeline: {
    key: string;
    label: string;
    date: string | null;
    state: string;
  }[];
  commentsLabel: string;
  commentTotal: number;
  vote: {
    question: string | null;
    result: string | null;
    date: string | null;
    yea: number;
    nay: number;
    present: number;
    notVoting: number;
    byParty: { party: string; yea: number; nay: number; notVoting: number }[];
  } | null;
  yourReps: {
    name: string;
    party: string | null;
    imageUrl: string | null;
    position: string;
    bioguideId: string | null;
  }[];
  /** Yes / no / no vote columns with short rep names from `your_reps_votes`. */
  repVotes: VoteColumn[];
  viewerUserVote: ViewerUserVote | null;
  cosponsors: {
    name: string;
    party: string | null;
    date: string | null;
    bioguideId: string | null;
  }[];
  cosponsorTotal: number;
  committees: { name: string; chamber: string | null; relationship: string | null }[];
  actions: { date: string | null; text: string; source: string | null }[];
  /** Top donors — mock until OpenSecrets/FEC bill money wiring. */
  topDonors: { name: string; amount: string; industry: string | null }[];
};

/** Illustrative industry totals for UI only — not live bill money. */
export const MOCK_BILL_DONORS: BillDetailViewModel["topDonors"] = [
  { name: "nuclear energy institute", amount: "$41,200", industry: "energy" },
  { name: "edison electric institute", amount: "$33,800", industry: "utilities" },
  { name: "general electric", amount: "$27,500", industry: "manufacturing" },
  { name: "southern company", amount: "$24,100", industry: "utilities" },
  { name: "bwxt technologies", amount: "$18,750", industry: "defense" },
];

function overviewText(
  screen: ApiBillDetailScreen,
  summaries: ApiBillSummary[],
): string {
  for (const summary of summaries) {
    const plain = stripHtmlToPlainText(summary.summary_text ?? "");
    if (plain) return plain;
  }
  if (screen.bill.summary?.trim()) return screen.bill.summary.trim();
  if (screen.bill.latest_action?.text?.trim()) {
    return `latest action: ${screen.bill.latest_action.text.trim()}`;
  }
  return "no overview available yet.";
}

function mapVote(vote: ApiBillVote | undefined): BillDetailViewModel["vote"] {
  if (!vote) return null;
  const byParty = Object.entries(vote.by_party ?? {}).map(([party, row]) => ({
    party,
    yea: row.yea ?? 0,
    nay: row.nay ?? 0,
    notVoting: row.not_voting ?? 0,
  }));
  return {
    question: vote.vote_question ?? null,
    result: vote.vote_result ?? null,
    date: vote.vote_date ?? null,
    yea: vote.yea_count ?? 0,
    nay: vote.nay_count ?? 0,
    present: vote.present_count ?? 0,
    notVoting: vote.not_voting_count ?? 0,
    byParty,
  };
}

function mapCosponsors(rows: ApiCosponsor[]) {
  return rows.map((row) => ({
    name: formatMemberDisplayName(row.member),
    party: row.member.party?.code ?? null,
    date: row.sponsorship_date ?? null,
    bioguideId: row.member.bioguide_id?.trim() || null,
  }));
}

export function mapBillDetail(
  screen: ApiBillDetailScreen,
  summaries: ApiBillSummary[] = [],
): BillDetailViewModel {
  const bill = screen.bill;
  const chamber = (bill.origin_chamber ?? "").trim().toLowerCase();
  const commentTotal =
    screen.comments.total ?? bill.comment_count ?? 0;

  return {
    billId: bill.bill_id,
    title: bill.title,
    displayNumber: bill.display_number,
    chamberLabel: chamber || "federal",
    jurisdictionLabel: chamber ? `federal · ${chamber}` : "federal",
    sponsorName: formatMemberDisplayName(
      bill.sponsor ?? { bioguide_id: "", full_name: "" },
    ),
    sponsorParty: bill.sponsor?.party?.code ?? null,
    sponsorBioguideId: bill.sponsor?.bioguide_id?.trim() || null,
    policyArea: bill.policy_area?.name ?? null,
    overview: overviewText(screen, summaries),
    latestAction: bill.latest_action?.text ?? null,
    latestActionDate: bill.latest_action?.date ?? null,
    tracker: {
      stages: BILL_TRACKER_STAGES,
      currentIndex: legislativeStepIndex(bill.tracker),
      status: bill.tracker?.status ?? null,
    },
    timeline: screen.timeline.map((step) => ({
      key: step.key,
      label: step.label,
      date: step.date ?? null,
      state: step.state,
    })),
    commentsLabel: formatCommentCount(commentTotal),
    commentTotal,
    vote: mapVote(screen.votes.results[0]),
    yourReps: yourRepCardsFromVotes(screen.your_reps_votes),
    repVotes: voteColumnsFromReps(screen.your_reps_votes),
    viewerUserVote: parseViewerUserVoteFromUnknown(
      screen.viewer ?? screen.bill.viewer,
    ),
    cosponsors: mapCosponsors(screen.cosponsors.results.slice(0, 24)),
    cosponsorTotal:
      bill.counts?.cosponsors ?? screen.cosponsors.pagination.count ?? screen.cosponsors.results.length,
    committees: screen.committees.results.map((row) => ({
      name: row.committee.name,
      chamber: row.committee.chamber ?? null,
      relationship: row.relationship_type ?? null,
    })),
    actions: screen.actions.results.slice(0, 8).map((row) => ({
      date: row.action_date ?? null,
      text: row.text ?? "",
      source: row.source_system_name ?? null,
    })),
    topDonors: MOCK_BILL_DONORS,
  };
}

export async function loadBillDetail(
  billId: string,
): Promise<BillDetailViewModel> {
  const accessToken = await getHeyHaamAccessToken();
  const [screen, summariesPage] = await Promise.all([
    getBillDetailScreen(billId, { accessToken }),
    getBillSummaries(billId).catch(() => ({
      results: [] as ApiBillSummary[],
      pagination: { has_more: false },
    })),
  ]);
  if (process.env.NODE_ENV === "development") {
    console.info(
      "[bill-detail]",
      billId,
      "authed=",
      Boolean(accessToken),
      "your_reps=",
      screen.your_reps_votes?.length ?? 0,
    );
  }
  return mapBillDetail(screen, summariesPage.results);
}
