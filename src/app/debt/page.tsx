import type { Metadata } from "next";
import { AppPageShell } from "@/components/home/AppPageShell";
import {
  FederalDebtError,
  FederalDebtView,
} from "@/components/debt/FederalDebtView";
import { loadFederalDebt } from "@/lib/heyhaam/debt";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `national debt · ${siteConfig.name}`,
  description: "national debt and deficit on haam.",
  alternates: { canonical: "/debt" },
};

export default async function DebtPage() {
  try {
    const debt = await loadFederalDebt();
    return (
      <AppPageShell>
        <FederalDebtView debt={debt} />
      </AppPageShell>
    );
  } catch {
    return (
      <AppPageShell>
        <FederalDebtError />
      </AppPageShell>
    );
  }
}
