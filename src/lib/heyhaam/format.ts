import type { ApiSponsor } from "./types";

function code(raw?: string | null): string | null {
  const value = raw?.trim().toUpperCase();
  return value ? value : null;
}

function bareFullName(fullName: string): string {
  return fullName
    .replace(/^(rep\.|sen\.|del\.)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function titlePrefix(
  chamber?: string | null,
  isVotingMember?: boolean | null,
): string | null {
  const normalized = chamber?.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "senate") return "Sen.";
  if (normalized === "house") {
    if (isVotingMember === false) return "Del.";
    return "Rep.";
  }
  return null;
}

function lowerTitle(chamber?: string | null, isVotingMember?: boolean | null) {
  const title = titlePrefix(chamber, isVotingMember);
  return title ? title.toLowerCase() : null;
}

/** Same person naming as mobile, lowercased for JoinHaam web chrome. */
export function formatMemberDisplayName(sponsor: ApiSponsor): string {
  const name = bareFullName(sponsor.full_name ?? "").toLowerCase();
  if (!name) return "sponsor unavailable";

  const title = lowerTitle(sponsor.chamber, sponsor.is_voting_member);
  const headed = title ? `${title} ${name}` : name;
  const party = code(sponsor.party?.code)?.toLowerCase();
  const state = code(sponsor.state?.code)?.toLowerCase();
  if (party && state) return `${headed} (${party}-${state})`;
  if (state) return `${headed} (${state})`;
  return headed;
}

export function formatVoteColumnName(
  fullName: string,
  lastName: string | null | undefined,
  chamber: string | null | undefined,
  isVotingMember?: boolean | null,
): string {
  const surname = (
    lastName?.trim() ||
    bareFullName(fullName).split(/\s+/).filter(Boolean).at(-1) ||
    ""
  ).toLowerCase();
  if (!surname) return "";
  const title = lowerTitle(chamber, isVotingMember);
  return title ? `${title} ${surname}` : surname;
}

export function truncateText(text: string, max = 220): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

export function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

export function formatCommentCount(count: number | null | undefined): string {
  if (count == null || Number.isNaN(count)) return "0";
  if (count < 1000) return String(count);
  const value = count / 1000;
  return `${value >= 10 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, "")}k`;
}
