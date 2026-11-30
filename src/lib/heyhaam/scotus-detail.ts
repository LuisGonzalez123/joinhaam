import { getSupremeCourtCase } from "./client";
import { emptyVoteColumns } from "./mappers";
import type { VoteColumn } from "@/lib/home-mock";

export type ScotusTimelineStep = {
  key: string;
  label: string;
  date: string | null;
  state: "done" | "current" | "upcoming";
};

export type ScotusJusticeRow = {
  id: string;
  name: string;
  role: string | null;
  vote: string | null;
};

export type ScotusCaseDetailViewModel = {
  caseId: string;
  href: string;
  title: string;
  jurisdictionLabel: string;
  status: string | null;
  parties: string | null;
  overview: string;
  question: string | null;
  conclusion: string | null;
  timeline: ScotusTimelineStep[];
  justices: ScotusJusticeRow[];
  votes: VoteColumn[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function pickString(
  raw: Record<string, unknown>,
  keys: string[],
): string | null {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function caseHref(caseId: string): string {
  return `/supreme-court/cases/${caseId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")}`;
}

function buildTimeline(raw: Record<string, unknown>): ScotusTimelineStep[] {
  const argumentDate = pickString(raw, ["argument_date"]);
  const decisionDate = pickString(raw, ["decision_date"]);
  const status = (pickString(raw, ["status"]) ?? "").toLowerCase();
  const decided = Boolean(decisionDate) || status === "decided";

  return [
    {
      key: "argued",
      label: "argued",
      date: argumentDate,
      state: argumentDate ? "done" : decided ? "done" : "upcoming",
    },
    {
      key: "decided",
      label: "decided",
      date: decisionDate,
      state: decided ? "done" : argumentDate ? "current" : "upcoming",
    },
  ];
}

function mapJustices(raw: Record<string, unknown>): ScotusJusticeRow[] {
  const list = raw.justices;
  if (!Array.isArray(list)) return [];
  return list
    .map((row) => {
      const item = asRecord(row);
      if (!item) return null;
      const id =
        pickString(item, ["justice_id", "id"]) ??
        pickString(item, ["name"]) ??
        "";
      const name = pickString(item, ["name", "full_name"]);
      if (!id || !name) return null;
      return {
        id,
        name,
        role: pickString(item, ["role", "opinion_type"]),
        vote: pickString(item, ["vote", "opinion_type"]),
      };
    })
    .filter((row): row is ScotusJusticeRow => row != null);
}

export async function loadScotusCaseDetail(
  caseId: string,
): Promise<ScotusCaseDetailViewModel> {
  const raw = await getSupremeCourtCase(caseId);
  const title = pickString(raw, ["title", "name", "case_name"]) ?? caseId;
  const petitioner = pickString(raw, ["petitioner"]);
  const respondent = pickString(raw, ["respondent"]);
  const parties =
    petitioner && respondent
      ? `${petitioner} v. ${respondent}`
      : petitioner || respondent;

  const facts = pickString(raw, ["facts_of_the_case", "description", "summary"]);
  const question = pickString(raw, ["question"]);
  const conclusion = pickString(raw, ["conclusion"]);
  const overview =
    facts ||
    question ||
    conclusion ||
    parties ||
    "No overview is available for this case yet.";

  return {
    caseId,
    href: caseHref(caseId),
    title,
    jurisdictionLabel: "supreme court",
    status: pickString(raw, ["status"]),
    parties,
    overview,
    question,
    conclusion,
    timeline: buildTimeline(raw),
    justices: mapJustices(raw),
    votes: emptyVoteColumns(),
  };
}
