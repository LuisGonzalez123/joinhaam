import { getMemberBills, getMemberDetail, getMemberVotes } from "./client";
import { formatMemberDisplayName } from "./format";
import type {
  ApiMemberDetail,
  ApiMemberSponsoredBill,
  ApiMemberVote,
} from "./member-types";

export type MemberDetailCell = {
  label: string;
  value: string;
  accent?: boolean;
  href?: string;
};

export type MemberCommittee = {
  name: string;
  role?: string | null;
  subcommittees: { name: string; role?: string | null }[];
};

export type MemberLead = {
  name: string;
  role: string;
};

export type MemberDonor = {
  name: string;
  amount: string;
  industry?: string | null;
};

export type MemberElsewhereLink = {
  label: string;
  href: string;
};

export type MemberBillRow = {
  billId: string;
  displayNumber: string;
  title: string;
  /** Normalized: sponsor | cosponsor | null */
  role: string | null;
  date: string | null;
  /** Latest congressional action text when available. */
  latestAction: string | null;
};

export type MemberVoteRow = {
  voteId: string;
  position: string;
  question: string;
  result: string | null;
  date: string | null;
};

export type MemberRecordStat = {
  label: string;
  value: string;
  hint?: string | null;
};

export type MemberDetailViewModel = {
  bioguideId: string;
  /** Full feed-style label (may include party-state). */
  title: string;
  /** Shorter hero name without (party-state). */
  headline: string;
  displayName: string;
  imageUrl: string | null;
  imageAttribution: string | null;
  yourRepTag: string | null;
  partyCode: string | null;
  partyLabel: string | null;
  districtLabel: string | null;
  chamberLabel: string | null;
  /** e.g. `house · OH-5 · Republican` */
  metaLine: string | null;
  details: MemberDetailCell[];
  contactUrl: string | null;
  contactPhone: string | null;
  contactOffice: string | null;
  /** Committee assignments — mock until HeyHaam exposes them. */
  committees: MemberCommittee[];
  /** Short about blurb — mock until API/bio source exists. */
  bio: string | null;
  /** Stated focus areas — mock until curated/inferred. */
  focus: string[];
  /** Chair / co-chair roles — mock until caucus API exists. */
  leads: MemberLead[];
  /** Top donors — mock until FEC/OpenSecrets wiring. */
  topDonors: MemberDonor[];
  /** Quiet outbound links (house site, Congress.gov, X). */
  elsewhere: MemberElsewhereLink[];
  stats: { label: string; value: string }[];
};

/** UI preview until `/members/{id}/` returns committees. */
export const MOCK_MEMBER_COMMITTEES: MemberCommittee[] = [
  {
    name: "energy and commerce",
    role: "member",
    subcommittees: [
      { name: "energy", role: "chair" },
      { name: "communications and technology" },
      { name: "environment" },
    ],
  },
];

export const MOCK_MEMBER_BIO =
  "represents ohio’s 5th district. chairs the house energy subcommittee and focuses on rural broadband, energy, and northwest ohio.";

export const MOCK_MEMBER_FOCUS = [
  "rural broadband",
  "energy",
  "opioids",
  "lake erie",
  "veterans",
  "spending",
];

export const MOCK_MEMBER_LEADS: MemberLead[] = [
  { name: "energy subcommittee", role: "chair" },
  { name: "rural broadband caucus", role: "co-chair" },
  { name: "propane caucus", role: "co-chair" },
  { name: "grid innovation caucus", role: "co-chair" },
];

/** Illustrative FEC-style names for UI only — not live totals. */
export const MOCK_MEMBER_DONORS: MemberDonor[] = [
  { name: "american electric power", amount: "$48,400", industry: "utilities" },
  { name: "national rural electric cooperative", amount: "$36,500", industry: "utilities" },
  { name: "at&t", amount: "$32,000", industry: "telecom" },
  { name: "marathon petroleum", amount: "$28,750", industry: "oil & gas" },
  { name: "national association of home builders", amount: "$22,000", industry: "real estate" },
];

/** Preview X handle until member socials exist on the API. */
export const MOCK_MEMBER_X_HANDLE = "boblatta";

function websiteLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "website";
  }
}

function congressGovMemberUrl(fullName: string, bioguideId: string): string {
  const parts = fullName
    .replace(/\./g, "")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const slug =
    parts.length >= 2
      ? `${parts[0]}-${parts[parts.length - 1]}`.toLowerCase()
      : (parts[0] || bioguideId).toLowerCase();
  return `https://www.congress.gov/member/${encodeURIComponent(slug)}/${encodeURIComponent(bioguideId)}`;
}

