import { getBudgetBreakdown, getBudgetPeriods } from "./client";
import type {
  ApiBudgetCategory,
  BudgetCategoryView,
  FederalBudgetViewModel,
} from "./budget-types";

const PASTEL_FILLS = [
  "#fff3d6",
  "#ffe4e4",
  "#e4f0ff",
  "#e4f7ea",
  "#e7f6f3",
  "#ffeed9",
  "#e6f7f5",
  "#f5f5f5",
];

const CHART_COLORS = [
  "#5ab8a6",
  "#5d95ff",
  "#e53935",
  "#f5a623",
  "#7c6cf0",
  "#19a848",
  "#ff6a6a",
  "#3d8bfd",
  "#c47b2c",
  "#6b7280",
];

const EMOJI_BY_CODE: Record<string, string> = {
  "050": "🪖",
  "150": "🌍",
  "250": "🔬",
  "270": "⚡",
  "300": "🌿",
  "350": "🌾",
  "370": "🏠",
  "400": "🚗",
  "450": "🏘️",
  "500": "🎓",
  "550": "🏥",
  "570": "🏥",
  "600": "🤝",
  "650": "👴",
  "700": "🎖️",
  "750": "⚖️",
  "800": "🏛️",
  "900": "💰",
  "920": "📋",
  "950": "📉",
};

const FILL_BY_CODE: Record<string, string> = {
  "050": "#ffe4e4",
  "500": "#fff3d6",
  "550": "#e4f7ea",
  "570": "#e4f7ea",
  "650": "#e4f0ff",
  "600": "#e4f0ff",
  "700": "#ffeed9",
  "400": "#e6f7f5",
  "150": "#e7f6f3",
};

const PREVIEW_COUNT = 4;

function emojiFor(code: string | null | undefined, name: string) {
  const byCode = code ? EMOJI_BY_CODE[code.trim()] : undefined;
  if (byCode) return byCode;
  const n = name.toLowerCase();
  if (n.includes("social security")) return "👴";
  if (n.includes("medicare") || n.includes("health")) return "🏥";
  if (n.includes("defense") || n.includes("military")) return "🪖";
  if (n.includes("education")) return "🎓";
  if (n.includes("veteran")) return "🎖️";
  if (n.includes("income") || n.includes("security")) return "🤝";
  if (n.includes("transport")) return "🚗";
  if (n.includes("international")) return "🌍";
  if (n.includes("energy")) return "⚡";
  if (n.includes("agriculture")) return "🌾";
  if (n.includes("justice")) return "⚖️";
  if (n.includes("interest") || n.includes("debt")) return "💰";
  if (n.includes("science") || n.includes("space")) return "🔬";
  if (n.includes("natural") || n.includes("environment")) return "🌿";
  if (n.includes("housing") || n.includes("commerce")) return "🏠";
  if (n.includes("government")) return "🏛️";
  return "📊";
}

function fillFor(code: string | null | undefined, index: number) {
  if (code && FILL_BY_CODE[code.trim()]) return FILL_BY_CODE[code.trim()];
  return PASTEL_FILLS[Math.abs(index) % PASTEL_FILLS.length];
}

function formatPercent(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return "";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}% of the total budget`;
}

function formatPeriodLabel(fiscalYear: number, endDate?: string | null) {
  if (endDate) {
    return `fy ${fiscalYear} · as of ${endDate}`;
  }
  return `fy ${fiscalYear}`;
}

function mapCategory(row: ApiBudgetCategory, index: number): BudgetCategoryView {
  const code = row.code?.trim() || null;
  return {
    id: row.id,
    name: row.name,
    code,
    display: row.display,
    percentLabel: formatPercent(row.percent_of_total),
    emoji: emojiFor(code, row.name),
    fill: fillFor(code, index),
    chartColor: CHART_COLORS[index % CHART_COLORS.length],
  };
}

/** Load top-level federal budget functions for the latest period. */
export async function loadFederalBudget(): Promise<FederalBudgetViewModel> {
  const periods = await getBudgetPeriods({ order: "asc" });
  const latest = periods.results.at(-1) ?? null;

  const breakdown = await getBudgetBreakdown({
    nodeType: "budget_function",
    fiscalYear: latest?.fiscal_year,
    timeGrain: latest?.time_grain ?? undefined,
    timeValue: latest?.time_value ?? undefined,
  });

  const categories = (breakdown.categories ?? []).map(mapCategory);
  const fiscalYear =
    breakdown.period?.fiscal_year ?? latest?.fiscal_year ?? new Date().getFullYear();

  return {
    fiscalYear,
    periodLabel: formatPeriodLabel(
      fiscalYear,
      breakdown.period?.end_date ?? latest?.end_date,
    ),
    totalDisplay: breakdown.total?.display ?? "$—",
    categories,
    preview: categories.slice(0, PREVIEW_COUNT),
    hasMore: categories.length > PREVIEW_COUNT,
  };
}
