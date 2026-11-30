import { getRegistrationLinks } from "./client";
import { REGISTER_TO_VOTE_STATES } from "./voting-states";
import type { RegisterToVoteStateView } from "./voting-types";

/** Merge local state seed with HeyHaam registration URLs. */
export async function loadRegisterToVoteStates(): Promise<
  RegisterToVoteStateView[]
> {
  const page = await getRegistrationLinks({ pageSize: 60 });
  const byCode = new Map(
    page.results.map((row) => [row.state_code.trim().toUpperCase(), row]),
  );

  return REGISTER_TO_VOTE_STATES.map((state) => {
    const code = state.id.toUpperCase();
    const link = byCode.get(code);
    return {
      id: state.id,
      code,
      name: state.name,
      emojis: state.emojis,
      registrationUrl: link?.registration_url?.trim() || null,
      authority: link?.election_authority?.trim() || null,
    };
  });
}
