export type VoteColumn = {
  label: "yes" | "no" | "no vote";
  names: string[];
  includesYou?: boolean;
};

export type BillTrackerData = {
  stages: readonly string[];
  currentIndex: number;
};

/** Citizen position from `viewer.user_vote` (`yea` / `nay` / `no_vote`). */
export type ViewerUserVote = "yea" | "nay" | "no_vote";

export type BillCardData = {
  id: string;
  kind?: "bill" | "case" | "presidential_action";
  title: string;
  jurisdictionLabel?: string;
  introducer: string;
  introducerParty?: string | null;
  /** Bioguide id when introducer is a congress member (enables /members link). */
  introducerBioguideId?: string | null;
  introducerExtra: string;
  /** Cosponsor names for the second sponsor line (mobile feed parity). */
  cosponsors?: {
    name: string;
    party: string | null;
    bioguideId: string | null;
  }[];
  /** Total cosponsor count for `+N` when names are truncated or missing. */
  cosponsorCount?: number;
  summary: string;
  tags: string[];
  tracker?: BillTrackerData;
  votes: VoteColumn[];
  /** Always true for legislative bills (mobile list parity). */
  showVotes?: boolean;
  /** Seed selection for vote columns. */
  viewerUserVote?: ViewerUserVote | null;
  feedback?: string;
  feedbackTone?: "agree" | "disagree";
  comments: string;
};

export const BILL_TRACKER_STAGES = [
  "introduced",
  "house",
  "senate",
  "president",
  "law",
] as const;

export const feedTabs = [
  "following",
  "president",
  // "social media",
  "house",
  "senate",
  "supreme court",
] as const;

export type FeedTab = (typeof feedTabs)[number];

export const LIVE_FEED_TABS: FeedTab[] = [
  "president",
  "house",
  "senate",
  "supreme court",
];

export function isFeedTab(value: string | undefined | null): value is FeedTab {
  return !!value && (feedTabs as readonly string[]).includes(value);
}

export function parseFeedTab(value: string | undefined | null): FeedTab {
  if (!value) return "house";
  const normalized = value.replace(/-/g, " ").trim().toLowerCase();
  if (isFeedTab(normalized)) return normalized;
  return "house";
}

export function feedTabToQuery(tab: FeedTab): string {
  return tab.replace(/\s+/g, "-");
}

export const sidebarNav: {
  id: string;
  label: string;
  /** Matches mobile bottom nav: house / menu (launcher) / clipboard (FYP). */
  icon: "house" | "menu" | "clipboard";
  href?: string;
  disabled?: boolean;
}[] = [
  { id: "home", label: "home", icon: "house", href: "/" },
  { id: "launcher", label: "launcher", icon: "menu", href: "/launcher" },
  { id: "fyp", label: "for you", icon: "clipboard", href: "/for-you" },
];

export const quickStats = [
  { value: "12", label: "bills voted this week", tone: "green" },
  { value: "3", label: "reps you follow", tone: "brand" },
  { value: "8", label: "trending: bitcoin act", tone: "accent" },
] as const;

export const trendingItems = [
  { category: "economy", title: "bitcoin act of 2024" },
  { category: "housing", title: "affordable housing reform" },
  { category: "tech", title: "ai regulation & ethics" },
  { category: "climate", title: "clean energy jobs initiative" },
  { category: "health", title: "veterans care expansion" },
] as const;

/** Mock cards for tabs not yet wired to HeyHaam. */
export const bills: BillCardData[] = [
  {
    id: "take-it-down",
    kind: "bill",
    title: "take it down act",
    introducer: "sen. ted cruz (r-tx)",
    introducerParty: "R",
    introducerExtra: " +1",
    summary:
      "criminalizes non-consensual intimate images including ai-generated deepfakes, requiring",
    tags: [],
    votes: [
      { label: "yes", names: ["sen. schumer"], includesYou: true },
      { label: "no", names: ["rep. suozzi"] },
      { label: "no vote", names: ["sen. gillibrand"] },
    ],
    showVotes: true,
    feedback: "you agree with sen. schumer",
    feedbackTone: "agree",
    comments: "8.2k",
  },
  {
    id: "reins",
    kind: "bill",
    title: "reins act",
    introducer: "rep. kat cammack (r-fl)",
    introducerParty: "R",
    introducerExtra: " +4",
    summary:
      "requires congressional approval for any new federal regulation with an annual economic",
    tags: [],
    votes: [
      { label: "yes", names: ["rep. suozzi"] },
      { label: "no", names: ["sen. gillibrand"], includesYou: true },
      { label: "no vote", names: ["sen. schumer"] },
    ],
    showVotes: true,
    feedback: "you disagree with rep. suozzi",
    feedbackTone: "disagree",
    comments: "3.2k",
  },
];
