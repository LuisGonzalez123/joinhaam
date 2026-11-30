import { Suspense, type ReactNode } from "react";
import { AppFooter } from "./AppFooter";
import { AppSidebar } from "./AppSidebar";
import { AppTopNav } from "./AppTopNav";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileSignupStrip } from "./MobileSignupStrip";
import { RecentsPanel } from "./RecentsPanel";

type AppPageShellProps = {
  children: ReactNode;
  /** Optional override for the right rail; defaults to home recents spacer. */
  aside?: ReactNode;
};

/** Shared chrome for non-feed pages (launcher, budget, register to vote). */
export function AppPageShell({ children, aside }: AppPageShellProps) {
  return (
    <div className="home-shell">
      <AppTopNav />
      <div className="home-shell__body">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <main className="home-main">{children}</main>
        {aside ?? <RecentsPanel />}
      </div>
      <AppFooter />
      <Suspense fallback={null}>
        <MobileSignupStrip />
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
