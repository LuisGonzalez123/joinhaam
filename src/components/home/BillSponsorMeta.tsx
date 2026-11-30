"use client";

import Link from "next/link";
import { useState } from "react";
import { fetchAllBillCosponsors } from "@/lib/heyhaam/cosponsors-client";

/** Collapsed cosponsor line always shows at most this many names. */
const PREVIEW_COUNT = 3;

export type SponsorMetaPerson = {
  name: string;
  party?: string | null;
  bioguideId?: string | null;
};

type BillSponsorMetaProps = {
  billId?: string | null;
  sponsor: SponsorMetaPerson;
  /** Prefix before the sponsor name (bills: `introduced by:`). */
  sponsorLabel?: string;
  cosponsors?: SponsorMetaPerson[];
  cosponsorTotal?: number;
  showCosponsors?: boolean;
};

function partyClass(party: string | null | undefined) {
  if (party === "R") return " bill-card__introducer--r";
  if (party === "D") return " bill-card__introducer--d";
  return "";
}

function PersonLink({ person }: { person: SponsorMetaPerson }) {
  const className = `bill-card__introducer${partyClass(person.party)}`;
  if (person.bioguideId) {
    return (
      <Link href={`/members/${person.bioguideId}`} className={className}>
        {person.name}
      </Link>
    );
  }
  return <span className={className}>{person.name}</span>;
}

/**
 * Sponsor on its own line; cosponsors below with at most 3 names, then
 * a clickable `+N` that loads and shows every cosponsor.
 */
export function BillSponsorMeta({
  billId = null,
  sponsor,
  sponsorLabel = "introduced by:",
  cosponsors = [],
  cosponsorTotal = 0,
  showCosponsors = true,
}: BillSponsorMetaProps) {
  const [expanded, setExpanded] = useState(false);
  const [allCosponsors, setAllCosponsors] = useState<SponsorMetaPerson[] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);

  const total = Math.max(cosponsorTotal, cosponsors.length);
  const fullList = allCosponsors ?? cosponsors;
  const visible = expanded
    ? fullList
    : cosponsors.slice(0, PREVIEW_COUNT);
  const previewRemaining = Math.max(0, total - visible.length);
  const showPlus = !expanded && total > PREVIEW_COUNT;

  async function openAll() {
    if (expanded) return;
    setExpanded(true);

    if (allCosponsors) return;

    if (!billId) {
      setAllCosponsors(cosponsors);
      return;
    }

    if (cosponsors.length >= total && total > 0) {
      setAllCosponsors(cosponsors);
      return;
    }

    setLoading(true);
    try {
      const people = await fetchAllBillCosponsors(billId);
      setAllCosponsors(people.length ? people : cosponsors);
    } catch {
      setAllCosponsors(cosponsors);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <p className="bill-card__meta">
        {sponsorLabel ? (
          <span className="bill-card__meta-label">{sponsorLabel} </span>
        ) : null}
        <PersonLink person={sponsor} />
        {showCosponsors && visible.length === 0 && total > 0 ? (
          <button
            type="button"
            className="bill-card__cosponsors-more"
            aria-expanded={expanded}
            aria-label={`show ${total} cosponsors`}
            disabled={loading}
            onClick={() => void openAll()}
          >
            {loading ? "…" : `+${total}`}
          </button>
        ) : null}
      </p>
      {showCosponsors && (visible.length > 0 || (expanded && loading)) ? (
        <p className="bill-card__meta bill-card__meta--cosponsors">
          cosponsors:{" "}
          {visible.map((row, index) => (
            <span key={`${row.bioguideId ?? row.name}-${index}`}>
              {index > 0 ? ", " : null}
              <PersonLink person={row} />
            </span>
          ))}
          {showPlus ? (
            <button
              type="button"
              className="bill-card__cosponsors-more"
              aria-expanded={false}
              aria-label={`show all ${total} cosponsors`}
              disabled={loading}
              onClick={() => void openAll()}
            >
              +{previewRemaining}
            </button>
          ) : null}
          {expanded && loading ? (
            <span className="bill-card__meta-muted"> loading…</span>
          ) : null}
          {expanded && !loading ? (
            <button
              type="button"
              className="bill-card__cosponsors-more"
              aria-expanded={true}
              aria-label="show fewer cosponsors"
              onClick={() => setExpanded(false)}
            >
              less
            </button>
          ) : null}
        </p>
      ) : null}
    </>
  );
}
