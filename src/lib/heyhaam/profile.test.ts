import { describe, expect, it } from "vitest";
import {
  avatarColorForUserId,
  avatarEmojiForEmail,
  formatProfileStatCount,
  mapMyComment,
  mapMyPosition,
  mapProfileHeader,
  mapProfileStats,
} from "./profile";

describe("formatProfileStatCount", () => {
  it("uses em dash for missing counts", () => {
    expect(formatProfileStatCount(null)).toBe("—");
    expect(formatProfileStatCount(undefined)).toBe("—");
  });

  it("formats thousands like mobile", () => {
    expect(formatProfileStatCount(999)).toBe("999");
    expect(formatProfileStatCount(1200)).toBe("1.2k");
    expect(formatProfileStatCount(1000)).toBe("1k");
  });
});

describe("avatar helpers", () => {
  it("is stable for the same email", () => {
    expect(avatarEmojiForEmail("a@b.com", "user:1")).toBe(
      avatarEmojiForEmail("a@b.com", "user:9"),
    );
  });

  it("picks a palette color from user id", () => {
    expect(avatarColorForUserId(42)).toMatch(/^#[0-9A-F]{6}$/i);
  });
});

describe("mapProfileHeader", () => {
  it("maps handle, location, and quoted bio", () => {
    const header = mapProfileHeader({
      id: 7,
      handle: "luis",
      bio: "civic nerd",
      state: "NY",
      party_affiliation: "I",
      email: "luis@example.com",
    });

    expect(header.handleLabel).toBe("@luis");
    expect(header.locationLine).toBe("NY (I)");
    expect(header.bio).toBe('"civic nerd"');
    expect(header.avatarEmoji).toBeTruthy();
  });

  it("uses fallbacks when fields are empty", () => {
    const header = mapProfileHeader({ id: 1 });
    expect(header.handleLabel).toBe("@user");
    expect(header.locationLine).toBe("location not set");
    expect(header.bio).toBe("no bio yet");
  });
});

describe("mapProfileStats", () => {
  it("keeps like/point unavailable", () => {
    const stats = mapProfileStats({
      id: 1,
      stats: { comments: 3, following: 12 },
    });
    expect(stats.map((s) => s.value)).toEqual(["3", "12", "—", "—"]);
  });
});

describe("mapMyComment / mapMyPosition", () => {
  it("maps flat me/comments target chip to bill label", () => {
    const view = mapMyComment({
      id: 42,
      body: "hello",
      created_at: "2024-01-02T00:00:00Z",
      like_count: 3,
      viewer: { has_liked: false },
      target: { type: "bill", id: "119-HR-22", title: "SAVE Act" },
    });
    expect(view.targetHref).toBe("/bills/119-HR-22");
    expect(view.targetLabel).toBe("SAVE Act");
    expect(view.body).toBe("hello");
    expect(view.commentId).toBe(42);
    expect(view.hasLiked).toBe(false);
  });

  it("maps member and screen targets", () => {
    const member = mapMyComment({
      id: 1,
      body: "hi",
      target: { type: "member", id: "L000566", title: "Rep. Example" },
    });
    expect(member.targetLabel).toBe("Rep. Example");
    expect(member.targetHref).toBe("/members/L000566");

    const budget = mapMyComment({
      id: 2,
      body: "budget take",
      target: { type: "budget", id: "federal", title: "federal budget" },
    });
    expect(budget.targetLabel).toBe("federal budget");
    expect(budget.targetHref).toBe("/budget");
  });

  it("maps yea/nay/no_vote positions like BillActivityCard", () => {
    const yea = mapMyPosition({
      position: "yea",
      bill_id: "s-9",
      bill: {
        bill_id: "s-9",
        congress: 119,
        bill_type: "s",
        bill_number: "9",
        display_number: "S. 9",
        title: "Senate bill",
        origin_chamber: "Senate",
        latest_action: { text: "Received in the Senate." },
        tracker: { current_step: "passed_house", passed_house_at: "2024-01-01" },
      },
    });
    expect(yea.positionLabel).toBe("voted YES");
    expect(yea.positionTone).toBe("yea");
    expect(yea.jurisdiction).toBe("federal · senate");
    expect(yea.latestAction).toBe("Received in the Senate.");
    expect(yea.trackerIndex).toBe(1);

    const noVote = mapMyPosition({
      position: "no_vote",
      bill_id: "hr-1",
      bill: {
        bill_id: "hr-1",
        congress: 119,
        bill_type: "hr",
        bill_number: "1",
        display_number: "H.R. 1",
        title: "House bill",
        origin_chamber: "House",
      },
    });
    expect(noVote.positionLabel).toBe("NO VOTE");
    expect(noVote.positionTone).toBe("no_vote");
  });
});
