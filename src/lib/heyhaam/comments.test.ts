import { describe, expect, it } from "vitest";
import {
  featuredFromList,
  mapCalendar,
  mapComment,
  parseTopToday,
  todayKey,
} from "./comments";

describe("mapComment", () => {
  it("maps author and likes", () => {
    const view = mapComment({
      id: 9,
      body: "hello",
      like_count: 3,
      reply_count: 1,
      author: { handle: "luis", email: "a@b.com" },
      viewer: { has_liked: true },
      created_at: "2026-11-19T12:00:00Z",
    });
    expect(view.authorLabel).toBe("@luis");
    expect(view.likeCount).toBe(3);
    expect(view.hasLiked).toBe(true);
  });

  it("tombstones deleted comments", () => {
    const view = mapComment({ id: 1, body: "x", is_deleted: true });
    expect(view.isTombstone).toBe(true);
    expect(view.body).toBe("comment deleted");
  });
});

describe("mapCalendar / top-today / featured", () => {
  it("maps calendar dates", () => {
    const days = mapCalendar({
      dates: [{ date: "2026-11-19", comment_count: 2, is_today: false }],
    });
    expect(days[0]).toEqual({
      date: "2026-11-19",
      count: 2,
      isToday: false,
    });
  });

  it("parses top-today comment object", () => {
    const top = parseTopToday({
      comment: { id: 5, body: "winner", like_count: 9 },
    });
    expect(top?.id).toBe(5);
    expect(parseTopToday({ comment: null })).toBeNull();
  });

  it("picks highest like count for featured fallback", () => {
    const featured = featuredFromList([
      mapComment({ id: 1, body: "a", like_count: 1 }),
      mapComment({ id: 2, body: "b", like_count: 8 }),
    ]);
    expect(featured?.id).toBe(2);
  });

  it("falls back to first tombstone when all are tombstones", () => {
    const featured = featuredFromList([
      mapComment({ id: 1, body: "a", like_count: 1, is_deleted: true }),
      mapComment({ id: 2, body: "b", like_count: 9, is_removed: true }),
    ]);
    expect(featured?.id).toBe(2);
  });

  it("formats today key", () => {
    expect(todayKey(new Date("2026-11-23T15:00:00"))).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });
});
