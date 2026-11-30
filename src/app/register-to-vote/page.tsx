import type { Metadata } from "next";
import { AppPageShell } from "@/components/home/AppPageShell";
import {
  RegisterToVoteError,
  RegisterToVoteView,
} from "@/components/voting/RegisterToVoteView";
import { loadRegisterToVoteStates } from "@/lib/heyhaam/voting";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `register to vote · ${siteConfig.name}`,
  description: "pick your state and open official voter registration.",
  alternates: { canonical: "/register-to-vote" },
};

export default async function RegisterToVotePage() {
  try {
    const states = await loadRegisterToVoteStates();
    return (
      <AppPageShell>
        <RegisterToVoteView states={states} />
      </AppPageShell>
    );
  } catch {
    return (
      <AppPageShell>
        <RegisterToVoteError />
      </AppPageShell>
    );
  }
}