"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { TargetCommentsCard } from "@/components/comments/TargetCommentsCard";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type {
  MemberActivityViewModel,
  MemberBillRow,
  MemberDetailViewModel,
  MemberVoteRow,
} from "@/lib/heyhaam/member-detail";

type MemberProfileViewProps = {
  member: MemberDetailViewModel;
  activity: MemberActivityViewModel;
};

type ActivityFilter = "all" | "bills" | "votes";

type ActivityItem =
  | { kind: "bill"; sortKey: string; bill: MemberBillRow }
  | { kind: "vote"; sortKey: string; vote: MemberVoteRow };

const PREVIEW = 8;

function filterLabel(
  id: ActivityFilter,
  activity: MemberActivityViewModel,
): string {
  if (id === "bills") {
    return activity.billsTotal != null
      ? `bills (${activity.billsTotal})`
      : "bills";
  }
  if (id === "votes") {
    return activity.votesTotal != null
      ? `votes (${activity.votesTotal})`
      : "votes";
  }
  const parts = [
    activity.billsTotal,
    activity.votesTotal,
  ].filter((n): n is number => n != null);
  if (parts.length === 0) return "all";
  const total = parts.reduce((sum, n) => sum + n, 0);
  return `all (${total})`;
}

function partyClass(party: string | null) {
  if (party === "R") return " member-profile__name--r";
  if (party === "D") return " member-profile__name--d";
  return "";
}

function truncate(text: string, max = 96) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}

function positionClass(position: string) {
  if (position === "yea") return " member-profile__chip--yea";
  if (position === "nay") return " member-profile__chip--nay";
  return "";
}

function billRoleClass(role: string | null) {
  if (role === "sponsor") return " member-profile__chip--sponsor";
  if (role === "cosponsor") return " member-profile__chip--cosponsor";
  return " member-profile__chip--bill";
}

function buildActivityFeed(activity: MemberActivityViewModel): ActivityItem[] {
  const bills: ActivityItem[] = activity.bills.map((bill) => ({
    kind: "bill",
    sortKey: bill.date ?? "0000-00-00",
    bill,
  }));
  const votes: ActivityItem[] = activity.votes.map((vote) => ({
    kind: "vote",
    sortKey: vote.date ?? "0000-00-00",
    vote,
  }));
  return [...bills, ...votes].sort((a, b) => b.sortKey.localeCompare(a.sortKey));
}

