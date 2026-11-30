import Link from "next/link";
import { RecordRecentItem } from "@/components/home/RecordRecentItem";

const LAUNCHER_ITEMS = [
  {
    href: "/budget",
    emoji: "💰",
    label: "federal budget",
  },
  {
    href: "/register-to-vote",
    emoji: "🗳️",
    label: "register to vote",
  },
] as const;

export function LauncherView() {
  return (
    <article className="launcher-page">
      <RecordRecentItem
        id="page:launcher"
        href="/launcher"
        title="launcher"
        meta="launcher"
      />
      <h1 className="sr-only">launcher</h1>

      <div className="launcher-chips" role="list">
        {LAUNCHER_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="launcher-chip"
            role="listitem"
          >
            <span className="launcher-chip__emoji" aria-hidden>
              {item.emoji}
            </span>
            <span className="launcher-chip__label">{item.label}</span>
          </Link>
        ))}
      </div>
    </article>
  );
}
