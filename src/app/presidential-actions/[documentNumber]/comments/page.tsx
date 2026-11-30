import type { Metadata } from "next";
import { AppPageShell } from "@/components/home/AppPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ documentNumber: string }>;
  searchParams: Promise<{ day?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { documentNumber } = await params;
  return {
    title: `presidential action comments · ${siteConfig.name}`,
    alternates: {
      canonical: `/presidential-actions/${encodeURIComponent(documentNumber)}/comments`,
    },
  };
}

export default async function PresidentialActionCommentsPage({
  params,
  searchParams,
}: PageProps) {
  const { documentNumber } = await params;
  const { day } = await searchParams;
  return (
    <AppPageShell>
      <TargetCommentsThread
        target={{ kind: "presidential_action", id: documentNumber }}
        title={documentNumber}
        initialDay={day}
      />
    </AppPageShell>
  );
}
