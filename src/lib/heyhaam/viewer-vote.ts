import type { ViewerUserVote } from "@/lib/home-mock";

/** Parse `viewer.user_vote` from bill list/detail payloads. */
export function parseViewerUserVoteFromUnknown(
  viewer: unknown,
): ViewerUserVote | null {
  if (!viewer || typeof viewer !== "object") return null;
  const raw = (viewer as { user_vote?: unknown }).user_vote;
  if (typeof raw !== "string") return null;
  const value = raw.trim().toLowerCase();
  if (value === "yea" || value === "nay" || value === "no_vote") return value;
  return null;
}

/** Optional one-line caption on the viewer's position (not a bill comment). */
export function parseViewerVoteNoteFromUnknown(
  viewer: unknown,
): string | null {
  if (!viewer || typeof viewer !== "object") return null;
  const raw = viewer as {
    position_note?: unknown;
    vote_note?: unknown;
    user_vote_note?: unknown;
    note?: unknown;
  };
  for (const key of ["position_note", "vote_note", "user_vote_note", "note"] as const) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}
