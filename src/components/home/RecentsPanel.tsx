"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  clearRecentItems,
  readRecentItems,
  type RecentItem,
} from "@/lib/recents";

/**
 * Home right rail — Reddit-style recent content.
 * Always reserves rail width so the feed does not expand when empty.
 * The “recent” card itself only appears after the user opens something.
 */
export function RecentsPanel() {
  const [items, setItems] = useState<RecentItem[] | null>(null);

  useEffect(() => {
    function sync() {
      setItems(readRecentItems());
    }
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("joinhaam:recents", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("joinhaam:recents", sync);
    };
  }, []);

  const hasItems = Boolean(items && items.length > 0);

  return (
    <aside
      className="trending-panel"
      aria-label={hasItems ? "recent" : undefined}
      aria-hidden={!hasItems}
    >
      <div className="trending-panel__stack">
        {hasItems ? (
          <div className="trending-box recents-box">
            <div className="recents-box__head">
              <h2 className="recents-box__title">recent</h2>
              <button
                type="button"
                className="recents-box__clear"
                onClick={() => clearRecentItems()}
              >
                clear
              </button>
            </div>

            <ul className="recents-list">
              {items!.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="recents-item">
                    <span className="recents-item__title">{item.title}</span>
                    {item.meta ? (
                      <span className="recents-item__meta">{item.meta}</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
