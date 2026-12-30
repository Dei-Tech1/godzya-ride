
import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../services/supabase";

type Props = {
  onBack: () => void;
};

export default function ForgotPassword({
  onBack
}: Props) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase || busy) return;

    setBusy(true);

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              window.location.origin + "/?recovery=1"
          }
        );

      if (error) throw error;

      setMessage(
        "If an account exists for this email, " +
        "you will receive a password recovery link. " +
        "Please check your inbox and spam folder."
      );
    } catch {
      setMessage(
        "Unable to process your request. " +
        "Please try again later."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="welcome-screen">
      <div className="welcome-brand">
        <img
          src="/godzya-ride.png"
          alt="GODZYA RIDE"
        />
      </div>

      <div className="welcome-heading">
        <h1>Forgot password?</h1>
        <p>
          Recover access to your GODZYA account.
        </p>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="recovery-email">
          Email address
        </label>

        <input
          id="recovery-email"
          type="email"
          autoComplete="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          disabled={busy}
        />

        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}

        <button
          className="welcome-option passenger-option"
          type="submit"
          disabled={busy || !supabase}
        >
          {busy
            ? "Please wait..."
            : "Send recovery link"}
        </button>

        <button
          className="auth-link"
          type="button"
          disabled={busy}
          onClick={onBack}
        >
          Back to sign in
        </button>

        <small>
          Your account security matters.
        </small>
      </form>
    </main>
  );
}
