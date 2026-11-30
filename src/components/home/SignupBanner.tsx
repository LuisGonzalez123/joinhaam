"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { EmailIcon } from "./AuthIcons";

export function SignupBanner() {
  const { user, loading, configured, openAuth } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Stay null until after hydrate so SSR HTML matches the first client paint.
  if (!mounted || loading || user) return null;

  return (
    <section className="signup-banner" aria-label="join haam">
      <p className="signup-banner__eyebrow">haam</p>
      <h2 className="signup-banner__title">join the conversation</h2>
      <p className="signup-banner__copy">
        follow congress, vote on bills, and see where you stand — create a free
        account to get started.
      </p>

      {!configured ? (
        <p className="signup-banner__copy" role="status">
          add your supabase anon key to enable sign in (see .env.example).
        </p>
      ) : null}

      <div className="signup-banner__methods">
        <button
          type="button"
          className="signup-banner__btn signup-banner__btn--primary"
          onClick={() => openAuth("signup")}
        >
          <EmailIcon className="signup-banner__btn-icon" />
          <span>continue with email</span>
        </button>
        <p className="signup-banner__soon">google · apple · phone — coming soon</p>
      </div>

      <p className="signup-banner__login">
        already on haam?{" "}
        <button
          type="button"
          className="signup-banner__login-link"
          onClick={() => openAuth("login")}
        >
          log in
        </button>
      </p>
    </section>
  );
}
