"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { GuestMenu } from "./GuestMenu";
import { BellIcon } from "./Icons";
import { ProfileMenu } from "./ProfileMenu";

export function AuthNavActions() {
  const { user, loading, openAuth } = useAuth();

  if (loading) {
    return (
      <div className="app-topnav__actions" aria-hidden>
        <span className="auth-nav-skeleton" />
        <span className="auth-nav-skeleton auth-nav-skeleton--wide" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-topnav__actions app-topnav__actions--auth">
        <button
          type="button"
          className="auth-nav-btn auth-nav-btn--ghost"
          onClick={() => openAuth("signup")}
        >
          sign up
        </button>
        <button
          type="button"
          className="auth-nav-btn auth-nav-btn--solid"
          onClick={() => openAuth("login")}
        >
          log in
        </button>
        <GuestMenu />
      </div>
    );
  }

  return (
    <div className="app-topnav__actions">
      <button type="button" className="nav-icon-btn" aria-label="notifications">
        <BellIcon />
      </button>
      <ProfileMenu />
    </div>
  );
}
