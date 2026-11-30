export type ApiMoneyPoint = {
  record_date?: string | null;
  value?: string | null;
  amount?: string | null;
  display?: string | null;
};

export type ApiDebtChange = {
  percent?: number | null;
  absolute?: string | null;
  display?: string | null;
};

export type ApiDebtLatest = {
  record_date?: string | null;
  value?: string | null;
  display?: string | null;
  change?: ApiDebtChange | null;
};

export type ApiDebtDeficitScreen = {
  debt?: {
    latest?: ApiDebtLatest | null;
    series?: ApiMoneyPoint[] | null;
  } | null;
  deficit?: {
    latest?: ApiDebtLatest | null;
    series?: ApiMoneyPoint[] | null;
  } | null;
  comments?: {
    total?: number | null;
    results?: unknown[];
  } | null;
};

export type DebtSeriesPoint = {
  date: string;
  display: string;
  value: string;
};

export type FederalDebtViewModel = {
  debtDisplay: string;
  debtDate: string | null;
  debtChangePercent: number | null;
  deficitDisplay: string;
  deficitDate: string | null;
  deficitChangePercent: number | null;
  debtSeries: DebtSeriesPoint[];
  deficitSeries: DebtSeriesPoint[];
  commentTotal: number;
};
