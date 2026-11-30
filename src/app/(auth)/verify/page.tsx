"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

function VerifyRedirect() {
  const { openAuth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? undefined;

  useEffect(() => {
    openAuth("verify", email);
    router.replace("/");
  }, [email, openAuth, router]);

  return null;
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyRedirect />
    </Suspense>
  );
}
