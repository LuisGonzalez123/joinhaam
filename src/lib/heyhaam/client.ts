import { HEYHAAM_API_BASE, HEYHAAM_CLIENT_VERSION } from "./config";
import type {
  ApiBudgetBreakdown,
  ApiBudgetPeriodsResponse,
} from "./budget-types";
import type { ApiDebtDeficitScreen } from "./debt-types";
import type {
  ApiMemberDetail,
  ApiMemberSponsoredBill,
  ApiMemberVote,
} from "./member-types";
import type {
  ApiAppConfig,
  ApiBill,
  ApiBillDetailScreen,
  ApiBillSummary,
  ApiPage,
  ApiPresidentialAction,
  ApiSupremeCourtCase,
} from "./types";
import type {
  ApiCommentCalendar,
  ApiCommentsPage,
  CommentSort,
} from "./comment-types";
import type { ApiRegistrationLink } from "./voting-types";

type FetchOptions = {
  searchParams?: Record<string, string | number | undefined>;
  revalidateSeconds?: number;
  /** Viewer bearer — required for `your_reps_votes` / location-scoped fields. */
  accessToken?: string | null;
};

async function heyhaamFetch<T>(
  path: string,
  { searchParams, revalidateSeconds = 60, accessToken }: FetchOptions = {},
): Promise<T> {
  const url = new URL(
    path.replace(/^\//, ""),
    `${HEYHAAM_API_BASE.replace(/\/?$/, "/")}`,
  );

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Client-Version": HEYHAAM_CLIENT_VERSION,
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  // Authed responses are viewer-specific — never share via the Next cache.
  const useNoStore = revalidateSeconds === 0 || Boolean(accessToken);

  const response = await fetch(url, {
    headers,
    ...(useNoStore
      ? { cache: "no-store" as const }
      : { next: { revalidate: revalidateSeconds } }),
  });

  if (!response.ok) {
    throw new Error(
      `HeyHaam ${path} failed: ${response.status} ${response.statusText}`,
    );
  }

  return (await response.json()) as T;
}

export async function getAppConfig(): Promise<ApiAppConfig> {
  return heyhaamFetch<ApiAppConfig>("app/config/", { revalidateSeconds: 300 });
}

export async function getBills(params: {
  congress: number;
  chamber: "House" | "Senate";
  pageSize?: number;
}): Promise<ApiPage<ApiBill>> {
  return heyhaamFetch<ApiPage<ApiBill>>("bills/", {
    searchParams: {
      congress: params.congress,
      chamber: params.chamber,
      page_size: params.pageSize ?? 20,
    },
    revalidateSeconds: 0,
  });
}

export async function getSupremeCourtCases(params?: {
  pageSize?: number;
}): Promise<ApiPage<ApiSupremeCourtCase>> {
  return heyhaamFetch<ApiPage<ApiSupremeCourtCase>>("supreme-court/cases/", {
    searchParams: {
      page_size: params?.pageSize ?? 20,
    },
  });
}

export async function getPresidentialActions(params?: {
  pageSize?: number;
  actionType?: string;
}): Promise<ApiPage<ApiPresidentialAction>> {
  return heyhaamFetch<ApiPage<ApiPresidentialAction>>("presidential-actions/", {
    searchParams: {
      page_size: params?.pageSize ?? 20,
      action_type: params?.actionType,
    },
    revalidateSeconds: 120,
  });
}

export async function getBillDetailScreen(
  billId: string,
  options?: { accessToken?: string | null },
): Promise<ApiBillDetailScreen> {
  return heyhaamFetch<ApiBillDetailScreen>(
    `screens/bill-detail/${encodeURIComponent(billId)}/`,
    {
      // Includes your_reps_votes / viewer — never cache across users.
      revalidateSeconds: 0,
      accessToken: options?.accessToken,
    },
  );
}

export async function getBillSummaries(
  billId: string,
): Promise<ApiPage<ApiBillSummary>> {
  return heyhaamFetch<ApiPage<ApiBillSummary>>(
    `bills/${encodeURIComponent(billId)}/summaries/`,
    {
      searchParams: { page_size: 5 },
      revalidateSeconds: 60,
    },
  );
}

export async function getMemberDetail(
  bioguideId: string,
): Promise<ApiMemberDetail> {
  return heyhaamFetch<ApiMemberDetail>(
    `members/${encodeURIComponent(bioguideId)}/`,
    { revalidateSeconds: 120 },
  );
}

export async function getMemberBills(
  bioguideId: string,
  params?: { pageSize?: number; cursor?: string | null },
): Promise<ApiPage<ApiMemberSponsoredBill>> {
  return heyhaamFetch<ApiPage<ApiMemberSponsoredBill>>(
    `members/${encodeURIComponent(bioguideId)}/bills/`,
    {
      searchParams: {
        page_size: params?.pageSize ?? 6,
        cursor: params?.cursor ?? undefined,
      },
      revalidateSeconds: 120,
    },
  );
}

export async function getMemberVotes(
  bioguideId: string,
  params?: { pageSize?: number; cursor?: string | null },
): Promise<ApiPage<ApiMemberVote>> {
  return heyhaamFetch<ApiPage<ApiMemberVote>>(
    `members/${encodeURIComponent(bioguideId)}/votes/`,
    {
      searchParams: {
        page_size: params?.pageSize ?? 6,
        cursor: params?.cursor ?? undefined,
      },
      revalidateSeconds: 120,
    },
  );
}

export async function getBudgetBreakdown(params: {
  nodeType: string;
  fiscalYear?: number;
  timeGrain?: string | null;
  timeValue?: number | null;
  parentFunction?: string;
  parentSubfunction?: string;
}): Promise<ApiBudgetBreakdown> {
  return heyhaamFetch<ApiBudgetBreakdown>("budget/", {
    searchParams: {
      node_type: params.nodeType,
      fiscal_year: params.fiscalYear,
      time_grain: params.timeGrain ?? undefined,
      time_value: params.timeValue ?? undefined,
      parent_function: params.parentFunction,
      parent_subfunction: params.parentSubfunction,
    },
    revalidateSeconds: 300,
  });
}

export async function getBudgetPeriods(params?: {
  fiscalYear?: number;
  timeGrain?: string;
  order?: "asc" | "desc";
}): Promise<ApiBudgetPeriodsResponse> {
  return heyhaamFetch<ApiBudgetPeriodsResponse>("budget/periods/", {
    searchParams: {
      fiscal_year: params?.fiscalYear,
      time_grain: params?.timeGrain,
      order: params?.order ?? "asc",
    },
    revalidateSeconds: 300,
  });
}

export async function getDebtDeficitScreen(): Promise<ApiDebtDeficitScreen> {
  return heyhaamFetch<ApiDebtDeficitScreen>("screens/debt-deficit/", {
    revalidateSeconds: 300,
  });
}

export async function getSupremeCourtJustice(
  justiceId: string,
): Promise<Record<string, unknown>> {
  return heyhaamFetch<Record<string, unknown>>(
    `supreme-court/justices/${encodeURIComponent(justiceId)}/`,
    { revalidateSeconds: 300 },
  );
}

export async function getSupremeCourtCase(
  caseId: string,
): Promise<Record<string, unknown>> {
  return heyhaamFetch<Record<string, unknown>>(
    `supreme-court/cases/${caseId
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/")}/`,
    { revalidateSeconds: 120 },
  );
}

export async function getPresidentialAction(
  documentNumber: string,
): Promise<Record<string, unknown>> {
  return heyhaamFetch<Record<string, unknown>>(
    `presidential-actions/${encodeURIComponent(documentNumber)}/`,
    { revalidateSeconds: 120 },
  );
}

export async function getClemencyGrant(
  grantId: string,
): Promise<Record<string, unknown>> {
  return heyhaamFetch<Record<string, unknown>>(
    `clemency/${encodeURIComponent(grantId)}/`,
    { revalidateSeconds: 300 },
  );
}

export async function getRegistrationLinks(params?: {
  pageSize?: number;
}): Promise<ApiPage<ApiRegistrationLink>> {
  return heyhaamFetch<ApiPage<ApiRegistrationLink>>(
    "voting/registration-links/",
    {
      searchParams: { page_size: params?.pageSize ?? 60 },
      revalidateSeconds: 3600,
    },
  );
}

export async function getFypFeed(params?: {
  sort?: CommentSort;
  cursor?: string | null;
  pageSize?: number;
  timezone?: string;
  filter?: "all" | string;
  accessToken?: string | null;
}): Promise<ApiCommentsPage> {
  return heyhaamFetch<ApiCommentsPage>("fyp/", {
    searchParams: {
      sort: params?.sort ?? "new",
      cursor: params?.cursor ?? undefined,
      page_size: params?.pageSize ?? 20,
      timezone: params?.timezone ?? "America/New_York",
      filter: params?.filter,
    },
    revalidateSeconds: 0,
    accessToken: params?.accessToken,
  });
}

export async function getFypDay(params: {
  day: string;
  sort?: CommentSort;
  cursor?: string | null;
  pageSize?: number;
  timezone?: string;
  accessToken?: string | null;
}): Promise<ApiCommentsPage> {
  return heyhaamFetch<ApiCommentsPage>(
    `fyp/day/${encodeURIComponent(params.day)}/`,
    {
      searchParams: {
        sort: params.sort ?? "new",
        cursor: params.cursor ?? undefined,
        page_size: params.pageSize ?? 20,
        timezone: params.timezone ?? "America/New_York",
      },
      revalidateSeconds: 0,
      accessToken: params.accessToken,
    },
  );
}

export async function getFypCalendar(params?: {
  timezone?: string;
  accessToken?: string | null;
}): Promise<ApiCommentCalendar> {
  return heyhaamFetch<ApiCommentCalendar>("fyp/calendar/", {
    searchParams: {
      timezone: params?.timezone ?? "America/New_York",
    },
    revalidateSeconds: 0,
    accessToken: params?.accessToken,
  });
}
