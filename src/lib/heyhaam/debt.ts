import { getDebtDeficitScreen } from "./client";
import type {
  ApiDebtLatest,
  ApiMoneyPoint,
  DebtSeriesPoint,
  FederalDebtViewModel,
} from "./debt-types";

function formatPoint(row: ApiMoneyPoint): DebtSeriesPoint | null {
  const date = (row.record_date ?? "").trim();
  if (!date) return null;
  const value = (row.value ?? row.amount ?? "").trim();
  const display = (row.display ?? "").trim() || value || "—";
  return { date, display, value: value || display };
}

function mapLatest(latest: ApiDebtLatest | null | undefined): {
  display: string;
  date: string | null;
  changePercent: number | null;
} {
  if (!latest) {
    return { display: "—", date: null, changePercent: null };
  }
  const display =
    (latest.display ?? "").trim() ||
    (latest.value ?? "").trim() ||
    "—";
  const date = (latest.record_date ?? "").trim() || null;
  const changePercent =
    typeof latest.change?.percent === "number"
      ? latest.change.percent
      : null;
  return { display, date, changePercent };
}

export async function loadFederalDebt(): Promise<FederalDebtViewModel> {
  const screen = await getDebtDeficitScreen();
  const debt = mapLatest(screen.debt?.latest);
  const deficit = mapLatest(screen.deficit?.latest);
  const debtSeries = (screen.debt?.series ?? [])
    .map(formatPoint)
    .filter((row): row is DebtSeriesPoint => row != null)
    .slice()
    .reverse();
  const deficitSeries = (screen.deficit?.series ?? [])
    .map(formatPoint)
    .filter((row): row is DebtSeriesPoint => row != null)
    .slice()
    .reverse();

  return {
    debtDisplay: debt.display,
    debtDate: debt.date,
    debtChangePercent: debt.changePercent,
    deficitDisplay: deficit.display,
    deficitDate: deficit.date,
    deficitChangePercent: deficit.changePercent,
    debtSeries,
    deficitSeries,
    commentTotal: screen.comments?.total ?? 0,
  };
}
