import { Suspense, type ReactNode } from "react";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import { TrendingPanel } from "@/components/home/TrendingPanel";

export function CommentsThreadPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="home-shell">
      <AppTopNav />
      <div className="home-shell__body">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <main className="home-main">
          <Suspense
            fallback={
              <div className="bill-comments-thread" aria-busy="true">
                <div className="skeleton skeleton--title" />
                <div className="skeleton skeleton--block" />
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
        <TrendingPanel />
      </div>
      <AppFooter />
      <Suspense fallback={null}>
        <MobileSignupStrip />
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}

export function parseDayParam(
  dayRaw: string | string[] | undefined,
): string | undefined {
  const value = Array.isArray(dayRaw) ? dayRaw[0] : dayRaw;
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}
