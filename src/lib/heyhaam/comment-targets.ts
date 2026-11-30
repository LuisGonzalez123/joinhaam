/**
 * Comment attachment targets (mirrors mobile `CommentTarget`).
 * Paths are relative to `/api/v1/` / BFF `/api/heyhaam/`.
 */

import { todayKey } from "./viewer-timezone";

export type CommentTargetKind =
  | "bill"
  | "member"
  | "budget"
  | "debt"
  | "justice"
  | "scotus_case"
  | "presidential_action"
  | "clemency";

export type CommentTarget =
  | { kind: "bill"; id: string }
  | { kind: "member"; id: string }
  | { kind: "budget" }
  | { kind: "debt" }
  | { kind: "justice"; id: string }
  | { kind: "scotus_case"; id: string }
  | { kind: "presidential_action"; id: string }
  | { kind: "clemency"; id: string };

/** Stable key for React effect deps (`kind` or `kind:id`). */
export function commentTargetKey(target: CommentTarget): string {
  return "id" in target ? `${target.kind}:${target.id}` : target.kind;
}

/** Rebuild a target from `commentTargetKey` (or `kind:id` from the URL). */
export function parseCommentTargetKey(key: string): CommentTarget | null {
  const colon = key.indexOf(":");
  const kind = (colon === -1 ? key : key.slice(0, colon)).trim();
  const id = (colon === -1 ? "" : key.slice(colon + 1)).trim();

  switch (kind) {
    case "bill":
      return id ? { kind: "bill", id } : null;
    case "member":
      return id ? { kind: "member", id } : null;
    case "budget":
      return { kind: "budget" };
    case "debt":
      return { kind: "debt" };
    case "justice":
      return id ? { kind: "justice", id } : null;
    case "scotus_case":
      return id ? { kind: "scotus_case", id } : null;
    case "presidential_action":
      return id ? { kind: "presidential_action", id } : null;
    case "clemency":
      return id ? { kind: "clemency", id } : null;
    default:
      return null;
  }
}

function pathId(id: string): string {
  // case_id contains a literal `/` (term/docket); leave it as path segments.
  return id
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function commentsListPath(target: CommentTarget): string {
  switch (target.kind) {
    case "bill":
      return `bills/${pathId(target.id)}/comments/`;
    case "member":
      return `members/${pathId(target.id)}/comments/`;
    case "budget":
      return "budget/comments/";
    case "debt":
      return "debt/comments/";
    case "justice":
      return `supreme-court/justices/${pathId(target.id)}/comments/`;
    case "scotus_case":
      return `supreme-court/cases/${pathId(target.id)}/comments/`;
    case "presidential_action":
      return `presidential-actions/${pathId(target.id)}/comments/`;
    case "clemency":
      return `clemency/${pathId(target.id)}/comments/`;
  }
}

export function commentsCalendarPath(target: CommentTarget): string {
  return `${commentsListPath(target)}calendar/`;
}

export function commentsTopTodayPath(target: CommentTarget): string {
  return `${commentsListPath(target)}top-today/`;
}

export function commentsDayPath(target: CommentTarget, day: string): string {
  return `${commentsListPath(target)}day/${encodeURIComponent(day)}/`;
}

/** Detail page for this target (back link from day thread). */
export function commentsDetailHref(target: CommentTarget): string {
  switch (target.kind) {
    case "bill":
      return `/bills/${pathId(target.id)}`;
    case "member":
      return `/members/${pathId(target.id)}`;
    case "budget":
      return "/budget";
    case "debt":
      return "/debt";
    case "justice":
      return `/supreme-court/justices/${pathId(target.id)}`;
    case "scotus_case":
      return `/supreme-court/cases/${pathId(target.id)}`;
    case "presidential_action":
      return `/presidential-actions/${pathId(target.id)}`;
    case "clemency":
      return `/clemency/${pathId(target.id)}`;
  }
}

/**
 * Day thread for this target. Always pins a day query (defaults to local today)
 * so boot never falls through to an archive calendar day.
 */
export function commentsOpenHref(
  target: CommentTarget,
  day: string = todayKey(),
): string {
  const q = `?day=${encodeURIComponent(day)}`;
  return `${commentsThreadPath(target)}${q}`;
}

export function commentsThreadPath(target: CommentTarget): string {
  switch (target.kind) {
    case "bill":
      return `/bills/${pathId(target.id)}/comments`;
    case "member":
      return `/members/${pathId(target.id)}/comments`;
    case "budget":
      return `/budget/comments`;
    case "debt":
      return `/debt/comments`;
    case "justice":
      return `/supreme-court/justices/${pathId(target.id)}/comments`;
    case "scotus_case":
      return `/supreme-court/cases/${pathId(target.id)}/comments`;
    case "presidential_action":
      return `/presidential-actions/${pathId(target.id)}/comments`;
    case "clemency":
      return `/clemency/${pathId(target.id)}/comments`;
  }
}
