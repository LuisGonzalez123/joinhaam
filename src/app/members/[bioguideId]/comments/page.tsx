import type { Metadata } from "next";
import {
  CommentsThreadPageShell,
  parseDayParam,
} from "@/components/comments/CommentsThreadPageShell";
import { TargetCommentsThread } from "@/components/comments/TargetCommentsThread";
import { loadMemberDetail } from "@/lib/heyhaam/member-detail";
import { siteConfig } from "@/lib/site";

type PageProps = {
  params: Promise<{ bioguideId: string }>;
  searchParams: Promise<{ day?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { bioguideId } = await params;
  try {
    const member = await loadMemberDetail(bioguideId);
    return {
      title: `comments · ${member.displayName}`,
      alternates: { canonical: `/members/${bioguideId}/comments` },
    };
  } catch {
    return {
      title: `comments · ${siteConfig.name}`,
      alternates: { canonical: `/members/${bioguideId}/comments` },
    };
  }
}

async function Body({ params, searchParams }: PageProps) {
  const { bioguideId } = await params;
  const query = await searchParams;
  const initialDay = parseDayParam(query.day);

  let title = "member";
  try {
    const member = await loadMemberDetail(bioguideId);
    title = member.displayName;
  } catch {
    /* keep fallback */
  }

  return (
    <TargetCommentsThread
      target={{ kind: "member", id: bioguideId }}
      title={title}
      initialDay={initialDay}
    />
  );
}

export default function MemberCommentsPage(props: PageProps) {
  return (
    <CommentsThreadPageShell>
      <Body {...props} />
    </CommentsThreadPageShell>
  );
}
