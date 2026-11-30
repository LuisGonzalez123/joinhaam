import { getPresidentialAction } from "./client";
import {
  cleanPresidentialCardText,
  emptyVoteColumns,
  presidentialActionLabel,
} from "./mappers";
import type { VoteColumn } from "@/lib/home-mock";

export type PresidentialDocLink = {
  label: string;
  href: string;
};

export type PresidentialActionDetailViewModel = {
  documentNumber: string;
  href: string;
  title: string;
  jurisdictionLabel: string;
  president: string | null;
  overview: string;
  signingDate: string | null;
  publicationDate: string | null;
  documentLinks: PresidentialDocLink[];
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

function mapDocumentLinks(raw: Record<string, unknown>): PresidentialDocLink[] {
  const docs = asRecord(raw.documents) ?? raw;
  const candidates: { key: string; label: string }[] = [
    { key: "html_url", label: "read on federal register" },
    { key: "pdf_url", label: "pdf" },
    { key: "raw_text_url", label: "full text" },
    { key: "body_html_url", label: "html body" },
  ];
  const links: PresidentialDocLink[] = [];
  for (const row of candidates) {
    const href = pickString(docs, [row.key]);
    if (href) links.push({ label: row.label, href });
  }
  return links;
}

export async function loadPresidentialActionDetail(
  documentNumber: string,
): Promise<PresidentialActionDetailViewModel> {
  const raw = await getPresidentialAction(documentNumber);
  const rawTitle =
    pickString(raw, ["title", "document_number"]) ?? documentNumber;
  const title = cleanPresidentialCardText(rawTitle) || rawTitle;
  const rawSummary = pickString(raw, ["summary", "abstract"]) ?? "";
  const cleanedSummary = cleanPresidentialCardText(rawSummary);
  const overview =
    cleanedSummary ||
    title ||
    "No overview is available for this presidential action yet.";

  return {
    documentNumber,
    href: `/presidential-actions/${encodeURIComponent(documentNumber)}`,
    title,
    jurisdictionLabel: presidentialActionLabel({
      action_type: pickString(raw, ["action_type", "type"]),
    }),
    president: pickString(raw, ["president"]),
    overview,
    signingDate: pickString(raw, ["signing_date"]),
    publicationDate: pickString(raw, ["publication_date"]),
    documentLinks: mapDocumentLinks(raw),
    votes: emptyVoteColumns(),
  };
}
