// Sign-in for MatchMyStyle: a one-time email link. No passwords. (Google sign-in comes once it's switched on in
// Lovable Cloud, which adds its own sign-in package.)
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (s: string) => EMAIL_RE.test(s.trim()) && s.trim().length <= 254;

/** Emails a one-time sign-in link that brings them back to their closet. */
export async function sendEmailLink(email: string): Promise<{ error: string | null }> {
  if (!isEmail(email)) return { error: "Enter a valid email." };
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: `${window.location.origin}/profile` },
  });
  if (!error) return { error: null };
  return { error: error.status === 429 ? "Too many tries. Wait a minute, then try again." : "Couldn't send the link. Try again." };
}

export async function signOut() {
  await supabase.auth.signOut();
}

/** The current session; undefined while it's still loading. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    supabase.auth.getSession().then(({ data }) => { if (live) setSession(data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return session;
}