function buildElsewhere(
  detail: ApiMemberDetail,
  website: string | null,
): MemberElsewhereLink[] {
  const links: MemberElsewhereLink[] = [];
  if (website) {
    links.push({ label: websiteLabel(website), href: website });
  }
  const name = detail.full_name?.trim();
  if (name && detail.bioguide_id) {
    links.push({
      label: "congress.gov",
      href: congressGovMemberUrl(name, detail.bioguide_id),
    });
  }
  if (MOCK_MEMBER_X_HANDLE) {
    links.push({
      label: "x",
      href: `https://x.com/${MOCK_MEMBER_X_HANDLE}`,
    });
  }
  return links;
}

export type MemberActivityViewModel = {
  bills: MemberBillRow[];
  votes: MemberVoteRow[];
  billsTotal: number | null;
  votesTotal: number | null;
  recordStrip: MemberRecordStat[];
};

function seatLabel(
  stateCode: string | null | undefined,
  district: number | null | undefined,
): string | null {
  const state = stateCode?.trim().toUpperCase();
  if (!state) return null;
  if (district == null || district === 0) return state;
  return `${state}-${district}`;
}

function partyLabel(detail: ApiMemberDetail): string | null {
  const name = detail.party?.name?.trim();
  if (name) return name;
  const code = detail.party?.code?.trim();
  return code || null;
}

function ageFromBirthYear(
  birthYear: number | null | undefined,
  now = new Date(),
): number | null {
  if (birthYear == null || birthYear < 1800) return null;
  const value = now.getUTCFullYear() - birthYear;
  if (value < 0 || value > 120) return null;
  return value;
}

function servingSinceLabel(
  termStartYear: number | null | undefined,
  now = new Date(),
): string | null {
  if (termStartYear == null || termStartYear < 1789) return null;
  const years = now.getUTCFullYear() - termStartYear;
  if (years <= 0) return String(termStartYear);
  const unit = years === 1 ? "year" : "years";
  return `${termStartYear} (${years} ${unit})`;
}

function positionLabel(raw: string | null | undefined): string {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "yea" || value === "yes" || value === "aye") return "yea";
  if (value === "nay" || value === "no") return "nay";
  if (value === "present") return "present";
  if (
    value === "not_voting" ||
    value === "no_vote" ||
    value === "not voting"
  ) {
    return "no vote";
  }
  return value || "—";
}

