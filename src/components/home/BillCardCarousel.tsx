"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
} from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { heyhaamAuthFetch } from "@/lib/heyhaam/auth-client";
import {
  setBillPosition,
  type BillPositionValue,
} from "@/lib/heyhaam/positions";
import type { ApiBillDetailScreen } from "@/lib/heyhaam/types";
import {
  parseViewerUserVoteFromUnknown,
  parseViewerVoteNoteFromUnknown,
} from "@/lib/heyhaam/viewer-vote";
import {
  hasRepNames,
  yourRepCardsFromVotes,
  type YourRepCard,
} from "@/lib/heyhaam/your-reps";
import type { BillCardData, ViewerUserVote, VoteColumn } from "@/lib/home-mock";

type YouSlideApi = {
  viewerUserVote: ViewerUserVote | null;
  onViewerVoteChange: (vote: BillPositionValue | null) => void;
  voteNote: string;
};

type BillCardCarouselProps = {
  bill: BillCardData;
  renderYouSlide: (api: YouSlideApi) => ReactNode;
};

type StanceBucket = "yea" | "nay" | "no_vote" | null;

function repsFromColumns(columns: VoteColumn[]): YourRepCard[] {
  const reps: YourRepCard[] = [];
  for (const col of columns) {
    const position =
      col.label === "yes" ? "yea" : col.label === "no" ? "nay" : "no_vote";
    for (const name of col.names) {
      reps.push({
        name,
        party: null,
        imageUrl: null,
        position,
        bioguideId: null,
      });
    }
  }
  return reps;
}

function toBucket(position: string | null | undefined): StanceBucket {
  const value = (position ?? "").trim().toLowerCase();
  if (value === "yea" || value === "yes") return "yea";
  if (value === "nay" || value === "no") return "nay";
  if (
    value === "no_vote" ||
    value === "not_voting" ||
    value === "nv" ||
    value === "present" ||
    value === "no vote"
  ) {
    return "no_vote";
  }
  return null;
}

function bucketWord(bucket: StanceBucket): string {
  if (bucket === "yea") return "yes";
  if (bucket === "nay") return "no";
  if (bucket === "no_vote") return "no vote";
  return "no stance";
}

function compareStances(
  you: StanceBucket,
  rep: StanceBucket,
): "agree" | "disagree" | "open" {
  if (!you || !rep) return "open";
  if (you === "no_vote" || rep === "no_vote") return "open";
  return you === rep ? "agree" : "disagree";
}

function stanceToneClass(bucket: StanceBucket): string {
  if (bucket === "yea") return "yea";
  if (bucket === "nay") return "nay";
  if (bucket === "no_vote") return "no_vote";
  return "none";
}

/**
 * Whole-card Instagram carousel for bills.
 * Slide 1 = full card (you). Slide 2 = all reps + agree/differ.
 */
