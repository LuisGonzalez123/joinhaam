import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeShell } from "@/components/home/HomeShell";
import { parseFeedTab } from "@/lib/home-mock";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: siteConfig.name },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

type HomePageProps = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

async function HomePageContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const tab = parseFeedTab(rawTab);
  return <HomeShell tab={tab} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<HomeShell tab="house" />}>
      <HomePageContent searchParams={searchParams} />
    </Suspense>
  );
}
