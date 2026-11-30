import { formatMemberDisplayName, formatVoteColumnName } from "./format";
import type { ApiYourRepVote } from "./types";
import type { VoteColumn } from "@/lib/home-mock";

function emptyVoteColumns(): VoteColumn[] {
  return [
    { label: "yes", names: [] },
    { label: "no", names: [] },
    { label: "no vote", names: [] },
  ];
}

function columnForRepPosition(
  votePosition: string | null | undefined,
): VoteColumn["label"] | null {
  switch ((votePosition ?? "").trim().toLowerCase()) {
    case "yea":
    case "yes":
      return "yes";
    case "nay":
    case "no":
      return "no";
    case "present":
    case "not_voting":
    case "no_vote":
    case "nv":
      return "no vote";
    default:
      return null;
  }
}

/** Map `your_reps_votes` into YES / NO / NO VOTE column names (mobile parity). */
export function voteColumnsFromReps(
  rows: ApiYourRepVote[] | null | undefined,
): VoteColumn[] {
  const columns = emptyVoteColumns();
  if (!rows?.length) return columns;

  for (const row of rows) {
    const position = row.vote_position ?? row.member_vote;
    const label = columnForRepPosition(position);
    if (!label) continue;
    const name = formatVoteColumnName(
      row.member.full_name,
      row.member.last_name,
      row.member.chamber ?? row.chamber,
      row.member.is_voting_member,
    );
    if (!name) continue;
    const column = columns.find((c) => c.label === label);
    column?.names.push(name);
  }

  return columns;
}

export type YourRepCard = {
  name: string;
  party: string | null;
  imageUrl: string | null;
  position: string;
  bioguideId: string | null;
};

/** Map `your_reps_votes` into detail-page party cards. */
export function yourRepCardsFromVotes(
  rows: ApiYourRepVote[] | null | undefined,
): YourRepCard[] {
  if (!rows?.length) return [];
  return rows.map((row) => ({
    name: formatMemberDisplayName(row.member),
    party: row.member.party?.code ?? null,
    imageUrl: row.member.image_url?.trim() || null,
    position: (row.vote_position ?? row.member_vote ?? "unknown")
      .trim()
      .toLowerCase(),
    bioguideId: row.member.bioguide_id?.trim() || null,
  }));
}

export function hasRepNames(columns: VoteColumn[]) {
  return columns.some((col) => col.names.length > 0);
}
