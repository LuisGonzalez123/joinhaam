"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { HeartIcon } from "@/components/home/Icons";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { BillActivityCard } from "@/components/profile/BillActivityCard";
import { ProfileAside } from "@/components/profile/ProfileAside";
import {
  HeyhaamAuthError,
  heyhaamAuthFetch,
} from "@/lib/heyhaam/auth-client";
import { toggleCommentLike } from "@/lib/heyhaam/comments";
import { relativeTimeLabel } from "@/lib/heyhaam/fyp";
import {
  mapMyComment,
  mapMyPosition,
  mapProfileHeader,
  mapProfileStats,
  type ProfileCommentView,
  type ProfileHeaderView,
  type ProfilePositionView,
  type ProfileStatView,
} from "@/lib/heyhaam/profile";
import type {
  ApiMyCommentsPage,
  ApiMyPositionsPage,
  ApiUserProfile,
} from "@/lib/heyhaam/user-types";

type ProfileTab = "comments" | "legislation";

export function ProfileView() {
  const { user, loading: authLoading, openAuth } = useAuth();
  const [header, setHeader] = useState<ProfileHeaderView | null>(null);
  const [stats, setStats] = useState<ProfileStatView[]>([]);
  const [tab, setTab] = useState<ProfileTab>("comments");
  const [comments, setComments] = useState<ProfileCommentView[]>([]);
  const [positions, setPositions] = useState<ProfilePositionView[]>([]);
  const [positionsCursor, setPositionsCursor] = useState<string | null>(null);
  const [positionsHasMore, setPositionsHasMore] = useState(false);
  const [positionsLoading, setPositionsLoading] = useState(false);
  const [positionsLoadingMore, setPositionsLoadingMore] = useState(false);
  const [positionsError, setPositionsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likePendingId, setLikePendingId] = useState<string | null>(null);

  const loadPositions = useCallback(
    async (options?: { cursor?: string | null; append?: boolean }) => {
      const append = Boolean(options?.append);
      if (append) setPositionsLoadingMore(true);
      else {
        setPositionsLoading(true);
        setPositionsError(null);
      }

      try {
        const page = await heyhaamAuthFetch<ApiMyPositionsPage>(
          "users/me/positions/",
          {
            searchParams: {
              page_size: 20,
              cursor: options?.cursor || undefined,
            },
          },
        );
        const mapped = page.results.map(mapMyPosition);
        setPositions((prev) => (append ? [...prev, ...mapped] : mapped));
        const next = page.pagination.next_cursor?.trim() || null;
        setPositionsCursor(next);
        setPositionsHasMore(Boolean(page.pagination.has_more && next));
        setPositionsError(null);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message.toLowerCase()
            : "could not load legislation activity";
        if (!append) {
          setPositions([]);
          setPositionsCursor(null);
          setPositionsHasMore(false);
        }
        setPositionsError(
          message.includes("failed to fetch")
            ? "could not load legislation activity"
            : message,
        );
      } finally {
        setPositionsLoading(false);
        setPositionsLoadingMore(false);
      }
    },
    [],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const emptyComments = {
        results: [] as ApiMyCommentsPage["results"],
        pagination: { has_more: false },
      };

      // Auth is the Supabase session cookie via /api/heyhaam (no Bearer in browser).
      const [me, commentsPage] = await Promise.all([
        heyhaamAuthFetch<ApiUserProfile>("users/me/"),
        heyhaamAuthFetch<ApiMyCommentsPage>("users/me/comments/", {
          searchParams: { page_size: 20 },
        }).catch(() => emptyComments),
      ]);

      setHeader(mapProfileHeader(me));
      setStats(mapProfileStats(me));
      setComments(commentsPage.results.map(mapMyComment));
      await loadPositions();
    } catch (err) {
      if (err instanceof HeyhaamAuthError && err.status === 401) {
        openAuth("login");
      }
      const raw =
        err instanceof Error ? err.message.toLowerCase() : "could not load profile";
      setError(
        raw.includes("failed to fetch")
          ? "could not reach the profile api. try again."
          : raw,
      );
    } finally {
      setLoading(false);
    }
  }, [openAuth, loadPositions]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      setHeader(null);
      return;
    }
    void load();
  }, [authLoading, user, load]);

  async function handleLike(item: ProfileCommentView) {
    if (!item.commentId || likePendingId) return;
    if (!user) {
      openAuth("login");
      return;
    }
    setLikePendingId(item.id);
    const previous = item;
    setComments((rows) =>
      rows.map((row) =>
        row.id === item.id
          ? {
              ...row,
              hasLiked: !row.hasLiked,
              likeCount: Math.max(0, row.likeCount + (row.hasLiked ? -1 : 1)),
            }
          : row,
      ),
    );
    try {
      const result = await toggleCommentLike({
        commentId: item.commentId,
        liked: item.hasLiked,
      });
      setComments((rows) =>
        rows.map((row) =>
          row.id === item.id
            ? {
                ...row,
                hasLiked: result.liked,
                likeCount: result.likeCount,
              }
            : row,
        ),
      );
    } catch {
      setComments((rows) =>
        rows.map((row) => (row.id === item.id ? previous : row)),
      );
    } finally {
      setLikePendingId(null);
    }
  }

  return (
    <div className="home-shell">
      <AppTopNav />
      <div className="home-shell__body">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <main className="home-main">
          <div className="profile-page">
            <nav className="bill-detail__crumb" aria-label="Back">
              <Link
                href="/"
                className="bill-detail__back"
                aria-label="back to feed"
              >
                ←
              </Link>
            </nav>

            {authLoading || loading ? (
              <div className="profile-page__loading" aria-busy="true">
                <div className="skeleton skeleton--title" />
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--block" />
              </div>
            ) : !user ? (
              <div className="profile-page__gate">
                <h1 className="profile-page__title">your profile</h1>
                <p className="profile-page__copy">
                  sign in to see your comments, positions, and account.
                </p>
                <div className="profile-page__gate-actions">
                  <button
                    type="button"
                    className="auth-nav-btn auth-nav-btn--solid"
                    onClick={() => openAuth("login")}
                  >
                    log in
                  </button>
                  <button
                    type="button"
                    className="auth-nav-btn auth-nav-btn--ghost"
                    onClick={() => openAuth("signup")}
                  >
                    sign up
                  </button>
                </div>
              </div>
            ) : error ? (
              <p className="feed-error" role="alert">
                {error}
              </p>
            ) : header ? (
              <>
                <header className="profile-header">
                  <div
                    className="profile-header__avatar"
                    style={{
                      background: `linear-gradient(160deg, color-mix(in srgb, ${header.avatarColor} 45%, white), ${header.avatarColor}, color-mix(in srgb, ${header.avatarColor} 70%, black))`,
                    }}
                    aria-hidden
                  >
                    {header.avatarEmoji}
                  </div>
                  <div className="profile-header__text">
                    <h1 className="profile-header__handle">
                      {header.handleLabel}
                    </h1>
                    <p className="profile-header__location">
                      {header.locationLine}
                    </p>
                    <p className="profile-header__bio">{header.bio}</p>
                  </div>
                </header>

                <div
                  className="profile-stats profile-stats--main"
                  aria-label="profile stats"
                >
                  {stats.map((stat) => (
                    <div key={stat.id} className="profile-stat">
                      <span className="profile-stat__label">{stat.label}</span>
                      <span className="profile-stat__value">{stat.value}</span>
                    </div>
                  ))}
                </div>

                <div
                  className="profile-tabs"
                  role="tablist"
                  aria-label="profile sections"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "comments"}
                    className={`profile-tab${tab === "comments" ? " is-active" : ""}`}
                    onClick={() => setTab("comments")}
                  >
                    comments
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "legislation"}
                    className={`profile-tab${tab === "legislation" ? " is-active" : ""}`}
                    onClick={() => setTab("legislation")}
                  >
                    legislation
                  </button>
                </div>

                {tab === "comments" ? (
                  <section className="profile-list" aria-label="your comments">
                    {comments.length === 0 ? (
                      <p className="feed-empty">no comments yet.</p>
                    ) : (
                      comments.map((item) => {
                        const relative = relativeTimeLabel(item.createdAt);
                        return (
                          <article key={item.id} className="profile-comment">
                            <p className="profile-comment__target">
                              {item.targetHref ? (
                                <Link href={item.targetHref}>
                                  {item.targetLabel}
                                </Link>
                              ) : (
                                item.targetLabel
                              )}
                            </p>
                            <p className="profile-comment__body">{item.body}</p>
                            <div className="profile-comment__footer">
                              {item.createdAt && relative ? (
                                <time
                                  className="profile-comment__meta"
                                  dateTime={item.createdAt}
                                >
                                  {relative}
                                </time>
                              ) : (
                                <span className="profile-comment__meta" />
                              )}
                              <button
                                type="button"
                                className={`profile-comment__like${item.hasLiked ? " is-liked" : ""}`}
                                disabled={
                                  !item.commentId || likePendingId === item.id
                                }
                                aria-label={
                                  item.hasLiked ? "unlike comment" : "like comment"
                                }
                                onClick={() => void handleLike(item)}
                              >
                                <HeartIcon
                                  size={16}
                                  className="profile-comment__like-icon"
                                />
                                <span>{item.likeCount}</span>
                              </button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </section>
                ) : (
                  <section
                    className="profile-list"
                    aria-label="your bill positions"
                  >
                    {positionsLoading && positions.length === 0 ? (
                      <p className="feed-empty">loading legislation…</p>
                    ) : positionsError && positions.length === 0 ? (
                      <div className="profile-list__state">
                        <p className="feed-empty">{positionsError}</p>
                        <button
                          type="button"
                          className="auth-nav-btn auth-nav-btn--ghost"
                          onClick={() => void loadPositions()}
                        >
                          retry
                        </button>
                      </div>
                    ) : positions.length === 0 ? (
                      <div className="profile-list__state">
                        <p className="feed-empty">
                          no legislation activity yet.
                        </p>
                        <p className="profile-list__hint">
                          your bill positions show up here when you vote yes, no,
                          or no vote on a bill.
                        </p>
                      </div>
                    ) : (
                      <>
                        {positions.map((item) => (
                          <BillActivityCard key={item.id} position={item} />
                        ))}
                        {positionsHasMore ? (
                          <button
                            type="button"
                            className="profile-list__more"
                            disabled={positionsLoadingMore}
                            onClick={() =>
                              void loadPositions({
                                cursor: positionsCursor,
                                append: true,
                              })
                            }
                          >
                            {positionsLoadingMore ? "loading…" : "load more"}
                          </button>
                        ) : null}
                      </>
                    )}
                  </section>
                )}
              </>
            ) : null}
          </div>
        </main>
        <ProfileAside
          header={user && !error ? header : null}
          stats={user && !error ? stats : []}
          loading={Boolean(user) && (authLoading || loading)}
        />
      </div>
      <AppFooter />
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
