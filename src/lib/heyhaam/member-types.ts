import type { ApiParty, ApiState } from "./types";

export type ApiMemberContact = {
  phone?: string | null;
  office?: string | null;
  website?: string | null;
  email?: string | null;
};

export type ApiMemberStatistics = {
  bills?: number | null;
  votes?: number | null;
};

export type ApiMemberViewer = {
  is_following?: boolean | null;
  user_vote?: string | null;
  is_my_rep?: boolean | null;
  my_rating?: number | null;
};

export type ApiMemberDetail = {
  bioguide_id: string;
  full_name: string;
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
  suffix?: string | null;
  party?: ApiParty | null;
  state?: ApiState | null;
  district?: number | null;
  image_url?: string | null;
  congress?: number | null;
  is_most_recent?: boolean | null;
  is_voting_member?: boolean | null;
  chamber?: string | null;
  birth_year?: number | null;
  image_attribution?: string | null;
  term_start_year?: number | null;
  contact?: ApiMemberContact | null;
  statistics?: ApiMemberStatistics | null;
  viewer?: ApiMemberViewer | null;
  comment_count?: number | null;
};

export type ApiMemberSponsoredBill = {
  bill_id: string;
  congress: number;
  bill_type: string;
  bill_number: string;
  display_number: string;
  title: string;
  origin_chamber?: string | null;
  role?: string | null;
  latest_action?: { date?: string | null; text?: string | null } | null;
};

export type ApiMemberVote = {
  vote_id: string;
  congress: number;
  session?: number | null;
  chamber?: string | null;
  roll_number?: number | null;
  vote_date?: string | null;
  vote_question?: string | null;
  vote_type?: string | null;
  vote_result?: string | null;
  vote_position?: string | null;
  member_vote?: string | null;
};
