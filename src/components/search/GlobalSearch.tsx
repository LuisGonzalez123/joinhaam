"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  fetchSearchPage,
  searchEntityLabel,
  searchHitHref,
  SearchRequestError,
  type SearchHit,
} from "@/lib/heyhaam/search";

const DEBOUNCE_MS = 350;

type BodyMode = "idle" | "results";

/**
 * Main top-bar universal search — mirrors mobile SearchScreen / SearchViewModel.
 */
export function GlobalSearch() {
  const inputId = useId();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const generationRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextCursorRef = useRef<string | null>(null);

  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [bodyMode, setBodyMode] = useState<BodyMode>("idle");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState<string | null>(null);

  const clearDebounce = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }, []);

  const resetToIdle = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setQuery("");
    setDraft("");
    setResults([]);
    setLoading(false);
    setLoadingMore(false);
    nextCursorRef.current = null;
    setHasMore(false);
    setError(null);
    setValidationError(null);
    setBodyMode("idle");
    setUnavailable(null);
  }, []);

  const searchNow = useCallback(
    async (raw: string, reset: boolean) => {
      const trimmed = raw.trim().slice(0, 200);
      if (!trimmed) {
        generationRef.current += 1;
        resetToIdle();
        return;
      }

      const gen = ++generationRef.current;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setQuery(trimmed);
      setBodyMode("results");
      setValidationError(null);
      setError(null);
      setUnavailable(null);
      if (reset) {
        setResults([]);
        setLoading(true);
        nextCursorRef.current = null;
        setHasMore(false);
      } else {
        setLoadingMore(true);
      }

      try {
        const page = await fetchSearchPage({
          query: trimmed,
          cursor: reset ? null : nextCursorRef.current,
          signal: controller.signal,
        });
        if (gen !== generationRef.current) return;

        setResults((prev) => {
          if (reset) return page.results;
          const seen = new Set(prev.map((hit) => hit.dedupeKey));
          const appended = page.results.filter((hit) => {
            if (seen.has(hit.dedupeKey)) return false;
            seen.add(hit.dedupeKey);
            return true;
          });
          return [...prev, ...appended];
        });
        nextCursorRef.current = page.nextCursor;
        setHasMore(page.hasMore);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (gen !== generationRef.current) return;
        if (err instanceof SearchRequestError && err.kind === "validation") {
          setValidationError(err.message);
          if (reset) setResults([]);
        } else if (err instanceof SearchRequestError) {
          setError(err.message);
        } else {
          setError("Couldn't load search results.");
        }
      } finally {
        if (gen === generationRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [resetToIdle],
  );

  function onDraftChange(value: string) {
    setDraft(value);
    setOpen(true);
    const trimmed = value.trim();
    clearDebounce();
    if (!trimmed) {
      generationRef.current += 1;
      abortRef.current?.abort();
      setQuery("");
      setResults([]);
      setLoading(false);
      setLoadingMore(false);
      nextCursorRef.current = null;
      setHasMore(false);
      setError(null);
      setValidationError(null);
      setBodyMode("idle");
      setUnavailable(null);
      return;
    }
    debounceRef.current = setTimeout(() => {
      void searchNow(trimmed, true);
    }, DEBOUNCE_MS);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    clearDebounce();
    setOpen(true);
    void searchNow(draft, true);
  }

  function onClear() {
    clearDebounce();
    generationRef.current += 1;
    abortRef.current?.abort();
    resetToIdle();
    inputRef.current?.focus();
  }

  function onUnavailable(hit: SearchHit) {
    setUnavailable(
      `${searchEntityLabel(hit.entityType)} detail isn't available on web yet.`,
    );
  }

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearDebounce();
      generationRef.current += 1;
      abortRef.current?.abort();
    };
  }, [clearDebounce]);

  const showIdle = bodyMode === "idle" && !loading;
  const showFirstPageLoading =
    loading && results.length === 0 && !validationError;
  const showEmpty =
    bodyMode === "results" &&
    !loading &&
    results.length === 0 &&
    !error &&
    !validationError;
  const showError = Boolean(error && results.length === 0);
  const showValidation = Boolean(validationError && results.length === 0);
  const showResults = results.length > 0;

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && open) {
      const first = rootRef.current?.querySelector<HTMLElement>(
        ".app-search__hit, .app-search__more, .app-search__retry",
      );
      first?.focus();
      event.preventDefault();
    }
  }

  return (
    <div
      className={`app-search${open ? " is-open" : ""}`}
      ref={rootRef}
      role="search"
    >
      <form className="app-search__form" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor={inputId}>
          search haam
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className="app-search__input"
          placeholder="search haam"
          autoComplete="off"
          enterKeyHint="search"
          value={draft}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open}
          onChange={(event) => onDraftChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onInputKeyDown}
        />
        {draft.trim() ? (
          <button
            type="button"
            className="app-search__clear"
            aria-label="clear search"
            onClick={onClear}
          >
            ✕
          </button>
        ) : null}
      </form>

      {open ? (
        <div
          className="app-search__panel"
          id={listId}
          role="listbox"
          aria-label="search results"
        >
          {unavailable ? (
            <p className="app-search__banner" role="status">
              {unavailable}
            </p>
          ) : null}

          {showIdle ? (
            <div className="app-search__state">
              <p className="app-search__prompt-title">search haam</p>
              <p className="app-search__prompt-body">
                bills, members, cases, and more.
              </p>
            </div>
          ) : null}

          {showFirstPageLoading ? (
            <div className="app-search__state" aria-busy="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="app-search__skeleton" />
              ))}
            </div>
          ) : null}

          {showValidation ? (
            <p className="app-search__state app-search__state--msg">
              {validationError}
            </p>
          ) : null}

          {showError ? (
            <div className="app-search__state app-search__state--msg">
              <p>{error}</p>
              <button
                type="button"
                className="app-search__retry"
                onClick={() => void searchNow(query || draft, true)}
              >
                retry
              </button>
            </div>
          ) : null}

          {showEmpty ? (
            <p className="app-search__state app-search__state--msg">
              no results found for &ldquo;{query}&rdquo;
            </p>
          ) : null}

          {showResults ? (
            <ul className="app-search__list">
              {results.map((hit) => {
                const href = searchHitHref(hit);
                const typeLabel = searchEntityLabel(hit.entityType);
                if (href) {
                  return (
                    <li key={hit.dedupeKey}>
                      <Link
                        href={href}
                        className="app-search__hit"
                        role="option"
                        onClick={() => setOpen(false)}
                      >
                        <span className="app-search__hit-type">{typeLabel}</span>
                        <span className="app-search__hit-title">{hit.title}</span>
                        {hit.subtitle ? (
                          <span className="app-search__hit-sub">
                            {hit.subtitle}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={hit.dedupeKey}>
                    <button
                      type="button"
                      className="app-search__hit is-muted"
                      role="option"
                      onClick={() => onUnavailable(hit)}
                    >
                      <span className="app-search__hit-type">{typeLabel}</span>
                      <span className="app-search__hit-title">{hit.title}</span>
                      {hit.subtitle ? (
                        <span className="app-search__hit-sub">
                          {hit.subtitle}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {showResults && hasMore ? (
            <button
              type="button"
              className="app-search__more"
              disabled={loadingMore}
              onClick={() => void searchNow(query, false)}
            >
              {loadingMore ? "loading…" : "load more"}
            </button>
          ) : null}

          {showResults && loading ? (
            <p className="app-search__footer-status" aria-live="polite">
              updating…
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
