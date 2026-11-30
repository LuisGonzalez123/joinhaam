"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { authCallbackUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const { openAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!isSupabaseConfigured()) {
      setError("supabase is not configured");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${authCallbackUrl()}?next=/reset-password` },
      );
      if (authError) {
        setError(authError.message.toLowerCase());
        return;
      }
      setMessage("check your email for a reset link");
    } catch (err) {
      setError(err instanceof Error ? err.message.toLowerCase() : "request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <label className="auth-field">
        <span>email</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
        />
      </label>

      {error ? (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? <p className="auth-form__ok">{message}</p> : null}

      <button type="submit" className="auth-form__submit" disabled={busy}>
        {busy ? "sending…" : "send reset link"}
      </button>

      <p className="auth-form__footer">
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("login")}
        >
          back to log in
        </button>
      </p>
    </form>
  );
}