export function BillCardCarousel({
  bill,
  renderYouSlide,
}: BillCardCarouselProps) {
  const { user, loading: authLoading, openAuth } = useAuth();
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [reps, setReps] = useState<YourRepCard[]>(() =>
    repsFromColumns(bill.votes),
  );
  const [yourStance, setYourStance] = useState<ViewerUserVote | null>(
    () => bill.viewerUserVote ?? null,
  );
  const [voteNote, setVoteNote] = useState("");
  const [noteDirty, setNoteDirty] = useState(false);
  const noteDirtyRef = useRef(false);
  const [notePending, setNotePending] = useState(false);

  noteDirtyRef.current = noteDirty;

  const href = `/bills/${bill.id}`;
  const title = bill.title;

  useEffect(() => {
    setYourStance(bill.viewerUserVote ?? null);
  }, [bill.viewerUserVote]);

  useEffect(() => {
    if (hasRepNames(bill.votes)) {
      setReps(repsFromColumns(bill.votes));
    }
  }, [bill.votes]);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    void (async () => {
      try {
        const screen = await heyhaamAuthFetch<ApiBillDetailScreen>(
          `screens/bill-detail/${encodeURIComponent(bill.id)}/`,
        );
        if (cancelled) return;

        const nextReps = yourRepCardsFromVotes(screen.your_reps_votes);
        if (nextReps.length) setReps(nextReps);

        const viewer = screen.viewer ?? screen.bill.viewer;
        const viewerVote = parseViewerUserVoteFromUnknown(viewer);
        if (viewerVote) setYourStance(viewerVote);

        const note = parseViewerVoteNoteFromUnknown(viewer);
        if (note && !noteDirtyRef.current) setVoteNote(note);
      } catch {
        // keep column-derived / empty
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, bill.id, user]);

  const onViewerVoteChange = useCallback((vote: BillPositionValue | null) => {
    setYourStance(vote);
    if (vote == null) {
      setVoteNote("");
      setNoteDirty(false);
    }
  }, []);

  async function saveNote() {
    if (!noteDirty || notePending) return;
    if (!user) {
      openAuth("login");
      return;
    }
    if (!yourStance) return;

    setNotePending(true);
    try {
      await setBillPosition(bill.id, yourStance, {
        note: voteNote.trim() || undefined,
      });
      setVoteNote(voteNote.trim());
      setNoteDirty(false);
    } catch (err) {
      const status =
        err && typeof err === "object" && "status" in err
          ? Number((err as { status: number }).status)
          : 0;
      if (status === 401) openAuth("login");
    } finally {
      setNotePending(false);
    }
  }

  function onNoteKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
  }

  const youBucket = toBucket(yourStance);
  const compared = reps
    .map((rep) => compareStances(youBucket, toBucket(rep.position)))
    .filter((value) => value !== "open");
  const agreeCount = compared.filter((value) => value === "agree").length;
  const disagreeCount = compared.filter((value) => value === "disagree").length;
  const comparedTotal = compared.length;

  const showSignInSlide = !user && !authLoading && reps.length === 0;
  const showDistrictSlide = Boolean(user) && reps.length === 0;
  const showRepsSlide = reps.length > 0;
  const showSecondSlide = showRepsSlide || showSignInSlide || showDistrictSlide;
  const slideCount = showSecondSlide ? 2 : 1;

  const syncPage = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const width = el.clientWidth;
    if (width <= 0) return;
    setPage(Math.round(el.scrollLeft / width));
  }, []);

  function onTrackScroll(event: UIEvent<HTMLDivElement>) {
    const el = event.currentTarget;
    const width = el.clientWidth;
    if (width <= 0) return;
    setPage(Math.round(el.scrollLeft / width));
  }

  function goToPage(index: number) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setPage(index);
  }

  useEffect(() => {
    syncPage();
  }, [slideCount, syncPage]);

  return (
    <article className="bill-card bill-card--carousel">
      <div
        ref={trackRef}
        className="bill-card__carousel-track"
        onScroll={onTrackScroll}
        aria-label="bill card carousel"
      >
        <div className="bill-card__carousel-slide" data-slide="you">
          {renderYouSlide({
            viewerUserVote: yourStance,
            onViewerVoteChange,
            voteNote,
          })}
        </div>

        {showRepsSlide ? (
          <div className="bill-card__carousel-slide bill-card__carousel-slide--rep">
            <Link href={href} className="bill-card__yvr-kicker">
              {title}
            </Link>

            <div
              className={`bill-card__yvr-youbar bill-card__yvr-youbar--${stanceToneClass(youBucket)}`}
            >
              <div className="bill-card__yvr-youbar-main">
                <div className="bill-card__yvr-youbar-top">
                  <span className="bill-card__yvr-youbar-label">you</span>
                  <span
                    className={`bill-card__yvr-pill bill-card__yvr-pill--${stanceToneClass(youBucket)}`}
                  >
                    {bucketWord(youBucket)}
                  </span>
                </div>
                <label className="bill-card__yvr-note">
                  <span className="visually-hidden">note about your vote</span>
                  <input
                    className="bill-card__yvr-note-input"
                    type="text"
                    maxLength={140}
                    placeholder="add a note about your vote"
                    value={voteNote}
                    disabled={notePending || !yourStance}
                    onChange={(event) => {
                      setVoteNote(event.target.value);
                      setNoteDirty(true);
                    }}
                    onBlur={() => void saveNote()}
                    onKeyDown={onNoteKeyDown}
                    onClick={(event) => event.stopPropagation()}
                  />
                </label>
              </div>
            </div>

            {comparedTotal > 0 ? (
              <div className="bill-card__yvr-stats" aria-label="your reps summary">
                <div className="bill-card__yvr-stat bill-card__yvr-stat--agree">
                  <span className="bill-card__yvr-stat-value">{agreeCount}</span>
                  <span className="bill-card__yvr-stat-label">agree</span>
                </div>
                <div className="bill-card__yvr-stat bill-card__yvr-stat--disagree">
                  <span className="bill-card__yvr-stat-value">
                    {disagreeCount}
                  </span>
                  <span className="bill-card__yvr-stat-label">differ</span>
                </div>
              </div>
            ) : null}

            <div className="bill-card__yvr-list" aria-label="your representatives">
              {reps.map((rep) => {
                const repBucket = toBucket(rep.position);
                const match = compareStances(youBucket, repBucket);
                const rowClass = `bill-card__yvr-row bill-card__yvr-row--${stanceToneClass(repBucket)}`;
                const memberHref = rep.bioguideId
                  ? `/members/${encodeURIComponent(rep.bioguideId)}`
                  : null;

                const body = (
                  <>
                    <span className="bill-card__yvr-row-name">{rep.name}</span>
                    <div className="bill-card__yvr-row-meta">
                      <span
                        className={`bill-card__yvr-pill bill-card__yvr-pill--${stanceToneClass(repBucket)}`}
                      >
                        {bucketWord(repBucket)}
                      </span>
                      {match !== "open" ? (
                        <span
                          className={`bill-card__yvr-match bill-card__yvr-match--${match}`}
                        >
                          {match === "agree" ? "agree" : "differ"}
                        </span>
                      ) : null}
                    </div>
                  </>
                );

                return memberHref ? (
                  <Link
                    key={`${rep.bioguideId ?? rep.name}-${rep.position}`}
                    href={memberHref}
                    className={`${rowClass} bill-card__yvr-row--link`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div
                    key={`${rep.bioguideId ?? rep.name}-${rep.position}`}
                    className={rowClass}
                  >
                    {body}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {showSignInSlide ? (
          <div className="bill-card__carousel-slide bill-card__carousel-slide--rep">
            <Link href={href} className="bill-card__yvr-kicker">
              {title}
            </Link>
            <div className="bill-card__yvr-empty">
              <p className="bill-card__yvr-hint">
                sign in to compare with your reps
              </p>
              <button
                type="button"
                className="bill-card__yvr-login"
                onClick={() => openAuth("login")}
              >
                log in
              </button>
            </div>
          </div>
        ) : null}

        {showDistrictSlide ? (
          <div className="bill-card__carousel-slide bill-card__carousel-slide--rep">
            <Link href={href} className="bill-card__yvr-kicker">
              {title}
            </Link>
            <div className="bill-card__yvr-empty">
              <p className="bill-card__yvr-hint">
                add your district to unlock your reps
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {slideCount > 1 ? (
        <div
          className="bill-card__carousel-dots"
          role="tablist"
          aria-label="card pages"
        >
          {Array.from({ length: slideCount }, (_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              className={`bill-card__carousel-dot${page === index ? " is-active" : ""}`}
              aria-selected={page === index}
              aria-label={index === 0 ? "your card" : "your reps"}
              onClick={() => goToPage(index)}
            />
          ))}
        </div>
      ) : null}
    </article>
  );
}
