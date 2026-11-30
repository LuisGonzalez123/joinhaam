"use client";

import Link from "next/link";
import {
  commentsOpenHref,
  type CommentTarget,
} from "@/lib/heyhaam/comment-targets";
import type { BillPositionValue } from "@/lib/heyhaam/positions";
import type { BillCardData } from "@/lib/home-mock";
import { BillCardCarousel } from "./BillCardCarousel";
import { BillCardSummary } from "./BillCardSummary";
import { BillSponsorMeta } from "./BillSponsorMeta";
import { BillTracker } from "./BillTracker";
import { BillVoteColumns } from "./BillVoteColumns";
import { MessagesIcon } from "./Icons";

type BillCardProps = {
  bill: BillCardData;
};

function commentTargetForCard(bill: BillCardData): CommentTarget | null {
  const kind = bill.kind ?? "bill";
  if (kind === "bill") return { kind: "bill", id: bill.id };
  if (kind === "presidential_action") {
    return { kind: "presidential_action", id: bill.id };
  }
  if (kind === "case") return { kind: "scotus_case", id: bill.id };
  return null;
}

function BillCardBody({
  bill,
  isBill,
  showVotes,
  href,
  commentsHref,
  sponsorLabel,
  viewerUserVote,
  onViewerVoteChange,
  voteNote,
}: {
  bill: BillCardData;
  isBill: boolean;
  showVotes: boolean;
  href: string | null;
  commentsHref: string | null;
  sponsorLabel: string;
  viewerUserVote?: BillPositionValue | null;
  onViewerVoteChange?: (vote: BillPositionValue | null) => void;
  voteNote?: string | null;
}) {
  const commentsControl = (
    <>
      <MessagesIcon size={18} />
      <span>{bill.comments}</span>
    </>
  );

  return (
    <>
      <header className="bill-card__header">
        {bill.jurisdictionLabel ? (
          <p className="bill-card__jurisdiction">{bill.jurisdictionLabel}</p>
        ) : null}
        {href ? (
          <h2 className="bill-card__title">
            <Link href={href} className="bill-card__title-link">
              {bill.title}
            </Link>
          </h2>
        ) : (
          <h2 className="bill-card__title">{bill.title}</h2>
        )}
        {bill.introducer.trim() || (isBill && (bill.cosponsorCount ?? 0) > 0) ? (
          <BillSponsorMeta
            billId={isBill ? bill.id : null}
            sponsor={{
              name: bill.introducer,
              party: bill.introducerParty,
              bioguideId: bill.introducerBioguideId,
            }}
            sponsorLabel={sponsorLabel}
            cosponsors={bill.cosponsors}
            cosponsorTotal={bill.cosponsorCount ?? 0}
            showCosponsors={isBill}
          />
        ) : null}
      </header>

      {bill.tracker ? <BillTracker tracker={bill.tracker} /> : null}

      {bill.summary ? <BillCardSummary text={bill.summary} /> : null}

      {bill.tags.length > 0 ? (
        <div className="bill-card__tags">
          {bill.tags.map((tag) => (
            <span key={tag} className="bill-tag">
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      {showVotes ? (
        <BillVoteColumns
          billId={bill.id}
          columns={bill.votes}
          viewerUserVote={viewerUserVote ?? bill.viewerUserVote}
          interactive={isBill}
          onViewerVoteChange={onViewerVoteChange}
          voteNote={voteNote}
        />
      ) : null}

      {bill.feedback ? (
        <p
          className={`bill-card__feedback bill-card__feedback--${bill.feedbackTone ?? "agree"}`}
        >
          {bill.feedback}
        </p>
      ) : null}

      {commentsHref ? (
        <div className="bill-card__engagement">
          <Link
            href={commentsHref}
            className="bill-card__comments"
            aria-label={`${bill.comments} comments`}
          >
            {commentsControl}
          </Link>
        </div>
      ) : null}
    </>
  );
}

export function BillCard({ bill }: BillCardProps) {
  const kind = bill.kind ?? "bill";
  const isBill = kind === "bill";
  const isPresidential = kind === "presidential_action";
  const isScotus = kind === "case";
  const showVotes = bill.showVotes !== false;
  const href = isBill
    ? `/bills/${bill.id}`
    : isPresidential
      ? `/presidential-actions/${encodeURIComponent(bill.id)}`
      : isScotus
        ? `/supreme-court/cases/${bill.id
            .split("/")
            .map((part) => encodeURIComponent(part))
            .join("/")}`
        : null;
  const commentTarget = commentTargetForCard(bill);
  const commentsHref = commentTarget ? commentsOpenHref(commentTarget) : null;
  const sponsorLabel = isBill
    ? "introduced by:"
    : isPresidential
      ? "president:"
      : "";

  // Whole-card carousel for legislation only (Instagram-style faces).
  if (isBill) {
    return (
      <BillCardCarousel
        bill={bill}
        renderYouSlide={({ viewerUserVote, onViewerVoteChange, voteNote }) => (
          <BillCardBody
            bill={bill}
            isBill={isBill}
            showVotes={showVotes}
            href={href}
            commentsHref={commentsHref}
            sponsorLabel={sponsorLabel}
            viewerUserVote={viewerUserVote}
            onViewerVoteChange={onViewerVoteChange}
            voteNote={voteNote}
          />
        )}
      />
    );
  }

  return (
    <article className="bill-card">
      <BillCardBody
        bill={bill}
        isBill={isBill}
        showVotes={showVotes}
        href={href}
        commentsHref={commentsHref}
        sponsorLabel={sponsorLabel}
      />
    </article>
  );
}
