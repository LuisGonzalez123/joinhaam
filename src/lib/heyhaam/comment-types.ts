export type ApiCommentAuthor = {
  id?: number | string | null;
  handle?: string | null;
  display_name?: string | null;
  email?: string | null;
  state?: string | null;
  party_affiliation?: string | null;
  party?: string | null;
};

export type ApiCommentViewer = {
  is_author?: boolean | null;
  has_reported?: boolean | null;
  has_liked?: boolean | null;
  has_marked_helpful?: boolean | null;
};

export type ApiCommentSource = {
  type?: string | null;
  id?: string | null;
  label?: string | null;
  title?: string | null;
  context?: string | null;
  href?: string | null;
};

export type ApiCommentLatestReply = {
  id?: number | null;
  body?: string | null;
  created_at?: string | null;
  author?: ApiCommentAuthor | null;
};

export type ApiHaamComment = {
  id: number;
  body?: string | null;
  created_at?: string | null;
  edited_at?: string | null;
  parent_id?: number | null;
  reply_count?: number | null;
  like_count?: number | null;
  is_deleted?: boolean | null;
  is_removed?: boolean | null;
  author_position?: string | null;
  author?: ApiCommentAuthor | null;
  viewer?: ApiCommentViewer | null;
  resurfaced?: boolean | null;
  latest_reply?: ApiCommentLatestReply | null;
  source?: ApiCommentSource | null;
};

export type ApiCommentsPage = {
  results: ApiHaamComment[];
  pagination: {
    next_cursor?: string | null;
    has_more: boolean;
    count?: number;
  };
  timezone?: string;
  day_ends_at?: string | null;
};

export type ApiCommentCalendarDay = {
  date?: string;
  day?: string;
  comment_count?: number | null;
  count?: number | null;
  is_today?: boolean | null;
};

export type ApiCommentCalendar = {
  dates?: ApiCommentCalendarDay[] | string[];
  days?: ApiCommentCalendarDay[] | string[];
  results?: ApiCommentCalendarDay[] | string[];
  calendar?: ApiCommentCalendarDay[] | string[];
  timezone?: string;
  day_ends_at?: string | null;
};

export type ApiTopToday = {
  comment?: ApiHaamComment | null;
  results?: ApiHaamComment[];
  window?: string;
  timezone?: string;
  day_ends_at?: string | null;
};

export type ApiCommentLikeResult = {
  liked?: boolean;
  marked?: boolean;
  like_count?: number;
  count?: number;
};

export type CommentSort = "new" | "top" | "members";
