import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BillAside,
  BillAsideFallback,
} from "@/components/bill/BillAside";
import {
  BillDetailError,
  BillDetailFallback,
  BillDetailView,
} from "@/components/bill/BillDetailView";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import { loadBillDetail } from "@/lib/heyhaam/bill-detail";
import { siteConfig } from "@/lib/site";

type BillDetailPageProps = {
  params: Promise<{ billId: string }>;
};

export async function generateMetadata({
  params,
}: BillDetailPageProps): Promise<Metadata> {
  const { billId } = await params;
  try {
    const bill = await loadBillDetail(billId);
    return {
      title: bill.title,
      description: bill.overview.slice(0, 160),
      alternates: { canonical: `/bills/${billId}` },
    };
  } catch {
    return {
      title: `bill · ${siteConfig.name}`,
      alternates: { canonical: `/bills/${billId}` },
    };
  }
}

async function BillDetailBody({
  params,
}: {
  params: Promise<{ billId: string }>;
}) {
  const { billId } = await params;
  try {
    const bill = await loadBillDetail(billId);
    return (
      <>
        <main className="home-main">
          <BillDetailView bill={bill} />
        </main>
        <BillAside bill={bill} />
      </>
    );
  } catch {
    return (
      <>
        <main className="home-main">
          <BillDetailError />
        </main>
        <BillAsideFallback />
      </>
    );
  }
}

export default function BillDetailPage({ params }: BillDetailPageProps) {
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
                <BillDetailFallback />
              </main>
              <BillAsideFallback />
            </>
          }
        >
          <BillDetailBody params={params} />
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