function headlineName(detail: ApiMemberDetail, displayName: string): string {
  const raw = (detail.full_name ?? "").trim();
  if (!raw) return displayName.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const bare = raw
    .replace(/^(rep\.|sen\.|del\.)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  const chamber = detail.chamber?.trim().toLowerCase();
  let prefix = "";
  if (chamber === "senate") prefix = "sen. ";
  else if (chamber === "house") {
    prefix = detail.is_voting_member === false ? "del. " : "rep. ";
  }
  return `${prefix}${bare}`.trim() || displayName;
}

function buildMetaLine(
  chamber: string | null,
  district: string | null,
  party: string | null,
): string | null {
  const parts = [chamber, district, party].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

export function yourRepTag(detail: ApiMemberDetail): string | null {
  if (detail.viewer?.is_my_rep !== true) return null;
  const chamber = detail.chamber?.trim().toLowerCase();
  if (chamber === "senate") return "your senator";
  if (chamber === "house") {
    if (detail.is_voting_member === false) return "your delegate";
    return "your representative";
  }
  return "your representative";
}

export function mapMemberDetail(
  detail: ApiMemberDetail,
  now = new Date(),
): MemberDetailViewModel {
  const displayName = formatMemberDisplayName({
    bioguide_id: detail.bioguide_id,
    full_name: detail.full_name,
    party: detail.party,
    state: detail.state,
    chamber: detail.chamber,
    is_voting_member: detail.is_voting_member,
  });

  const district = seatLabel(detail.state?.code, detail.district);
  const party = partyLabel(detail);
  const chamber = detail.chamber?.trim().toLowerCase() || null;

  const phone = detail.contact?.phone?.trim() || null;
  const email = detail.contact?.email?.trim() || null;
  const website = detail.contact?.website?.trim() || null;

  const details: MemberDetailCell[] = [];
  if (district) details.push({ label: "district", value: district });
  if (party) details.push({ label: "party", value: party, accent: true });
  const serving = servingSinceLabel(detail.term_start_year, now);
  if (serving) details.push({ label: "serving since", value: serving });
  const age = ageFromBirthYear(detail.birth_year, now);
  if (age != null) details.push({ label: "age", value: String(age) });
  const office = detail.contact?.office?.trim() || null;
  if (phone) {
    details.push({
      label: "phone",
      value: phone,
      href: `tel:${phone.replace(/[^\d+]/g, "")}`,
    });
  }
  if (office) {
    details.push({ label: "office", value: office });
  }
  if (website) {
    details.push({
      label: "website",
      value: websiteLabel(website),
      href: website,
    });
  }
  if (email) {
    details.push({
      label: "email",
      value: email,
      href: `mailto:${email}`,
    });
  }

  let contactUrl: string | null = null;
  if (website) contactUrl = website;
  else if (email) contactUrl = `mailto:${email}`;

  const stats: MemberDetailViewModel["stats"] = [];
  if (detail.statistics?.bills != null) {
    stats.push({ label: "bills", value: String(detail.statistics.bills) });
  }
  if (detail.statistics?.votes != null) {
    stats.push({ label: "votes", value: String(detail.statistics.votes) });
  }

  return {
    bioguideId: detail.bioguide_id,
    title: displayName === "sponsor unavailable" ? "representative" : displayName,
    headline: headlineName(detail, displayName),
    displayName,
    imageUrl: detail.image_url?.trim() || null,
    imageAttribution: detail.image_attribution?.trim() || null,
    yourRepTag: yourRepTag(detail),
    partyCode: detail.party?.code ?? null,
    partyLabel: party,
    districtLabel: district,
    chamberLabel: chamber,
    metaLine: buildMetaLine(chamber, district, party),
    details,
    contactUrl,
    contactPhone: phone,
    contactOffice: office,
    committees: MOCK_MEMBER_COMMITTEES,
    bio: MOCK_MEMBER_BIO,
    focus: MOCK_MEMBER_FOCUS,
    leads: MOCK_MEMBER_LEADS,
    topDonors: MOCK_MEMBER_DONORS,
    elsewhere: buildElsewhere(detail, website),
    stats,
  };
}

export function billRoleLabel(raw: string | null | undefined): string | null {
  const value = (raw ?? "").trim().toLowerCase();
  if (!value) return null;
  if (value.includes("co") && value.includes("sponsor")) return "cosponsor";
  if (value.includes("sponsor")) return "sponsor";
  return value;
}

export function mapMemberBill(row: ApiMemberSponsoredBill): MemberBillRow {
  return {
    billId: row.bill_id,
    displayNumber: row.display_number?.trim() || row.bill_id,
    title: row.title?.trim() || row.display_number || row.bill_id,
    role: billRoleLabel(row.role),
    date: row.latest_action?.date?.slice(0, 10) || null,
    latestAction: row.latest_action?.text?.trim() || null,
  };
}

export function mapMemberVote(row: ApiMemberVote): MemberVoteRow {
  return {
    voteId: row.vote_id,
    position: positionLabel(row.vote_position ?? row.member_vote),
    question: row.vote_question?.trim() || row.vote_id,
    result: row.vote_result?.trim() || null,
    date: row.vote_date?.slice(0, 10) || null,
  };
}

function buildRecordStrip(votes: MemberVoteRow[]): MemberRecordStat[] {
  const scored = votes.filter(
    (v) => v.position === "yea" || v.position === "nay",
  );
  if (scored.length < 5) return [];

  const yea = scored.filter((v) => v.position === "yea").length;
  const nay = scored.length - yea;
  return [
    {
      label: "yea",
      value: String(Math.round((yea / scored.length) * 100)),
      hint: `of last ${scored.length}`,
    },
    {
      label: "nay",
      value: String(Math.round((nay / scored.length) * 100)),
      hint: `of last ${scored.length}`,
    },
  ];
}

export async function loadMemberDetail(
  bioguideId: string,
): Promise<MemberDetailViewModel> {
  const detail = await getMemberDetail(bioguideId);
  return mapMemberDetail(detail);
}

export async function loadMemberActivity(
  bioguideId: string,
  options?: { listSize?: number; sampleSize?: number },
): Promise<MemberActivityViewModel> {
  const listSize = options?.listSize ?? 8;
  const sampleSize = options?.sampleSize ?? 40;

  const [billsPage, votesPage] = await Promise.all([
    getMemberBills(bioguideId, { pageSize: listSize }).catch(() => null),
    getMemberVotes(bioguideId, { pageSize: sampleSize }).catch(() => null),
  ]);

  const bills = (billsPage?.results ?? []).map(mapMemberBill);
  const allVotes = (votesPage?.results ?? []).map(mapMemberVote);
  const billsTotal = billsPage?.pagination?.count ?? null;
  const votesTotal = votesPage?.pagination?.count ?? null;

  return {
    bills,
    votes: allVotes.slice(0, listSize),
    billsTotal,
    votesTotal,
    recordStrip: buildRecordStrip(allVotes),
  };
}
