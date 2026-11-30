import type { Metadata } from "next";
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

export default async function ClemencyCommentsPage({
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
