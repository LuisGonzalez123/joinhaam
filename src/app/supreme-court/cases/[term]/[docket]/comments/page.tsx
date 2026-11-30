import type { Metadata } from "next";
import { AppPageShell } from "@/components/home/AppPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ term: string; docket: string }>;
  searchParams: Promise<{ day?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { term, docket } = await params;
  return {
    title: `case comments · ${siteConfig.name}`,
    alternates: {
      canonical: `/supreme-court/cases/${encodeURIComponent(term)}/${encodeURIComponent(docket)}/comments`,
    },
  };
}

export default async function ScotusCaseCommentsPage({
  params,
  searchParams,
}: PageProps) {
  const { term, docket } = await params;
  const { day } = await searchParams;
  const caseId = `${term}/${docket}`;
  return (
    <AppPageShell>
      <TargetCommentsThread
        target={{ kind: "scotus_case", id: caseId }}
        title={caseId}
        initialDay={day}
      />
    </AppPageShell>
  );
}
