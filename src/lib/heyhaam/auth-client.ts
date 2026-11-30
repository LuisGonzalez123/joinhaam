"use client";

/**
 * Authenticated HeyHaam reads go through the same-origin BFF
 * (`/api/heyhaam/...`). Auth is the Supabase session cookie — do not send
 * a Bearer token from the browser.
 */
type AuthFetchOptions = {
  searchParams?: Record<string, string | number | undefined>;
};

export class HeyhaamAuthError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "HeyhaamAuthError";
    this.status = status;
  }
}

export async function heyhaamAuthFetch<T>(
  path: string,
  { searchParams }: AuthFetchOptions = {},
): Promise<T> {
  const clean = path.replace(/^\/+/, "").replace(/\/?$/, "/");
  const url = new URL(`/api/heyhaam/${clean}`, window.location.origin);

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new HeyhaamAuthError("sign in to view your profile", 401);
    }
    if (response.status === 404) {
      throw new HeyhaamAuthError("not found", 404);
    }
    if (response.status === 429) {
      throw new HeyhaamAuthError(
        "too many requests — try again in a minute",
        429,
      );
    }
    if (response.status === 504) {
      throw new HeyhaamAuthError(
        "profile service timed out — try again",
        504,
      );
    }
    throw new HeyhaamAuthError(
      `could not load (${response.status})`,
      response.status,
    );
  }

  return (await response.json()) as T;
}
