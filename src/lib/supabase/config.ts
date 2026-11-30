/** Same Supabase Auth project as the mobile app (auth only). */
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://ypexaytfvdgvoqnzncan.supabase.co";

export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/** Site origin used for email redirect / callback URLs. */
export function authSiteOrigin() {
  if (typeof window !== "undefined") return window.location.origin;
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_VERCEL_URL?.replace(/^/, "https://") ??
    "http://localhost:3000"
  );
}

export function authCallbackUrl() {
  return `${authSiteOrigin()}/auth/callback`;
}
