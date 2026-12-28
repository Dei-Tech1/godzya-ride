import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export function useAuth() {
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const client = supabase;

    if (!client) {
      setError("Authentication unavailable.");
      setLoading(false);
      return;
    }

    const {
      data: { subscription }
    } = client.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    if (!supabase) return false;

    setError("");

    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) throw error;

      setSession(null);
      return true;
    } catch {
      setError(
        "Unable to sign out. Please try again."
      );
      return false;
    }
  }

  return {
    session,
    user: session?.user ?? null,
    loading,
    error,
    signOut
  };
}
