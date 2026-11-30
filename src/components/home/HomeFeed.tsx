import { loadFeedForTab } from "@/lib/heyhaam/feed";
import type { FeedTab } from "@/lib/home-mock";
import { BillCard } from "./BillCard";

type HomeFeedProps = {
  tab: FeedTab;
};

export async function HomeFeed({ tab }: HomeFeedProps) {
  const feed = await loadFeedForTab(tab);

  return (
    <>
      {feed.error ? (
        <p className="feed-error" role="alert">
          could not load feed
        </p>
      ) : null}

      <div className="bill-list">
        {feed.items.length === 0 ? (
          <p className="feed-empty">no items yet for this tab.</p>
        ) : (
          feed.items.map((bill, index) => (
            <div key={bill.id}>
              <BillCard bill={bill} />
              {index < feed.items.length - 1 ? (
                <div className="bill-list__divider" />
              ) : null}
            </div>
          ))
        )}
      </div>
    </>
  );
}

function SkeletonCard() {
  return (
    <div className="bill-card bill-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--line skeleton--line-short" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line skeleton--line-mid" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--line-mid" />
      <div className="vote-row vote-row--skeleton">
        <div className="skeleton skeleton--vote" />
        <div className="skeleton skeleton--vote" />
        <div className="skeleton skeleton--vote" />
      </div>
    </div>
  );
}

export function HomeFeedFallback({ tab }: { tab: FeedTab }) {
  return (
    <div
      className="bill-list"
      aria-busy="true"
      aria-label={`loading ${tab}`}
    >
      <SkeletonCard />
      <div className="bill-list__divider" />
      <SkeletonCard />
    </div>
  );
}
