import type { Metadata } from "next";
import { OpenAuthOnMount } from "@/components/auth/OpenAuthOnMount";

export const metadata: Metadata = {
  title: "log in",
};

export default function LoginPage() {
  return <OpenAuthOnMount view="login" />;
}
