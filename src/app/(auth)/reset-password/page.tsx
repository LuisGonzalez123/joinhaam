import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "new password",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell title="choose a new password">
      <ResetPasswordForm />
    </AuthShell>
  );
}
