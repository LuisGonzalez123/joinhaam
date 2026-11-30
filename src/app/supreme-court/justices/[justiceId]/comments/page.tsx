import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageShell } from "@/components/home/AppPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ justiceId: string }>;
  searchParams: Promise<{ day?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { justiceId } = await params;
  return {
    title: `justice comments · ${siteConfig.name}`,
    alternates: {
      canonical: `/supreme-court/justices/${encodeURIComponent(justiceId)}/comments`,
    },
  };
}

async function JusticeCommentsBody({ params, searchParams }: PageProps) {
  const { justiceId } = await params;
  const { day } = await searchParams;
  const title = justiceId.replace(/_/g, " ");
  return (
    <AppPageShell>
      <TargetCommentsThread
        target={{ kind: "justice", id: justiceId }}
        title={title}
        initialDay={day}
      />
    </AppPageShell>
  );
}

export default function JusticeCommentsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <JusticeCommentsBody {...props} />
    </Suspense>
  );
}
