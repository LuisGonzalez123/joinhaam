import { Suspense } from "react";
import type { FeedTab } from "@/lib/home-mock";
import { AppFooter } from "./AppFooter";
import { AppSidebar } from "./AppSidebar";
import { AppTopNav } from "./AppTopNav";
import { FeedTabs } from "./FeedTabs";
import { HomeFeed, HomeFeedFallback } from "./HomeFeed";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileSignupStrip } from "./MobileSignupStrip";
import { RecentsPanel } from "./RecentsPanel";

type HomeShellProps = {
  tab: FeedTab;
};

export function HomeShell({ tab }: HomeShellProps) {
  return (
    <div className="home-shell">
      <AppTopNav />
      <div className="home-shell__body">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <main className="home-main">
          <FeedTabs active={tab} />
          <Suspense fallback={<HomeFeedFallback tab={tab} />}>
            <HomeFeed tab={tab} />
          </Suspense>
        </main>
        <RecentsPanel />
      </div>
      <AppFooter />
      <Suspense fallback={null}>
        <MobileSignupStrip />
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
