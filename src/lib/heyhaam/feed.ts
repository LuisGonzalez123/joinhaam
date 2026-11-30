import { bills as mockBills, type BillCardData, type FeedTab } from "@/lib/home-mock";
import {
  getAppConfig,
  getBillDetailScreen,
  getBills,
  getPresidentialActions,
  getSupremeCourtCases,
} from "./client";
import { formatMemberDisplayName } from "./format";
import {
  mapBillToCard,
  mapCaseToCard,
  mapPresidentialActionToCard,
} from "./mappers";
import { getHeyHaamAccessToken } from "./server-auth";
import type { ApiBill } from "./types";

export type FeedResult = {
  items: BillCardData[];
  source: "live" | "mock";
  error?: string;
};

const REP_VOTE_CONCURRENCY = 4;
const REP_VOTE_PREFETCH_LIMIT = 16;

/** Hide house/senate simple resolutions (e.g. HRES 1650) from cards. */
function isHiddenBill(bill: ApiBill): boolean {
  const type = String(bill.bill_type ?? "").toUpperCase();
  const number = String(bill.bill_number ?? "");
  const id = String(bill.bill_id ?? "").toUpperCase();
  const display = String(bill.display_number ?? "").toUpperCase();

  if (type === "HRES" || type === "SRES") return true;
  if (id.includes("HRES-1650") || display.includes("HRES 1650")) return true;
  if (type === "HRES" && number === "1650") return true;
  return false;
}

type BillCardExtras = {
  cosponsors?: BillCardData["cosponsors"];
};

/**
 * List rows omit `your_reps_votes`; mobile prefetches bill-detail for names.
 * Enrich a capped page with limited concurrency so feed cards show reps.
 */
async function enrichBillsForCards(
  bills: ApiBill[],
  accessToken: string | null,
): Promise<{
  bills: ApiBill[];
  extras: Map<string, BillCardExtras>;
}> {
  const extras = new Map<string, BillCardExtras>();
  const enriched = bills.map((bill) => ({ ...bill }));
  // Cosponsors can load anonymously; rep names need a signed-in viewer with district.
  const missing = enriched.slice(0, REP_VOTE_PREFETCH_LIMIT);

  if (missing.length === 0) {
    return { bills: enriched, extras };
  }

  let next = 0;
  async function worker() {
    while (next < missing.length) {
      const index = next++;
      const bill = missing[index];
      if (!bill) return;
      try {
        const screen = await getBillDetailScreen(bill.bill_id, { accessToken });
        const target = enriched.find((row) => row.bill_id === bill.bill_id);
        if (target) {
          target.your_reps_votes = screen.your_reps_votes ?? [];
          if (screen.viewer != null) {
            target.viewer = screen.viewer;
          }
          if (!target.counts?.cosponsors && screen.bill.counts?.cosponsors) {
            target.counts = {
              ...(target.counts ?? {}),
              cosponsors: screen.bill.counts.cosponsors,
            };
          }
        }
        const cosponsors = (screen.cosponsors.results ?? []).slice(0, 12).map((row) => ({
          name: formatMemberDisplayName(row.member),
          party: row.member.party?.code ?? null,
          bioguideId: row.member.bioguide_id?.trim() || null,
        }));
        if (cosponsors.length > 0) {
          extras.set(bill.bill_id, { cosponsors });
        }
      } catch {
        // Keep the card; vote boxes stay empty if detail prefetch fails.
      }
    }
  }

  const workers = Math.min(REP_VOTE_CONCURRENCY, missing.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return { bills: enriched, extras };
}

export async function loadFeedForTab(tab: FeedTab): Promise<FeedResult> {
  try {
    if (tab === "house" || tab === "senate") {
      const config = await getAppConfig();
      const chamber = tab === "house" ? "House" : "Senate";
      const [page, accessToken] = await Promise.all([
        getBills({
          congress: config.congress.current,
          chamber,
          pageSize: 30,
        }),
        getHeyHaamAccessToken(),
      ]);
      const visible = page.results.filter((bill) => !isHiddenBill(bill));
      const { bills, extras } = await enrichBillsForCards(visible, accessToken);
      const items = bills.map((bill) =>
        mapBillToCard(bill, extras.get(bill.bill_id)),
      );
      return {
        items,
        source: "live",
      };
    }

    if (tab === "supreme court") {
      const page = await getSupremeCourtCases({ pageSize: 20 });
      return {
        items: page.results.map(mapCaseToCard),
        source: "live",
      };
    }

    if (tab === "president") {
      // Same source as mobile Home → President / Exec Orders.
      // Skip FR "notice" rows (e.g. "Notice of November 3, 2026") — not card content.
      const page = await getPresidentialActions({ pageSize: 30 });
      const items = page.results
        .filter((row) => {
          const type = (row.action_type ?? "").trim().toLowerCase();
          return type !== "notice";
        })
        .slice(0, 20)
        .map(mapPresidentialActionToCard);
      return {
        items,
        source: "live",
      };
    }

    return { items: mockBills, source: "mock" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load feed";
    return {
      items: tab === "following" ? mockBills : [],
      source: "mock",
      error: message,
    };
  }
}
