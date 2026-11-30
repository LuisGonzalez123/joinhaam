"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type AuthModalView = "login" | "signup" | "verify" | "forgot";

type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  configured: boolean;
  authModal: AuthModalView | null;
  verifyEmail: string;
  openAuth: (view: AuthModalView, email?: string) => void;
  closeAuth: () => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  // Always start true so SSR and the client's first paint match (no auth-branch flicker / hydration mismatch).
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState<AuthModalView | null>(null);
  const [verifyEmail, setVerifyEmail] = useState("");

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    const supabase = createClient();

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
      if (nextSession) setAuthModal(null);
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  useEffect(() => {
    if (!authModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [authModal]);

  const openAuth = useCallback((view: AuthModalView, email?: string) => {
    if (email) setVerifyEmail(email);
    setAuthModal(view);
  }, []);

  const closeAuth = useCallback(() => {
    setAuthModal(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      loading,
      configured,
      authModal,
      verifyEmail,
      openAuth,
      closeAuth,
      async signOut() {
        if (!configured) return;
        const supabase = createClient();
        await supabase.auth.signOut();
      },
      async refresh() {
        if (!configured) return;
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        setUser(data.session?.user ?? null);
      },
    }),
    [
      user,
      session,
      loading,
      configured,
      authModal,
      verifyEmail,
      openAuth,
      closeAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
