import { formatMemberDisplayName } from "./format";
import type { ApiCosponsor, ApiPage } from "./types";

export type CosponsorPerson = {
  name: string;
  party: string | null;
  bioguideId: string | null;
};

function mapRow(row: ApiCosponsor): CosponsorPerson {
  return {
    name: formatMemberDisplayName(row.member),
    party: row.member.party?.code ?? null,
    bioguideId: row.member.bioguide_id?.trim() || null,
  };
}

/** Fetch every cosponsor for a bill via the BFF (paginates until done). */
export async function fetchAllBillCosponsors(
  billId: string,
): Promise<CosponsorPerson[]> {
  const people: CosponsorPerson[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < 20; page += 1) {
    const clean = `bills/${encodeURIComponent(billId)}/cosponsors/`;
    const url = new URL(`/api/heyhaam/${clean}`, window.location.origin);
    url.searchParams.set("page_size", "100");
    if (cursor) url.searchParams.set("cursor", cursor);

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`cosponsors failed: ${response.status}`);
    }

    const payload = (await response.json()) as ApiPage<ApiCosponsor>;
    for (const row of payload.results ?? []) {
      people.push(mapRow(row));
    }

    if (!payload.pagination?.has_more || !payload.pagination.next_cursor) {
      break;
    }
    cursor = payload.pagination.next_cursor;
  }

  return people;
}