export function MemberProfileView({ member, activity }: MemberProfileViewProps) {
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [expanded, setExpanded] = useState(false);

  const feed = useMemo(() => buildActivityFeed(activity), [activity]);
  const filtered = useMemo(() => {
    if (filter === "bills") return feed.filter((row) => row.kind === "bill");
    if (filter === "votes") return feed.filter((row) => row.kind === "vote");
    return feed;
  }, [feed, filter]);

  const visible = expanded ? filtered : filtered.slice(0, PREVIEW);
  const emptyCopy =
    filter === "bills"
      ? "no sponsored bills yet."
      : filter === "votes"
        ? "no recent votes."
        : "no recent activity.";

  return (
    <article className="member-profile">
      <RecordRecentItem
        id={`member:${member.bioguideId}`}
        href={`/members/${encodeURIComponent(member.bioguideId)}`}
        title={member.displayName || member.title}
        meta={member.chamberLabel ?? "representative"}
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/" className="bill-detail__back" aria-label="back to feed">
          ←
        </Link>
      </nav>

      <TargetCommentsCard
        target={{ kind: "member", id: member.bioguideId }}
        emptyHint="be the first comment today!"
      />

      <section className="member-profile__hero-row">
        <div className="member-profile__hero">
          {member.imageUrl ? (
            <img
              className="member-profile__photo"
              src={member.imageUrl}
              alt=""
              width={280}
              height={360}
            />
          ) : (
            <div
              className="member-profile__photo member-profile__photo--empty"
              aria-hidden
            >
              <span>?</span>
            </div>
          )}
          {member.yourRepTag ? (
            <span className="member-profile__rep-tag">{member.yourRepTag}</span>
          ) : null}
        </div>

        <div className="member-profile__identity">
          <header className="member-profile__header">
            <h1 className={`member-profile__name${partyClass(member.partyCode)}`}>
              {member.headline}
            </h1>
          </header>

          {member.bio ? (
            <p className="member-profile__about">{member.bio}</p>
          ) : null}

          {member.details.length > 0 ? (
            <dl className="member-profile__bio">
              {member.details.map((cell) => (
                <div key={cell.label} className="member-profile__bio-cell">
                  <dt>{cell.label}</dt>
                  <dd className={cell.accent ? "is-accent" : undefined}>
                    {cell.href ? (
                      <a
                        className="member-profile__bio-link"
                        href={cell.href}
                        {...(cell.href.startsWith("http")
                          ? {
                              target: "_blank",
                              rel: "noopener noreferrer",
                            }
                          : {})}
                      >
                        {cell.value}
                      </a>
                    ) : (
                      cell.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}

          {member.elsewhere.length > 0 ? (
            <nav className="member-profile__elsewhere" aria-label="elsewhere">
              {member.elsewhere.map((link) => (
                <a
                  key={link.href}
                  className="member-profile__elsewhere-link"
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>
      </section>

      {member.committees.length > 0 ? (
        <section className="member-profile__section" aria-label="committees">
          <div className="member-profile__section-head">
            <h2 className="member-profile__section-title">committees "MOCK"</h2>
          </div>
          <ul className="member-profile__committees">
            {member.committees.map((committee) => (
              <li key={committee.name} className="member-profile__committee">
                <div className="member-profile__committee-head">
                  <span className="member-profile__committee-name">
                    {committee.name}
                  </span>
                  {committee.role ? (
                    <span className="member-profile__committee-role">
                      {committee.role}
                    </span>
                  ) : null}
                </div>
                {committee.subcommittees.length > 0 ? (
                  <ul className="member-profile__subcommittees">
                    {committee.subcommittees.map((sub) => (
                      <li key={sub.name} className="member-profile__subcommittee">
                        <span>{sub.name}</span>
                        {sub.role ? (
                          <span className="member-profile__committee-role">
                            {sub.role}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {activity.billsTotal != null || activity.votesTotal != null ? (
        <section
          className="member-profile__mobile-record"
          aria-label="record"
        >
          {activity.billsTotal != null ? (
            <div className="member-profile__mobile-record-cell">
              <span className="member-profile__mobile-record-val">
                {activity.billsTotal}
              </span>
              <span className="member-profile__mobile-record-key">bills</span>
            </div>
          ) : null}
          {activity.votesTotal != null ? (
            <div className="member-profile__mobile-record-cell">
              <span className="member-profile__mobile-record-val">
                {activity.votesTotal}
              </span>
              <span className="member-profile__mobile-record-key">votes</span>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="member-profile__section" aria-label="activity">
        <div className="member-profile__section-head">
          <h2 className="member-profile__section-title">activity</h2>
        </div>

        <div
          className="member-profile__filters"
          role="tablist"
          aria-label="activity filter"
        >
          {(["all", "bills", "votes"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              className={`member-profile__filter${filter === id ? " is-active" : ""}`}
              onClick={() => {
                setFilter(id);
                setExpanded(false);
              }}
            >
              {filterLabel(id, activity)}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="member-profile__empty">{emptyCopy}</p>
        ) : (
          <ul className="member-profile__feed">
            {visible.map((row, index) =>
              row.kind === "bill" ? (
                <li
                  key={`bill-${row.bill.billId}`}
                  className="member-profile__feed-item"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <Link
                    href={`/bills/${encodeURIComponent(row.bill.billId)}`}
                    className="member-profile__feed-row"
                  >
                    <div className="member-profile__feed-copy">
                      <span className="member-profile__feed-title">
                        {truncate(row.bill.title)}
                      </span>
                      <span className="member-profile__feed-meta">
                        {[
                          row.bill.displayNumber,
                          row.bill.latestAction
                            ? truncate(row.bill.latestAction, 72)
                            : row.bill.date,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                    <span
                      className={`member-profile__chip${billRoleClass(row.bill.role)}`}
                    >
                      {row.bill.role ?? "bill"}
                    </span>
                  </Link>
                </li>
              ) : (
                <li
                  key={`vote-${row.vote.voteId}`}
                  className="member-profile__feed-item"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <div className="member-profile__feed-row">
                    <div className="member-profile__feed-copy">
                      <p className="member-profile__feed-title">
                        {truncate(row.vote.question)}
                      </p>
                      <p className="member-profile__feed-meta">
                        {[
                          "vote",
                          row.vote.result?.toLowerCase(),
                          row.vote.date,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span
                      className={`member-profile__chip${positionClass(row.vote.position)}`}
                    >
                      {row.vote.position}
                    </span>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}

        {filtered.length > PREVIEW ? (
          <button
            type="button"
            className="member-profile__see-all member-profile__see-all--block"
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? "show less" : "see all"}
          </button>
        ) : null}
      </section>
    </article>
  );
}

export function MemberProfileFallback() {
  return (
    <div className="member-profile" aria-busy="true" aria-label="loading representative">
      <div className="skeleton skeleton--crumb" />
      <div className="member-profile__hero-row">
        <div className="skeleton skeleton--block member-profile__skeleton-hero" />
        <div className="member-profile__identity">
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--line-short" />
        </div>
      </div>
    </div>
  );
}

export function MemberProfileError() {
  return (
    <div className="member-profile">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/" className="bill-detail__back" aria-label="back to feed">
          ←
        </Link>
      </nav>
      <p className="feed-error" role="alert">
        could not load this representative.
      </p>
    </div>
  );
}
