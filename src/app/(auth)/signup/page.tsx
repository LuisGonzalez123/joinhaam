import type { Metadata } from "next";
import { OpenAuthOnMount } from "@/components/auth/OpenAuthOnMount";

export const metadata: Metadata = {
  title: "sign up",
};

export default function SignupPage() {
  return <OpenAuthOnMount view="signup" />;
}
