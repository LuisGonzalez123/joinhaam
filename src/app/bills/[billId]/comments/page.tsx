import type { Metadata } from "next";
import { Suspense } from "react";
import { BillCommentsThread } from "@/components/bill/BillCommentsThread";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import { TrendingPanel } from "@/components/home/TrendingPanel";
import { loadBillDetail } from "@/lib/heyhaam/bill-detail";
import { siteConfig } from "@/lib/site";

type CommentsPageProps = {
  params: Promise<{ billId: string }>;
  searchParams: Promise<{ day?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: CommentsPageProps): Promise<Metadata> {
  const { billId } = await params;
  try {
    const bill = await loadBillDetail(billId);
    return {
      title: bill.title,
      alternates: { canonical: `/bills/${billId}/comments` },
    };
  } catch {
    return {
      title: `comments · ${siteConfig.name}`,
      alternates: { canonical: `/bills/${billId}/comments` },
    };
  }
}

async function CommentsBody({
  params,
  searchParams,
}: CommentsPageProps) {
  const { billId } = await params;
  const query = await searchParams;
  const dayRaw = Array.isArray(query.day) ? query.day[0] : query.day;
  const initialDay =
    dayRaw && /^\d{4}-\d{2}-\d{2}$/.test(dayRaw) ? dayRaw : undefined;

  let billTitle = "bill";
  try {
    const bill = await loadBillDetail(billId);
    billTitle = bill.title;
  } catch {
    /* keep fallback title */
  }

  return (
    <BillCommentsThread
      billId={billId}
      billTitle={billTitle}
      initialDay={initialDay}
    />
  );
}

export default function BillCommentsPage(props: CommentsPageProps) {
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
            <CommentsBody {...props} />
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
