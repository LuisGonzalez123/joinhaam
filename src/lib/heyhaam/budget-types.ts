export type ApiBudgetMoney = {
  amount: string;
  display: string;
};

export type ApiBudgetPeriod = {
  fiscal_year: number;
  time_grain?: string | null;
  time_value?: number | null;
  end_date?: string | null;
  total?: ApiBudgetMoney | null;
};

export type ApiBudgetCategory = {
  rank?: number | null;
  id: string;
  name: string;
  code?: string | null;
  amount: string;
  display: string;
  percent_of_total?: number | null;
  node_type?: string | null;
};

export type ApiBudgetBreakdown = {
  period: ApiBudgetPeriod;
  node_type: string;
  data_available?: boolean | null;
  total: ApiBudgetMoney;
  categories: ApiBudgetCategory[];
};

export type ApiBudgetPeriodsResponse = {
  results: ApiBudgetPeriod[];
  viewer?: unknown;
};

export type BudgetCategoryView = {
  id: string;
  name: string;
  code: string | null;
  display: string;
  percentLabel: string;
  emoji: string;
  fill: string;
  chartColor: string;
};

export type FederalBudgetViewModel = {
  fiscalYear: number;
  periodLabel: string;
  totalDisplay: string;
  categories: BudgetCategoryView[];
  preview: BudgetCategoryView[];
  hasMore: boolean;
};
