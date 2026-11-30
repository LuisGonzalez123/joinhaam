import type { MemberDetailViewModel } from "@/lib/heyhaam/member-detail";

type MemberRecordAsideProps = {
  member: MemberDetailViewModel;
};

/**
 * Right rail — focus, leads, and top donors (mock until real sources).
 */
export function MemberRecordAside({ member }: MemberRecordAsideProps) {
  const hasFocus = member.focus.length > 0;
  const hasLeads = member.leads.length > 0;
  const hasDonors = member.topDonors.length > 0;

  if (!hasFocus && !hasLeads && !hasDonors) {
    return (
      <aside className="trending-panel member-record-aside" aria-hidden />
    );
  }

  return (
    <aside className="trending-panel member-record-aside" aria-label="profile extras">
      <div className="trending-panel__stack">
        {hasFocus ? (
          <div className="trending-box member-record-aside__card">
            <h2 className="member-record-aside__title">focus "MOCK"</h2>
            <ul className="member-record-aside__chips">
              {member.focus.map((item) => (
                <li key={item} className="member-record-aside__chip">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {hasLeads ? (
          <div className="trending-box member-record-aside__card">
            <h2 className="member-record-aside__title">leads "MOCK"</h2>
            <ul className="member-record-aside__list">
              {member.leads.map((lead) => (
                <li key={lead.name} className="member-record-aside__lead">
                  <span className="member-record-aside__lead-name">{lead.name}</span>
                  <span className="member-record-aside__lead-role">{lead.role}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {hasDonors ? (
          <div className="trending-box member-record-aside__card">
            <h2 className="member-record-aside__title">top donors "MOCK"</h2>
            <ul className="member-record-aside__donors">
              {member.topDonors.map((donor) => (
                <li key={donor.name} className="member-record-aside__donor">
                  <div className="member-record-aside__donor-copy">
                    <span className="member-record-aside__donor-name">
                      {donor.name}
                    </span>
                    {donor.industry ? (
                      <span className="member-record-aside__donor-meta">
                        {donor.industry}
                      </span>
                    ) : null}
                  </div>
                  <span className="member-record-aside__donor-amount">
                    {donor.amount}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export function MemberRecordAsideFallback() {
  return (
    <aside
      className="trending-panel member-record-aside"
      aria-busy="true"
      aria-label="loading profile extras"
    >
      <div className="trending-panel__stack">
        <div className="trending-box member-record-aside__card">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--line-mid" />
        </div>
        <div className="trending-box member-record-aside__card">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--line-mid" />
        </div>
        <div className="trending-box member-record-aside__card">
          <div className="skeleton skeleton--line skeleton--line-short" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--line-mid" />
        </div>
      </div>
    </aside>
  );
}
