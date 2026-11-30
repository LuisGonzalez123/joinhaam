"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { createClient } from "@/lib/supabase/client";

type VerifyOtpFormProps = {
  email?: string;
  onSuccess?: () => void;
};

export function VerifyOtpForm({ email: emailProp, onSuccess }: VerifyOtpFormProps) {
  const { verifyEmail, openAuth, closeAuth } = useAuth();
  const email = emailProp || verifyEmail;
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const supabase = createClient();
      const code = token.trim();
      let { error: authError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "signup",
      });

      if (authError) {
        const retry = await supabase.auth.verifyOtp({
          email,
          token: code,
          type: "email",
        });
        authError = retry.error;
      }

      if (authError) {
        setError(authError.message.toLowerCase());
        return;
      }

      closeAuth();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message.toLowerCase() : "verification failed");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (authError) {
        setError(authError.message.toLowerCase());
        return;
      }
      setMessage("code resent — check your email");
    } catch (err) {
      setError(err instanceof Error ? err.message.toLowerCase() : "could not resend");
    } finally {
      setBusy(false);
    }
  }

  if (!email) {
    return (
      <p className="auth-form__error">
        missing email.{" "}
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("signup")}
        >
          start over
        </button>
      </p>
    );
  }

  return (
    <form className="auth-form" onSubmit={verify}>
      <p className="auth-card__subtitle">
        enter the code we sent to <strong>{email}</strong>
      </p>

      <label className="auth-field">
        <span>otp code</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          minLength={6}
          maxLength={8}
          value={token}
          onChange={(e) => setToken(e.target.value.replace(/\s+/g, ""))}
          placeholder="6-digit code"
        />
      </label>

      {error ? (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? <p className="auth-form__ok">{message}</p> : null}

      <button type="submit" className="auth-form__submit" disabled={busy}>
        {busy ? "verifying…" : "verify"}
      </button>

      <button
        type="button"
        className="auth-form__secondary"
        disabled={busy}
        onClick={() => void resend()}
      >
        resend code
      </button>

      <p className="auth-form__footer">
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("signup")}
        >
          use a different email
        </button>
      </p>
    </form>
  );
}
