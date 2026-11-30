import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageShell } from "@/components/home/AppPageShell";
import {
  pickString,
  TargetTopicError,
  TargetTopicView,
} from "@/components/comments/TargetTopicView";
import { getSupremeCourtJustice } from "@/lib/heyhaam/client";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ justiceId: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { justiceId } = await params;
  return {
    title: `justice · ${siteConfig.name}`,
    alternates: {
      canonical: `/supreme-court/justices/${encodeURIComponent(justiceId)}`,
    },
  };
}

async function JusticeBody({ params }: PageProps) {
  const { justiceId } = await params;
  try {
    const raw = await getSupremeCourtJustice(justiceId);
    const title =
      pickString(raw, ["name", "full_name", "title"]) ?? justiceId.replace(/_/g, " ");
    const subtitle = pickString(raw, ["role", "title"]);
    const body = pickString(raw, ["biography", "bio", "summary"]);
    return (
      <AppPageShell>
        <TargetTopicView
          target={{ kind: "justice", id: justiceId }}
          title={title}
          subtitle={subtitle}
          body={body}
          backHref="/"
        />
      </AppPageShell>
    );
  } catch {
    return (
      <AppPageShell>
        <TargetTopicError title="justice" />
      </AppPageShell>
    );
  }
}

export default function JusticePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <JusticeBody params={params} />
    </Suspense>
  );
}
