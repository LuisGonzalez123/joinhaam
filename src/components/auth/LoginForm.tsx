"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type LoginFormProps = {
  onSuccess?: () => void;
};

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { openAuth, closeAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("supabase is not configured. add NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message.toLowerCase());
        return;
      }
      closeAuth();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message.toLowerCase() : "sign in failed");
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
          autoComplete="current-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </label>

      {error ? (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="auth-form__submit" disabled={busy}>
        {busy ? "signing in…" : "log in"}
      </button>

      <p className="auth-form__footer">
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("forgot")}
        >
          forgot password?
        </button>
      </p>
      <p className="auth-form__footer">
        new here?{" "}
        <button
          type="button"
          className="auth-form__text-btn"
          onClick={() => openAuth("signup")}
        >
          create account
        </button>
      </p>
    </form>
  );
}
