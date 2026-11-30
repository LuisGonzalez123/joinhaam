import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageShell } from "@/components/home/AppPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ grantId: string }>;
  searchParams: Promise<{ day?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { grantId } = await params;
  return {
    title: `clemency comments · ${siteConfig.name}`,
    alternates: {
      canonical: `/clemency/${encodeURIComponent(grantId)}/comments`,
    },
  };
}

async function ClemencyCommentsBody({
  params,
  searchParams,
}: PageProps) {
  const { grantId } = await params;
  const { day } = await searchParams;
  return (
    <AppPageShell>
      <TargetCommentsThread
        target={{ kind: "clemency", id: grantId }}
        title={grantId}
        initialDay={day}
      />
    </AppPageShell>
  );
}

export default function ClemencyCommentsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <ClemencyCommentsBody {...props} />
    </Suspense>
  );
}
