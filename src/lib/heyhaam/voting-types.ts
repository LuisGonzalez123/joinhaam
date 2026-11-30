export type ApiRegistrationLink = {
  state_code: string;
  state_name: string;
  election_authority?: string | null;
  registration_url: string;
  election_information_url?: string | null;
  state_portal_url?: string | null;
  supports_online_registration?: boolean | null;
  hosts_own_registration_portal?: boolean | null;
  redirects_via_vote_gov?: boolean | null;
  notes?: string | null;
};

export type RegisterToVoteStateView = {
  id: string;
  code: string;
  name: string;
  emojis: string;
  registrationUrl: string | null;
  authority: string | null;
};
