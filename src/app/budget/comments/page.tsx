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
  title: `federal budget comments · ${siteConfig.name}`,
  alternates: { canonical: "/budget/comments" },
};

async function Body({ searchParams }: PageProps) {
  const query = await searchParams;
  return (
    <TargetCommentsThread
      target={{ kind: "budget" }}
      title="federal budget"
      initialDay={parseDayParam(query.day)}
    />
  );
}

export default function BudgetCommentsPage(props: PageProps) {
  return (
    <CommentsThreadPageShell>
      <Body {...props} />
    </CommentsThreadPageShell>
  );
}
