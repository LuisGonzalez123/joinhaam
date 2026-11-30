import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `profile · ${siteConfig.name}`,
  description: "your comments, positions, and account on JoinHaam.",
  alternates: { canonical: "/profile" },
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <ProfileView />;
}
