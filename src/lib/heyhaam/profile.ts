import { legislativeStepIndex } from "./mappers";
import type {
  ApiHaamComment,
  ApiMyCommentItem,
  ApiMyPosition,
  ApiUserProfile,
} from "./user-types";

const AVATAR_EMOJIS = [
  "🏛️",
  "⚖️",
  "📜",
  "🗳️",
  "📊",
  "💰",
  "🔔",
  "📌",
  "⭐",
  "💎",
  "🎯",
  "🔑",
  "📚",
  "🧭",
  "🛡️",
  "⚓",
  "🏆",
  "💡",
  "🔮",
  "🧩",
] as const;

/** Same palette as mobile `UserAvatar.colors`. */
const AVATAR_COLORS = [
  "#5AB8A6",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#EF4444",
  "#6366F1",
] as const;

export type ProfileHeaderView = {
  handleLabel: string;
  locationLine: string;
  bio: string;
  avatarEmoji: string;
  avatarColor: string;
  email: string | null;
  userId: number;
};

export type ProfileStatView = {
  id: "comment" | "following" | "like" | "point";
  label: string;
  value: string;
};

export type ProfileCommentView = {
  id: string;
  /** Numeric id for like API; null when the API only returned a synthetic key. */
  commentId: number | null;
  body: string;
  /** Where the comment was made (bill title, member name, etc.). */
  targetLabel: string;
  targetHref: string | null;
  createdAt: string | null;
  likeCount: number;
  hasLiked: boolean;
};

export type ProfilePositionView = {
  id: string;
  /** Parent `position` field — yea / nay / no_vote. */
  positionTone: "yea" | "nay" | "no_vote";
  /** `voted YES` / `voted NO` / `NO VOTE`. */
  positionLabel: string;
  billTitle: string;
  billId: string | null;
  /** `federal` or `federal · house|senate`; null when bill missing. */
  jurisdiction: string | null;
  latestAction: string | null;
  trackerIndex: number | null;
  updatedAt: string | null;
};

function stableHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) & 0x7fffffff;
  }
  return hash;
}

export function avatarEmojiForEmail(
  email: string | null | undefined,
  fallbackSeed: string,
): string {
  const seed = (email?.trim().toLowerCase() || fallbackSeed).trim();
  if (!seed) return AVATAR_EMOJIS[0];
  return AVATAR_EMOJIS[stableHash(seed) % AVATAR_EMOJIS.length];
}

export function avatarColorForUserId(id: number | string): string {
  const seed = String(id).replace(/^u_/, "");
  if (!seed) return "#8E8E93";
  return AVATAR_COLORS[stableHash(`user:${seed}#color`) % AVATAR_COLORS.length];
}

/** Matches mobile `ProfileStatFormatter.formatCount` (null → —). */
export function formatProfileStatCount(
  count: number | null | undefined,
): string {
  if (count == null || Number.isNaN(count)) return "—";
  if (count < 1000) return String(count);
  if (count < 10000) {
    const k = count / 1000;
    const text = k.toFixed(1);
    return text.endsWith(".0") ? `${Math.trunc(k)}k` : `${text}k`;
  }
  return `${Math.round(count / 1000)}k`;
}

export function mapProfileHeader(user: ApiUserProfile): ProfileHeaderView {
  const handle = user.handle?.trim();
  const display = user.display_name?.trim();
  const email = user.email?.trim() || null;

  let handleLabel = "@user";
  if (handle) handleLabel = handle.startsWith("@") ? handle : `@${handle}`;
  else if (display) handleLabel = display;
  else if (email) handleLabel = email;

  const state = user.state?.trim();
  const party = user.party_affiliation?.trim();
  const locationParts = [
    state,
    party ? `(${party})` : null,
  ].filter(Boolean);
  const locationLine =
    locationParts.length > 0 ? locationParts.join(" ") : "location not set";

  const bioRaw = user.bio?.trim();
  const bio = bioRaw ? `"${bioRaw}"` : "no bio yet";

  return {
    handleLabel,
    locationLine,
    bio,
    avatarEmoji: avatarEmojiForEmail(email, `user:${user.id}`),
    avatarColor: avatarColorForUserId(user.id),
    email,
    userId: user.id,
  };
}

export function mapProfileStats(user: ApiUserProfile): ProfileStatView[] {
  const stats = user.stats;
  return [
    {
      id: "comment",
      label: "comment",
      value: formatProfileStatCount(stats?.comments),
    },
    {
      id: "following",
      label: "following",
      value: formatProfileStatCount(stats?.following),
    },
    { id: "like", label: "like", value: "—" },
    { id: "point", label: "point", value: "—" },
  ];
}

