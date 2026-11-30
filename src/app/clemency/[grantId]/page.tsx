import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageShell } from "@/components/home/AppPageShell";
import {
  pickString,
  TargetTopicError,
  TargetTopicView,
} from "@/components/comments/TargetTopicView";
import { getClemencyGrant } from "@/lib/heyhaam/client";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ grantId: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { grantId } = await params;
  return {
    title: `clemency · ${siteConfig.name}`,
    alternates: {
      canonical: `/clemency/${encodeURIComponent(grantId)}`,
    },
  };
}

async function ClemencyBody({ params }: PageProps) {
  const { grantId } = await params;
  try {
    const raw = await getClemencyGrant(grantId);
    const title =
      pickString(raw, ["recipient_name", "name", "title"]) ?? grantId;
    const subtitle =
      pickString(raw, ["grant_type", "grant_scope", "grant_date"]) ?? null;
    const body = pickString(raw, ["offense", "sentence", "terms_of_grant"]);
    return (
      <AppPageShell>
        <TargetTopicView
          target={{ kind: "clemency", id: grantId }}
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
        <TargetTopicError title="clemency" />
      </AppPageShell>
    );
  }
}

export default function ClemencyPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <AppPageShell>
          <p>loading</p>
        </AppPageShell>
      }
    >
      <ClemencyBody params={params} />
    </Suspense>
  );
}
