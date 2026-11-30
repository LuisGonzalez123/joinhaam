"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { authCallbackUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type SignupFormProps = {
  onSuccess?: () => void;
};

export function SignupForm({ onSuccess }: SignupFormProps) {
  const { openAuth, closeAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (password !== confirm) {
      setError("passwords do not match");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("supabase is not configured. add NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const trimmed = email.trim();
      const { data, error: authError } = await supabase.auth.signUp({
        email: trimmed,
        password,
        options: {
          emailRedirectTo: authCallbackUrl(),
        },
      });

      if (authError) {
        setError(authError.message.toLowerCase());
        return;
      }

      if (!data.session) {
        openAuth("verify", trimmed);
        return;
      }

      closeAuth();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message.toLowerCase() : "sign up failed");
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

      <label className="auth-field">
        <span>password</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="at least 6 characters"
        />
      </label>

      <label className="auth-field">
        <span>confirm password</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="repeat password"
        />
      </label>

      {error ? (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="auth-form__submit" disabled={busy}>
        {busy ? "creating…" : "create account"}
      </button>

      <p className="auth-form__footer">
        already on haam?{" "}
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("login")}
        >
          log in
        </button>
      </p>
    </form>
  );
}
