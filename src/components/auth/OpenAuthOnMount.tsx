"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, type AuthModalView } from "@/components/auth/AuthProvider";

/** Opens the auth modal then returns home (keeps /login & /signup URLs working). */
export function OpenAuthOnMount({ view }: { view: AuthModalView }) {
  const { openAuth } = useAuth();
  const router = useRouter();

  useEffect(() => {
    openAuth(view);
    router.replace("/");
  }, [openAuth, router, view]);

  return null;
}
