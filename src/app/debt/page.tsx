import type { Metadata } from "next";
import { Suspense } from "react";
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

async function DebtBody() {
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

export default function DebtPage() {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <DebtBody />
    </Suspense>
  );
}
