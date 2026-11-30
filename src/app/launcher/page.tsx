import type { Metadata } from "next";
import { AppPageShell } from "@/components/home/AppPageShell";
import { LauncherView } from "@/components/launcher/LauncherView";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `launcher · ${siteConfig.name}`,
  description: "federal budget, register to vote, and more.",
  alternates: { canonical: "/launcher" },
};

export default function LauncherPage() {
  return (
    <AppPageShell>
      <LauncherView />
    </AppPageShell>
  );
}
