// Runs once per sign-in, anywhere in the app: saves the look that was waiting (see stashPending) and syncs sizes,
// then sends the user to their closet to see it.
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { clearPending, readPending, saveLook, syncSizes } from "@/lib/savedLooks";

export default function AuthSync() {
  const navigate = useNavigate();
  const busy = useRef(false);

  useEffect(() => {
    const run = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        await syncSizes().catch(() => {});
        const pending = readPending();
        if (pending) {
          const res = await saveLook(pending);
          clearPending();
          navigate(`/profile?saved=${"id" in res ? "1" : "0"}`);
        }
      } finally {
        busy.current = false;
      }
    };
    supabase.auth.getSession().then(({ data }) => { if (data.session) run(); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && event === "SIGNED_IN") run();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  return null;
}
