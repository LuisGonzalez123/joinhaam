type VoteBreakdown = {
  yea: number;
  nay: number;
  notVoting: number;
};

type PartyRow = VoteBreakdown & {
  party: string;
};

type FloorVoteBarsProps = {
  total: VoteBreakdown;
  byParty: PartyRow[];
};

function partyLabel(party: string) {
  const code = party.trim().toLowerCase();
  if (code === "r" || code === "republican") return "republican";
  if (code === "d" || code === "democrat" || code === "democratic") {
    return "democrat";
  }
  if (code === "i" || code === "independent") return "independent";
  return code || "other";
}

function partyClass(party: string) {
  const label = partyLabel(party);
  if (label === "republican") return " floor-vote-bar__party--r";
  if (label === "democrat") return " floor-vote-bar__party--d";
  return "";
}

function VoteBarRow({
  label,
  breakdown,
  emphasizeLabel,
}: {
  label: string;
  breakdown: VoteBreakdown;
  emphasizeLabel?: boolean;
}) {
  const yea = Math.max(0, breakdown.yea);
  const nay = Math.max(0, breakdown.nay);
  const nv = Math.max(0, breakdown.notVoting);
  const total = yea + nay + nv;
  const yeaPct = total > 0 ? Math.round((yea / total) * 100) : 0;
  const nayPct = total > 0 ? Math.round((nay / total) * 100) : 0;

  return (
    <div className="floor-vote-bar">
      <div className="floor-vote-bar__meta">
        <span
          className={`floor-vote-bar__label${emphasizeLabel ? partyClass(label) : ""}`}
        >
          {label}
        </span>
        <span className="floor-vote-bar__counts" aria-hidden>
          <span className="floor-vote-bar__yea">
            {yeaPct}% ({yea})
          </span>
          <span className="floor-vote-bar__sep"> · </span>
          <span className="floor-vote-bar__nay">
            {nayPct}% ({nay})
          </span>
        </span>
      </div>
      <div
        className="floor-vote-bar__track"
        role="img"
        aria-label={`${label}: ${yea} yea, ${nay} nay, ${nv} not voting`}
      >
        {yea > 0 ? (
          <span
            className="floor-vote-bar__fill floor-vote-bar__fill--yea"
            style={{ flexGrow: yea, flexBasis: 0 }}
          />
        ) : null}
        {nay > 0 ? (
          <span
            className="floor-vote-bar__fill floor-vote-bar__fill--nay"
            style={{ flexGrow: nay, flexBasis: 0 }}
          />
        ) : null}
        {nv > 0 ? (
          <span
            className="floor-vote-bar__fill floor-vote-bar__fill--nv"
            style={{ flexGrow: nv, flexBasis: 0 }}
          />
        ) : null}
        {total === 0 ? (
          <span className="floor-vote-bar__fill floor-vote-bar__fill--nv" style={{ flex: 1 }} />
        ) : null}
      </div>
    </div>
  );
}

/**
 * Mobile-style floor vote bars: total + by-party yea/nay tracks.
 */
export function FloorVoteBars({ total, byParty }: FloorVoteBarsProps) {
  return (
    <div className="floor-vote-bars">
      <VoteBarRow label="total" breakdown={total} />
      {byParty.map((row) => (
        <VoteBarRow
          key={row.party}
          label={partyLabel(row.party)}
          breakdown={row}
          emphasizeLabel
        />
      ))}
    </div>
  );
}
