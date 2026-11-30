"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";
import type { RegisterToVoteStateView } from "@/lib/heyhaam/voting-types";

type RegisterToVoteViewProps = {
  states: RegisterToVoteStateView[];
};

export function RegisterToVoteView({ states }: RegisterToVoteViewProps) {
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return states;
    return states.filter(
      (state) =>
        state.name.includes(q) ||
        state.code.toLowerCase().includes(q),
    );
  }, [query, states]);

  function openState(state: RegisterToVoteStateView) {
    if (!state.registrationUrl) {
      setNotice(`no registration link yet for ${state.name}`);
      return;
    }
    setNotice(`opening voter registration for ${state.name}…`);
    window.open(state.registrationUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <article className="vote-reg-page">
      <RecordRecentItem
        id="launcher:register-to-vote"
        href="/register-to-vote"
        title="register to vote"
        meta="pick your state"
      />
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/launcher" className="bill-detail__back" aria-label="back to launcher">
          ←
        </Link>
      </nav>

      <header className="vote-reg-page__header">
        <h1 className="vote-reg-page__title">register to vote</h1>
        <p className="vote-reg-page__hint">pick your state</p>
      </header>

      <label className="vote-reg-page__search">
        <span className="sr-only">search states</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="search states"
          autoComplete="off"
        />
      </label>

      {notice ? <p className="vote-reg-page__notice">{notice}</p> : null}

      <ul className="vote-reg-list">
        {filtered.map((state) => (
          <li key={state.id}>
            <button
              type="button"
              className="vote-reg-row"
              onClick={() => openState(state)}
            >
              <span className="vote-reg-row__emoji" aria-hidden>
                {state.emojis}
              </span>
              <span className="vote-reg-row__copy">
                <span className="vote-reg-row__name">{state.name}</span>
                {state.authority ? (
                  <span className="vote-reg-row__meta">{state.authority}</span>
                ) : null}
              </span>
              <span className="vote-reg-row__chevron" aria-hidden>
                ›
              </span>
            </button>
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <p className="vote-reg-page__empty">no states match that search.</p>
      ) : null}
    </article>
  );
}

export function RegisterToVoteError() {
  return (
    <article className="vote-reg-page">
      <nav className="bill-detail__crumb" aria-label="Back">
        <Link href="/launcher" className="bill-detail__back" aria-label="back to launcher">
          ←
        </Link>
      </nav>
      <h1 className="vote-reg-page__title">register to vote</h1>
      <p className="feed-error" role="alert">
        could not load registration links.
      </p>
    </article>
  );
}
