export type RecentItem = {
  /** Stable key (bill id, route path, member id, etc.). */
  id: string;
  href: string;
  title: string;
  meta: string;
  visitedAt: number;
};

const STORAGE_KEY = "joinhaam.recent-items";
const LEGACY_KEY = "joinhaam.recent-bills";
const MAX_RECENTS = 9;

function canUseStorage() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function isRecentItem(row: unknown): row is RecentItem {
  if (!row || typeof row !== "object") return false;
  const item = row as Partial<RecentItem>;
  return (
    typeof item.id === "string" &&
    typeof item.href === "string" &&
    typeof item.title === "string"
  );
}

function migrateLegacy(): RecentItem[] {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (row): row is { id: string; title: string; meta?: string; visitedAt?: number } =>
          !!row &&
          typeof row === "object" &&
          typeof (row as { id?: unknown }).id === "string" &&
          typeof (row as { title?: unknown }).title === "string",
      )
      .map((row) => ({
        id: `bill:${row.id}`,
        href: `/bills/${encodeURIComponent(row.id)}`,
        title: row.title,
        meta: row.meta?.trim() || "",
        visitedAt: typeof row.visitedAt === "number" ? row.visitedAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function readRecentItems(): RecentItem[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = migrateLegacy();
      if (legacy.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
        localStorage.removeItem(LEGACY_KEY);
        return legacy.slice(0, MAX_RECENTS);
      }
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecentItem).slice(0, MAX_RECENTS);
  } catch {
    return [];
  }
}

/** @deprecated use readRecentItems */
export function readRecentBills(): RecentItem[] {
  return readRecentItems();
}

export function recordRecentItem(input: {
  id: string;
  href: string;
  title: string;
  meta?: string;
}) {
  if (!canUseStorage()) return;
  const id = input.id.trim();
  const href = input.href.trim();
  const title = input.title.trim();
  if (!id || !href || !title) return;

  const next: RecentItem = {
    id,
    href,
    title,
    meta: input.meta?.trim() || "",
    visitedAt: Date.now(),
  };

  const existing = readRecentItems().filter((row) => row.id !== id);
  const merged = [next, ...existing].slice(0, MAX_RECENTS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  localStorage.removeItem(LEGACY_KEY);
  window.dispatchEvent(new CustomEvent("joinhaam:recents"));
}

/** @deprecated use recordRecentItem */
export function recordRecentBill(input: {
  id: string;
  title: string;
  meta?: string;
}) {
  recordRecentItem({
    id: `bill:${input.id}`,
    href: `/bills/${encodeURIComponent(input.id)}`,
    title: input.title,
    meta: input.meta,
  });
}

export function clearRecentItems() {
  if (!canUseStorage()) return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_KEY);
  window.dispatchEvent(new CustomEvent("joinhaam:recents"));
}

/** @deprecated use clearRecentItems */
export function clearRecentBills() {
  clearRecentItems();
}

/** @deprecated use RecentItem */
export type RecentBill = RecentItem;
