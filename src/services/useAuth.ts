
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

let recoveryUserId: string | null = null;

const recoveryListeners =
  new Set<(id: string | null) => void>();

function setRecoveryUser(id: string | null) {
  recoveryUserId = id;

  recoveryListeners.forEach(listener => {
    listener(id);
  });
}

supabase?.auth.onAuthStateChange(
  (event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
      setRecoveryUser(session.user.id);
    } else if (
      event === "SIGNED_OUT" ||
      !session ||
      (
        recoveryUserId &&
        session.user.id !== recoveryUserId
      )
    ) {
      setRecoveryUser(null);
    }
  }
);

export function useAuth() {
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [recovery, setRecovery] =
    useState<string | null>(recoveryUserId);

  useEffect(() => {
    const client = supabase;

    if (!client) {
      setError("Authentication unavailable.");
      setLoading(false);
      return;
    }

    recoveryListeners.add(setRecovery);
    setRecovery(recoveryUserId);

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
      recoveryListeners.delete(setRecovery);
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
      setRecoveryUser(null);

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
    signOut,
    recoveryUserId: recovery
  };
}
