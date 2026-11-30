import Link from "next/link";
import {
  feedTabToQuery,
  feedTabs,
  LIVE_FEED_TABS,
  type FeedTab,
} from "@/lib/home-mock";

type FeedTabsProps = {
  active: FeedTab;
};

export function FeedTabs({ active }: FeedTabsProps) {
  return (
    <div className="feed-tabs" role="tablist" aria-label="Feed filters">
      {feedTabs.map((tab) => {
        const isActive = tab === active;
        const isLive = LIVE_FEED_TABS.includes(tab);
        return (
          <Link
            key={tab}
            href={`/?tab=${feedTabToQuery(tab)}`}
            role="tab"
            aria-selected={isActive}
            className={`feed-tab${isActive ? " is-active" : ""}${isLive ? " feed-tab--live" : ""}`}
            prefetch
          >
            {tab}
          </Link>
        );
      })}
    </div>
  );
}
