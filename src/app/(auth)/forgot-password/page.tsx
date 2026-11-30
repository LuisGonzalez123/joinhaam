import type { Metadata } from "next";
import { OpenAuthOnMount } from "@/components/auth/OpenAuthOnMount";

export const metadata: Metadata = {
  title: "forgot password",
};

export default function ForgotPasswordPage() {
  return <OpenAuthOnMount view="forgot" />;
}
