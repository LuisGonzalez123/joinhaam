import type { Metadata } from "next";
import {
  CommentsThreadPageShell,
  parseDayParam,
} from "@/components/comments/CommentsThreadPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { siteConfig } from "@/lib/site";

type PageProps = {
  searchParams: Promise<{ day?: string | string[] }>;
};

export const metadata: Metadata = {
  title: `national debt comments · ${siteConfig.name}`,
  alternates: { canonical: "/debt/comments" },
};

async function Body({ searchParams }: PageProps) {
  const query = await searchParams;
  return (
    <TargetCommentsThread
      target={{ kind: "debt" }}
      title="national debt"
      initialDay={parseDayParam(query.day)}
    />
  );
}

export default function DebtCommentsPage(props: PageProps) {
  return (
    <CommentsThreadPageShell>
      <Body {...props} />
    </CommentsThreadPageShell>
  );
}
