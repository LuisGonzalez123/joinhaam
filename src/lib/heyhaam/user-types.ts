import type { ApiBill, ApiPage } from "./types";

export type ApiUserProfileStats = {
  comments?: number | null;
  following?: number | null;
  positions?: number | null;
  ratings?: number | null;
};

export type ApiUserProfile = {
  id: number;
  handle?: string | null;
  display_name?: string | null;
  email?: string | null;
  bio?: string | null;
  party_affiliation?: string | null;
  state?: string | null;
  district?: number | null;
  created_at?: string | null;
  stats?: ApiUserProfileStats | null;
};

export type ApiHaamComment = {
  id: string | number;
  body?: string | null;
  created_at?: string | null;
  like_count?: number | null;
  reply_count?: number | null;
  viewer?: { has_liked?: boolean | null } | null;
  source?: {
    type?: string | null;
    id?: string | null;
    label?: string | null;
    title?: string | null;
  } | null;
};

/** Hydrated chip from `GET /users/me/comments/` (`include_target=true`). */
export type ApiCommentTarget = {
  type?: string | null;
  id?: string | null;
  title?: string | null;
};

/**
 * Own-comment row. Live API returns a flat CommentItem with `target` /
 * `source` chips (not a nested `{ comment, bill }` envelope).
 */
export type ApiMyCommentItem = {
  id?: number | string;
  body?: string | null;
  created_at?: string | null;
  like_count?: number | null;
  viewer?: { has_liked?: boolean | null } | null;
  target?: ApiCommentTarget | null;
  source?: ApiHaamComment["source"];
  /** Legacy / optional nested shapes */
  comment?: ApiHaamComment;
  target_type?: string | null;
  target_id?: string | null;
  target_label?: string | null;
  bill?: ApiBill | null;
  member?: { bioguide_id?: string | null; full_name?: string | null } | null;
};

export type ApiMyPosition = {
  position?: string | null;
  bill_id?: string | null;
  updated_at?: string | null;
  bill?: ApiBill | null;
};

export type ApiMyCommentsPage = ApiPage<ApiMyCommentItem>;
export type ApiMyPositionsPage = ApiPage<ApiMyPosition>;
