import Link from "next/link";
import { trendingItems } from "@/lib/home-mock";

export function TrendingPanel() {
  return (
    <aside className="trending-panel">
      <div className="trending-panel__stack">
        <div className="trending-box">
          <h2 className="trending-box__title">trending</h2>
          <ul className="trending-list">
            {trendingItems.map((item) => (
              <li key={item.title} className="trending-item">
                <span className="trending-item__category">{item.category}</span>
                <span className="trending-item__title">{item.title}</span>
              </li>
            ))}
          </ul>
          <Link href="/" className="trending-box__link">
            view all legislation →
          </Link>
        </div>
      </div>
    </aside>
  );
}
