import type { Metadata } from "next";
import { Suspense } from "react";
import { ForYouView } from "@/components/fyp/ForYouView";
import { AppPageShell } from "@/components/home/AppPageShell";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `comments · ${siteConfig.name}`,
  description:
    "comments from across bills, members, and more — same feed as the HAAM app.",
  alternates: { canonical: "/for-you" },
};

export default function ForYouPage() {
  return (
    <AppPageShell>
      <Suspense fallback={<p>loading</p>}>
        <ForYouView />
      </Suspense>
    </AppPageShell>
  );
}
