"use client";

import { useEffect, useId, useRef } from "react";
import { useAuth, type AuthModalView } from "@/components/auth/AuthProvider";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";
import { VerifyOtpForm } from "./VerifyOtpForm";

const titles: Record<AuthModalView, { title: string; subtitle?: string }> = {
  login: { title: "log in", subtitle: "welcome back to haam" },
  signup: { title: "create account", subtitle: "join the conversation" },
  verify: { title: "enter otp" },
  forgot: {
    title: "reset password",
    subtitle: "we’ll email you a reset link",
  },
};

export function AuthModal() {
  const { authModal, closeAuth } = useAuth();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authModal) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeAuth();
    }

    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [authModal, closeAuth]);

  if (!authModal) return null;

  const copy = titles[authModal];

  return (
    <div className="auth-modal" role="presentation">
      <button
        type="button"
        className="auth-modal__backdrop"
        aria-label="close"
        onClick={closeAuth}
      />
      <div
        className="auth-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={panelRef}
      >
        <button
          type="button"
          className="auth-modal__close"
          aria-label="close"
          onClick={closeAuth}
        >
          ×
        </button>

        <div className="auth-modal__brand">haam</div>
        <h2 id={titleId} className="auth-card__title">
          {copy.title}
        </h2>
        {copy.subtitle ? (
          <p className="auth-card__subtitle">{copy.subtitle}</p>
        ) : null}

        {authModal === "login" ? <LoginForm /> : null}
        {authModal === "signup" ? <SignupForm /> : null}
        {authModal === "verify" ? <VerifyOtpForm /> : null}
        {authModal === "forgot" ? <ForgotPasswordForm /> : null}
      </div>
    </div>
  );
}
