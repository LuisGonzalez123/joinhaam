import { createClient } from "@/lib/supabase/server";

/** Supabase access token for HeyHaam calls that need the viewer (reps, votes). */
export async function getHeyHaamAccessToken(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
