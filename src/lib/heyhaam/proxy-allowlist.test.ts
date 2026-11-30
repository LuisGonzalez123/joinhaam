import { describe, expect, it } from "vitest";
import {
  applyAllowedSearchParams,
  resolveAllowedProxyPath,
} from "./proxy-allowlist";

describe("resolveAllowedProxyPath", () => {
  it("allows profile paths", () => {
    expect(resolveAllowedProxyPath(["users", "me"])?.upstreamPath).toBe(
      "users/me/",
    );
    expect(resolveAllowedProxyPath(["users", "me", "comments"])?.key).toBe(
      "users/me/comments",
    );
  });

  it("allows bill comment routes", () => {
    const list = resolveAllowedProxyPath(["bills", "119-HR-3978", "comments"]);
    expect(list?.upstreamPath).toBe("bills/119-HR-3978/comments/");
    expect(list?.methods).toContain("POST");
    expect(list?.auth).toBe("optional");

    expect(
      resolveAllowedProxyPath([
        "bills",
        "119-HR-3978",
        "comments",
        "calendar",
      ])?.upstreamPath,
    ).toBe("bills/119-HR-3978/comments/calendar/");

    expect(
      resolveAllowedProxyPath([
        "bills",
        "119-HR-3978",
        "comments",
        "top-today",
      ])?.upstreamPath,
    ).toBe("bills/119-HR-3978/comments/top-today/");

    expect(
      resolveAllowedProxyPath([
        "bills",
        "119-HR-3978",
        "comments",
        "day",
        "2026-11-19",
      ])?.upstreamPath,
    ).toBe("bills/119-HR-3978/comments/day/2026-11-19/");
  });

  it("allows comment like and replies", () => {
    const like = resolveAllowedProxyPath(["comments", "42", "like"]);
    expect(like?.methods).toEqual(["POST", "DELETE"]);
    expect(like?.auth).toBe("required");

    const replies = resolveAllowedProxyPath(["comments", "42", "replies"]);
    expect(replies?.auth).toBe("optional");
  });

  it("allows bill position writes", () => {
    const position = resolveAllowedProxyPath([
      "bills",
      "119-HR-3978",
      "position",
    ]);
    expect(position?.upstreamPath).toBe("bills/119-HR-3978/position/");
    expect(position?.methods).toEqual(["PUT", "DELETE"]);
    expect(position?.auth).toBe("required");
  });

  it("allows bill-detail screen for your_reps_votes", () => {
    const screen = resolveAllowedProxyPath([
      "screens",
      "bill-detail",
      "119-HR-3978",
    ]);
    expect(screen?.upstreamPath).toBe("screens/bill-detail/119-HR-3978/");
    expect(screen?.auth).toBe("optional");
    expect(screen?.methods).toEqual(["GET"]);
  });

  it("allows universal search", () => {
    const search = resolveAllowedProxyPath(["search"]);
    expect(search?.upstreamPath).toBe("search/");
    expect(search?.auth).toBe("optional");
    expect(search?.methods).toEqual(["GET"]);

    const upstream = new URL("https://example.test/api/v1/search/");
    applyAllowedSearchParams(
      upstream,
      new URLSearchParams("q=healthcare&cursor=abc&page_size=20&evil=1"),
    );
    expect(upstream.searchParams.get("q")).toBe("healthcare");
    expect(upstream.searchParams.get("cursor")).toBe("abc");
    expect(upstream.searchParams.get("page_size")).toBe("20");
    expect(upstream.searchParams.get("evil")).toBeNull();
  });

  it("allows fyp feed, calendar, and day archive", () => {
    expect(resolveAllowedProxyPath(["fyp"])?.upstreamPath).toBe("fyp/");
    expect(resolveAllowedProxyPath(["fyp", "calendar"])?.upstreamPath).toBe(
      "fyp/calendar/",
    );
    expect(
      resolveAllowedProxyPath(["fyp", "day", "2026-11-19"])?.upstreamPath,
    ).toBe("fyp/day/2026-11-19/");
    expect(resolveAllowedProxyPath(["fyp", "day", "nope"])).toBeNull();
  });

  it("allows bill cosponsors list", () => {
    expect(
      resolveAllowedProxyPath(["bills", "119-HR-3978", "cosponsors"])
        ?.upstreamPath,
    ).toBe("bills/119-HR-3978/cosponsors/");
  });

  it("allows member and budget/debt comment routes", () => {
    const member = resolveAllowedProxyPath(["members", "L000566", "comments"]);
    expect(member?.upstreamPath).toBe("members/L000566/comments/");
    expect(member?.methods).toEqual(["GET", "POST"]);

    expect(
      resolveAllowedProxyPath([
        "members",
        "L000566",
        "comments",
        "day",
        "2026-11-19",
      ])?.upstreamPath,
    ).toBe("members/L000566/comments/day/2026-11-19/");

    const budget = resolveAllowedProxyPath(["budget", "comments"]);
    expect(budget?.upstreamPath).toBe("budget/comments/");
    expect(budget?.methods).toEqual(["GET", "POST"]);

    expect(
      resolveAllowedProxyPath(["debt", "comments", "calendar"])?.upstreamPath,
    ).toBe("debt/comments/calendar/");
  });

  it("allows justice / scotus / EO / clemency comment routes", () => {
    expect(
      resolveAllowedProxyPath([
        "supreme-court",
        "justices",
        "john_g_roberts",
        "comments",
        "top-today",
      ])?.upstreamPath,
    ).toBe("supreme-court/justices/john_g_roberts/comments/top-today/");

    expect(
      resolveAllowedProxyPath([
        "supreme-court",
        "cases",
        "2025",
        "24-5438",
        "comments",
      ])?.upstreamPath,
    ).toBe("supreme-court/cases/2025/24-5438/comments/");

    expect(
      resolveAllowedProxyPath([
        "presidential-actions",
        "2026-13408",
        "comments",
        "day",
        "2026-11-19",
      ])?.upstreamPath,
    ).toBe("presidential-actions/2026-13408/comments/day/2026-11-19/");

    expect(
      resolveAllowedProxyPath(["clemency", "grant-1", "comments"])?.upstreamPath,
    ).toBe("clemency/grant-1/comments/");
  });

  it("allows comment edit, delete, and report", () => {
    const edit = resolveAllowedProxyPath(["comments", "42"]);
    expect(edit?.upstreamPath).toBe("comments/42/");
    expect(edit?.methods).toEqual(["PATCH", "DELETE"]);
    expect(edit?.auth).toBe("required");

    expect(
      resolveAllowedProxyPath(["comments", "42", "report"])?.methods,
    ).toEqual(["POST"]);
  });

  it("rejects everything else", () => {
    expect(resolveAllowedProxyPath(["bills"])).toBeNull();
    expect(resolveAllowedProxyPath(["users", "me", "blocks"])).toBeNull();
    expect(resolveAllowedProxyPath(["users", "..", "me"])).toBeNull();
    expect(
      resolveAllowedProxyPath([
        "bills",
        "119-HR-3978",
        "comments",
        "day",
        "nope",
      ]),
    ).toBeNull();
  });
});

describe("applyAllowedSearchParams", () => {
  it("forwards comment query keys", () => {
    const upstream = new URL("https://heyhaam.com/api/v1/bills/x/comments/");
    applyAllowedSearchParams(
      upstream,
      new URLSearchParams({
        timezone: "America/New_York",
        sort: "top",
        page_size: "20",
        filter: "all",
        evil: "1",
      }),
    );
    expect(upstream.searchParams.get("timezone")).toBe("America/New_York");
    expect(upstream.searchParams.get("sort")).toBe("top");
    expect(upstream.searchParams.get("filter")).toBe("all");
    expect(upstream.searchParams.get("evil")).toBeNull();
  });
});
