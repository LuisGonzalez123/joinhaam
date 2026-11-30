"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

export function MobileSignupStrip() {
  const { user, loading, openAuth } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Stay null until after hydrate so SSR HTML matches the first client paint.
  if (!mounted || loading || user) return null;

  return (
    <div className="mobile-signup">
      <button
        type="button"
        className="mobile-signup__cta"
        onClick={() => openAuth("signup")}
      >
        join haam — free
      </button>
    </div>
  );
}
