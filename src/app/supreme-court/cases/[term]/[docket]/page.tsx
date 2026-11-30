import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ScotusCaseAside,
  ScotusCaseAsideFallback,
} from "@/components/scotus/ScotusCaseAside";
import {
  ScotusCaseDetailError,
  ScotusCaseDetailFallback,
  ScotusCaseDetailView,
} from "@/components/scotus/ScotusCaseDetailView";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import { loadScotusCaseDetail } from "@/lib/heyhaam/scotus-detail";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ term: string; docket: string }>;
};

function caseIdFrom(term: string, docket: string): string {
  return `${term}/${docket}`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { term, docket } = await params;
  const caseId = caseIdFrom(term, docket);
  try {
    const detail = await loadScotusCaseDetail(caseId);
    return {
      title: detail.title,
      description: detail.overview.slice(0, 160),
      alternates: {
        canonical: `/supreme-court/cases/${encodeURIComponent(term)}/${encodeURIComponent(docket)}`,
      },
    };
  } catch {
    return {
      title: `supreme court case · ${siteConfig.name}`,
      alternates: {
        canonical: `/supreme-court/cases/${encodeURIComponent(term)}/${encodeURIComponent(docket)}`,
      },
    };
  }
}

async function ScotusCaseBody({
  params,
}: {
  params: Promise<{ term: string; docket: string }>;
}) {
  const { term, docket } = await params;
  const caseId = caseIdFrom(term, docket);
  try {
    const detail = await loadScotusCaseDetail(caseId);
    return (
      <>
        <main className="home-main">
          <ScotusCaseDetailView caseDetail={detail} />
        </main>
        <ScotusCaseAside caseDetail={detail} />
      </>
    );
  } catch {
    return (
      <>
        <main className="home-main">
          <ScotusCaseDetailError />
        </main>
        <ScotusCaseAsideFallback />
      </>
    );
  }
}

export default function ScotusCasePage({ params }: PageProps) {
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
                <ScotusCaseDetailFallback />
              </main>
              <ScotusCaseAsideFallback />
            </>
          }
        >
          <ScotusCaseBody params={params} />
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