function pathId(id: string): string {
  return id
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function nonEmpty(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function typeScreenLabel(type: string | null | undefined): string | null {
  switch ((type ?? "").trim().toLowerCase()) {
    case "bill":
      return "bill";
    case "member":
      return "member";
    case "budget":
      return "federal budget";
    case "debt":
    case "deficit":
      return "national debt";
    case "justice":
      return "supreme court justice";
    case "scotus_case":
      return "supreme court case";
    case "presidential_action":
      return "presidential action";
    case "clemency":
      return "clemency";
    default: {
      const raw = nonEmpty(type);
      return raw ? raw.replace(/_/g, " ") : null;
    }
  }
}

function sourceLabel(
  source: ApiMyCommentItem["source"] | ApiHaamComment["source"] | null | undefined,
): string | null {
  for (const candidate of [source?.title, source?.label]) {
    const value = nonEmpty(candidate);
    if (value) return value;
  }
  return typeScreenLabel(source?.type);
}

function resolveTargetType(item: ApiMyCommentItem): string {
  return (
    nonEmpty(item.target?.type) ||
    nonEmpty(item.source?.type) ||
    nonEmpty(item.comment?.source?.type) ||
    nonEmpty(item.target_type) ||
    (item.bill ? "bill" : null) ||
    (item.member ? "member" : null) ||
    ""
  ).toLowerCase();
}

function resolveTargetId(item: ApiMyCommentItem): string {
  return (
    nonEmpty(item.target?.id) ||
    nonEmpty(item.source?.id) ||
    nonEmpty(item.comment?.source?.id) ||
    nonEmpty(item.target_id) ||
    nonEmpty(item.bill?.bill_id) ||
    nonEmpty(item.member?.bioguide_id) ||
    ""
  );
}

function targetHrefForComment(item: ApiMyCommentItem): string | null {
  const type = resolveTargetType(item);
  const id = resolveTargetId(item);

  switch (type) {
    case "bill":
      return id ? `/bills/${pathId(id)}` : null;
    case "member":
      return id ? `/members/${pathId(id)}` : null;
    case "budget":
      return "/budget";
    case "debt":
    case "deficit":
      return "/debt";
    case "justice":
      return id ? `/supreme-court/justices/${pathId(id)}` : null;
    case "scotus_case":
      return id ? `/supreme-court/cases/${pathId(id)}` : null;
    case "presidential_action":
      return id ? `/presidential-actions/${pathId(id)}` : null;
    case "clemency":
      return id ? `/clemency/${pathId(id)}` : null;
    default:
      return null;
  }
}

export function mapMyComment(item: ApiMyCommentItem): ProfileCommentView {
  const nested = item.comment;
  const body = (item.body ?? nested?.body ?? "").trim() || "…";
  const source = item.source ?? nested?.source ?? null;
  const targetType = resolveTargetType(item);

  // Prefer the hydrated target title (bill name, member name, case, etc.).
  const targetLabel =
    nonEmpty(item.target?.title) ||
    nonEmpty(item.bill?.title) ||
    nonEmpty(item.bill?.display_number) ||
    nonEmpty(item.member?.full_name) ||
    sourceLabel(source) ||
    nonEmpty(item.target_label) ||
    typeScreenLabel(targetType) ||
    "unknown";

  const rawId = item.id ?? nested?.id;
  const commentId =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string" && /^\d+$/.test(rawId)
        ? Number(rawId)
        : null;

  return {
    id: String(rawId ?? `${targetLabel}-${body.slice(0, 24)}`),
    commentId,
    body,
    targetLabel,
    targetHref: targetHrefForComment(item),
    createdAt: item.created_at ?? nested?.created_at ?? null,
    likeCount: item.like_count ?? nested?.like_count ?? 0,
    hasLiked: Boolean(
      item.viewer?.has_liked ?? nested?.viewer?.has_liked ?? false,
    ),
  };
}

function positionTone(
  raw: string | null | undefined,
): ProfilePositionView["positionTone"] {
  const value = raw?.trim().toLowerCase();
  if (value === "yea") return "yea";
  if (value === "nay") return "nay";
  return "no_vote";
}

/** Mobile `BillActivityCard` — `voted YES` / `voted NO` / `NO VOTE`. */
function positionLabel(
  tone: ProfilePositionView["positionTone"],
): string {
  if (tone === "yea") return "voted YES";
  if (tone === "nay") return "voted NO";
  return "NO VOTE";
}

export function mapMyPosition(item: ApiMyPosition): ProfilePositionView {
  const bill = item.bill ?? null;
  const billId = item.bill_id ?? bill?.bill_id ?? null;
  const billTitle =
    nonEmpty(bill?.title) ||
    nonEmpty(bill?.display_number) ||
    billId ||
    "Bill";
  const chamber = nonEmpty(bill?.origin_chamber)?.toLowerCase() ?? null;
  const jurisdiction = bill
    ? chamber
      ? `federal · ${chamber}`
      : "federal"
    : null;
  const latestAction = nonEmpty(bill?.latest_action?.text);
  const trackerIndex = bill?.tracker
    ? legislativeStepIndex(bill.tracker)
    : null;
  const tone = positionTone(item.position);

  return {
    id: `${billId ?? "unknown"}-${item.updated_at ?? item.position ?? "x"}`,
    positionTone: tone,
    positionLabel: positionLabel(tone),
    billTitle,
    billId,
    jurisdiction,
    latestAction,
    trackerIndex,
    updatedAt: item.updated_at ?? null,
  };
}
