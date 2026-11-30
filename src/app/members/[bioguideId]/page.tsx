import type { Metadata } from "next";
import { Suspense } from "react";
import {
  MemberProfileError,
  MemberProfileFallback,
  MemberProfileView,
} from "@/components/member/MemberProfileView";
import {
  MemberRecordAside,
  MemberRecordAsideFallback,
} from "@/components/member/MemberRecordAside";
import { AppFooter } from "@/components/home/AppFooter";
import { AppSidebar } from "@/components/home/AppSidebar";
import { AppTopNav } from "@/components/home/AppTopNav";
import { MobileBottomNav } from "@/components/home/MobileBottomNav";
import { MobileSignupStrip } from "@/components/home/MobileSignupStrip";
import {
  loadMemberActivity,
  loadMemberDetail,
} from "@/lib/heyhaam/member-detail";
import { siteConfig } from "@/lib/site";

type MemberPageProps = {
  params: Promise<{ bioguideId: string }>;
};

export async function generateMetadata({
  params,
}: MemberPageProps): Promise<Metadata> {
  const { bioguideId } = await params;
  try {
    const member = await loadMemberDetail(bioguideId);
    return {
      title: member.title,
      description: `${member.title} on JoinHaam.`,
      alternates: { canonical: `/members/${bioguideId}` },
    };
  } catch {
    return {
      title: `representative · ${siteConfig.name}`,
      alternates: { canonical: `/members/${bioguideId}` },
    };
  }
}

async function MemberBody({
  params,
}: {
  params: Promise<{ bioguideId: string }>;
}) {
  const { bioguideId } = await params;
  try {
    const [member, activity] = await Promise.all([
      loadMemberDetail(bioguideId),
      loadMemberActivity(bioguideId),
    ]);
    return (
      <>
        <main className="home-main">
          <MemberProfileView member={member} activity={activity} />
        </main>
        <MemberRecordAside member={member} />
      </>
    );
  } catch {
    return (
      <>
        <main className="home-main">
          <MemberProfileError />
        </main>
        <MemberRecordAsideFallback />
      </>
    );
  }
}

export default function MemberProfilePage({ params }: MemberPageProps) {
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
                <MemberProfileFallback />
              </main>
              <MemberRecordAsideFallback />
            </>
          }
        >
          <MemberBody params={params} />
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
