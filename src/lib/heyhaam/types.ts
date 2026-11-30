export type ApiParty = {
  code: string;
  name: string;
};

export type ApiState = {
  code: string;
  name: string;
};

export type ApiSponsor = {
  bioguide_id: string;
  full_name: string;
  first_name?: string | null;
  last_name?: string | null;
  party?: ApiParty | null;
  state?: ApiState | null;
  district?: number | null;
  chamber?: string | null;
  image_url?: string | null;
  is_voting_member?: boolean | null;
};

export type ApiBillTracker = {
  current_step?: string | null;
  status?: string | null;
  introduced_at?: string | null;
  passed_house_at?: string | null;
  passed_senate_at?: string | null;
  to_president_at?: string | null;
  became_law_at?: string | null;
};

export type ApiLatestAction = {
  date?: string | null;
  text?: string | null;
};

export type ApiYourRepVote = {
  member: ApiSponsor;
  vote_id: string;
  vote_date?: string | null;
  chamber?: string | null;
  roll_number?: number | null;
  vote_position?: string | null;
  member_vote?: string | null;
};

export type ApiBillCounts = {
  actions?: number | null;
  cosponsors?: number | null;
  committees?: number | null;
  subjects?: number | null;
  amendments?: number | null;
  related_bills?: number | null;
  text_versions?: number | null;
  summaries?: number | null;
  votes?: number | null;
};

export type ApiBill = {
  bill_id: string;
  congress: number;
  bill_type: string;
  bill_number: string;
  display_number: string;
  title: string;
  origin_chamber?: string | null;
  tracker?: ApiBillTracker | null;
  latest_action?: ApiLatestAction | null;
  summary?: string | null;
  sponsor?: ApiSponsor | null;
  policy_area?: {
    policy_area_id?: string | null;
    name?: string | null;
  } | null;
  counts?: ApiBillCounts | null;
  legislation_url?: string | null;
  comment_count?: number | null;
  your_reps_votes?: ApiYourRepVote[] | null;
  viewer?: unknown;
};

export type ApiTimelineStep = {
  key: string;
  label: string;
  date?: string | null;
  state: "complete" | "current" | "pending" | string;
};

export type ApiBillAction = {
  action_id: string;
  action_date?: string | null;
  text?: string | null;
  type?: string | null;
  source_system_name?: string | null;
};

export type ApiCosponsor = {
  member: ApiSponsor;
  sponsorship_date?: string | null;
  is_original_cosponsor?: boolean | null;
};

export type ApiCommitteeRef = {
  committee: {
    system_code?: string;
    name: string;
    chamber?: string | null;
    committee_type?: string | null;
  };
  relationship_type?: string | null;
  first_activity_date?: string | null;
};

export type ApiPartyVoteBreakdown = {
  yea?: number;
  nay?: number;
  present?: number;
  not_voting?: number;
  total?: number;
};

export type ApiBillVote = {
  vote_id: string;
  chamber?: string | null;
  vote_date?: string | null;
  vote_question?: string | null;
  vote_result?: string | null;
  yea_count?: number | null;
  nay_count?: number | null;
  present_count?: number | null;
  not_voting_count?: number | null;
  by_party?: Record<string, ApiPartyVoteBreakdown> | null;
};

export type ApiRelatedBill = {
  bill: ApiBill;
  relationship_type?: string | null;
  identified_by?: string | null;
};

export type ApiBillSummary = {
  version_code?: string | null;
  action_desc?: string | null;
  action_date?: string | null;
  summary_text?: string | null;
};

export type ApiBillDetailScreen = {
  bill: ApiBill;
  timeline: ApiTimelineStep[];
  actions: ApiPage<ApiBillAction>;
  cosponsors: ApiPage<ApiCosponsor>;
  committees: ApiPage<ApiCommitteeRef>;
  votes: ApiPage<ApiBillVote>;
  related_bills: ApiPage<ApiRelatedBill>;
  your_reps_votes: ApiYourRepVote[];
  comments: { total?: number; results?: unknown[] };
  viewer?: unknown;
  bill_text_body?: {
    available?: boolean;
    reason?: string | null;
    text?: string | null;
  };
};

export type ApiCommunityVotes = {
  user_vote?: string | null;
  yes_count: number;
  no_count: number;
  no_vote_count: number;
};

export type ApiSupremeCourtCase = {
  case_id: string;
  title: string;
  term?: string | null;
  docket_number?: string | null;
  citation?: string | null;
  decision_date?: string | null;
  argument_date?: string | null;
  petitioner?: string | null;
  respondent?: string | null;
  status?: string | null;
  community_votes?: ApiCommunityVotes | null;
  viewer?: unknown;
};

/** `GET /presidential-actions/` list row (mobile Exec Orders / President tab). */
export type ApiPresidentialAction = {
  document_number: string;
  title: string;
  action_type?: string | null;
  subtype?: string | null;
  executive_order_number?: string | null;
  proclamation_number?: string | null;
  citation?: string | null;
  publication_date?: string | null;
  signing_date?: string | null;
  summary?: string | null;
  president?: string | null;
  viewer?: unknown;
};

export type ApiPage<T> = {
  results: T[];
  pagination: {
    next_cursor?: string | null;
    has_more: boolean;
    count?: number;
  };
};

export type ApiAppConfig = {
  congress: {
    current: number;
    session: number;
  };
};
