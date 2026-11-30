import { describe, expect, it } from "vitest";
import {
  billRoleLabel,
  mapMemberBill,
  mapMemberDetail,
  mapMemberVote,
  yourRepTag,
} from "./member-detail";
import type { ApiMemberDetail } from "./member-types";

const latta: ApiMemberDetail = {
  bioguide_id: "L000566",
  full_name: "Robert E. Latta",
  party: { code: "R", name: "Republican" },
  state: { code: "OH", name: "Ohio" },
  district: 5,
  chamber: "House",
  is_voting_member: true,
  birth_year: 1956,
  term_start_year: 2007,
  image_url: "https://example.com/latta.jpg",
  contact: {
    phone: "(202) 225-6405",
    email: "latta@mail.house.gov",
    website: "https://latta.house.gov/",
    office: "2470 Rayburn House Office Building",
  },
  statistics: { bills: 195, votes: 922 },
};

describe("mapMemberDetail", () => {
  it("maps ESPN-style hero meta and bio list", () => {
    const view = mapMemberDetail(latta, new Date(Date.UTC(2026, 0, 1)));

    expect(view.bioguideId).toBe("L000566");
    expect(view.headline).toBe("rep. robert e. latta");
    expect(view.metaLine).toBe("house · OH-5 · Republican");
    expect(view.contactUrl).toBe("https://latta.house.gov/");
    expect(view.committees[0]?.name).toBe("energy and commerce");
    expect(view.bio).toContain("5th district");
    expect(view.focus).toContain("rural broadband");
    expect(view.leads[0]?.role).toBe("chair");
    expect(view.topDonors[0]?.name).toBe("american electric power");
    expect(view.elsewhere.map((l) => l.label)).toEqual([
      "latta.house.gov",
      "congress.gov",
      "x",
    ]);
    expect(view.details).toEqual(
      expect.arrayContaining([
        { label: "district", value: "OH-5" },
        { label: "party", value: "Republican", accent: true },
        { label: "serving since", value: "2007 (19 years)" },
        { label: "age", value: "70" },
        {
          label: "phone",
          value: "(202) 225-6405",
          href: "tel:2022256405",
        },
        { label: "office", value: "2470 Rayburn House Office Building" },
        {
          label: "website",
          value: "latta.house.gov",
          href: "https://latta.house.gov/",
        },
        {
          label: "email",
          value: "latta@mail.house.gov",
          href: "mailto:latta@mail.house.gov",
        },
      ]),
    );
  });

  it("omits empty detail cells", () => {
    const view = mapMemberDetail({
      bioguide_id: "X",
      full_name: "Mystery",
    });
    expect(view.details).toEqual([]);
    expect(view.metaLine).toBeNull();
    expect(view.contactUrl).toBeNull();
  });
});

describe("billRoleLabel", () => {
  it("normalizes sponsor roles", () => {
    expect(billRoleLabel("Sponsor")).toBe("sponsor");
    expect(billRoleLabel("original cosponsor")).toBe("cosponsor");
    expect(billRoleLabel("Cosponsor")).toBe("cosponsor");
    expect(billRoleLabel("")).toBeNull();
  });
});

describe("mapMember activity rows", () => {
  it("maps bills and votes", () => {
    expect(
      mapMemberBill({
        bill_id: "119-HR-3978",
        congress: 119,
        bill_type: "HR",
        bill_number: "3978",
        display_number: "HR 3978",
        title: "Nuclear REFUEL Act",
        role: "sponsor",
        latest_action: {
          date: "2026-11-10",
          text: "Received in the Senate.",
        },
      }),
    ).toEqual({
      billId: "119-HR-3978",
      displayNumber: "HR 3978",
      title: "Nuclear REFUEL Act",
      role: "sponsor",
      date: "2026-11-10",
      latestAction: "Received in the Senate.",
    });

    expect(
      mapMemberVote({
        vote_id: "119-H-2-319",
        congress: 119,
        vote_question: "On Agreeing to the Resolution",
        vote_result: "Passed",
        vote_position: "yea",
        vote_date: "2026-11-10T23:20:00Z",
      }),
    ).toMatchObject({
      voteId: "119-H-2-319",
      position: "yea",
      question: "On Agreeing to the Resolution",
      result: "Passed",
      date: "2026-11-10",
    });
  });
});

describe("yourRepTag", () => {
  it("returns chamber-specific tag only when is_my_rep", () => {
    expect(yourRepTag(latta)).toBeNull();
    expect(
      yourRepTag({
        ...latta,
        viewer: { is_my_rep: true },
      }),
    ).toBe("your representative");
  });
});
