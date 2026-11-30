import type { Metadata } from "next";
import { Suspense } from "react";
import {
  FederalBudgetError,
  FederalBudgetView,
} from "@/components/budget/FederalBudgetView";
import { AppPageShell } from "@/components/home/AppPageShell";
import { loadFederalBudget } from "@/lib/heyhaam/budget";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `federal budget · ${siteConfig.name}`,
  description: "see how federal spending breaks down by major function.",
  alternates: { canonical: "/budget" },
};

async function BudgetBody() {
  try {
    const budget = await loadFederalBudget();
    return (
      <AppPageShell>
        <FederalBudgetView budget={budget} />
      </AppPageShell>
    );
  } catch {
    return (
      <AppPageShell>
        <FederalBudgetError />
      </AppPageShell>
    );
  }
}

export default function BudgetPage() {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <BudgetBody />
    </Suspense>
  );
}
