import type { Metadata } from "next";
import { Suspense } from "react";
import {
  PresidentialActionAside,
  PresidentialActionAsideFallback,
} from "@/components/presidential/PresidentialActionAside";
import {
  PresidentialActionDetailError,
  PresidentialActionDetailFallback,
  PresidentialActionDetailView,
} from "@/components/presidential/PresidentialActionDetailView";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import { loadPresidentialActionDetail } from "@/lib/heyhaam/presidential-detail";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ documentNumber: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { documentNumber } = await params;
  try {
    const action = await loadPresidentialActionDetail(documentNumber);
    return {
      title: action.title,
      description: action.overview.slice(0, 160),
      alternates: {
        canonical: `/presidential-actions/${encodeURIComponent(documentNumber)}`,
      },
    };
  } catch {
    return {
      title: `presidential action · ${siteConfig.name}`,
      alternates: {
        canonical: `/presidential-actions/${encodeURIComponent(documentNumber)}`,
      },
    };
  }
}

async function PresidentialActionBody({
  params,
}: {
  params: Promise<{ documentNumber: string }>;
}) {
  const { documentNumber } = await params;
  try {
    const action = await loadPresidentialActionDetail(documentNumber);
    return (
      <>
        <main className="home-main">
          <PresidentialActionDetailView action={action} />
        </main>
        <PresidentialActionAside action={action} />
      </>
    );
  } catch {
    return (
      <>
        <main className="home-main">
          <PresidentialActionDetailError />
        </main>
        <PresidentialActionAsideFallback />
      </>
    );
  }
}

export default function PresidentialActionPage({ params }: PageProps) {
  return (
    <div className="home-shell">
      <AppTopNav />
      <div className="home-shell__body">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <Suspense
          fallback={
            <>
              <main className="home-main">
                <PresidentialActionDetailFallback />
              </main>
              <PresidentialActionAsideFallback />
            </>
          }
        >
          <PresidentialActionBody params={params} />
        </Suspense>
      </div>
      <AppFooter />
      <Suspense fallback={null}>
        <MobileSignupStrip />
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
