import { describe, expect, it } from "vitest";
import {
  formatCommentCount,
  formatMemberDisplayName,
  stripHtmlToPlainText,
  truncateText,
} from "./format";

describe("formatMemberDisplayName", () => {
  it("formats house sponsor with party and state", () => {
    expect(
      formatMemberDisplayName({
        bioguide_id: "L000566",
        full_name: "Rep. Bob Latta",
        chamber: "House",
        party: { code: "R", name: "Republican" },
        state: { code: "OH", name: "Ohio" },
      }),
    ).toBe("rep. bob latta (r-oh)");
  });

  it("returns fallback when name missing", () => {
    expect(
      formatMemberDisplayName({
        bioguide_id: "x",
        full_name: "",
      }),
    ).toBe("sponsor unavailable");
  });
});

describe("stripHtmlToPlainText", () => {
  it("removes tags and keeps text", () => {
    expect(stripHtmlToPlainText("<p>Hello <em>world</em></p>")).toBe("Hello world");
  });
});

describe("truncateText", () => {
  it("truncates long text", () => {
    const result = truncateText("a".repeat(50), 20);
    expect(result.endsWith("…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(20);
  });
});

describe("formatCommentCount", () => {
  it("formats thousands", () => {
    expect(formatCommentCount(1200)).toBe("1.2k");
  });
});
