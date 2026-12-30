
import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../services/supabase";

type Props = {
  recoveryUserId: string;
  onCompleted: () => void;
};

export default function ResetPassword({
  recoveryUserId,
  onCompleted
}: Props) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase || busy || updated) return;

    if (password.length < 12) {
      setMessage("Use at least 12 characters.");
      return;
    }

    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const { data, error: userError } =
        await supabase.auth.getUser();

      if (
        userError ||
        !data.user ||
        data.user.id !== recoveryUserId
      ) {
        setMessage(
          "Recovery session unavailable. " +
          "Please request a new recovery link."
        );
        return;
      }

      const { error } =
        await supabase.auth.updateUser({
          password
        });

      if (error) throw error;

      setPassword("");
      setConfirm("");
      setUpdated(true);
      setMessage(
        "Your password has been updated successfully."
      );
    } catch {
      setMessage(
        "Unable to update your password. " +
        "Please request a new recovery link or try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function returnToSignIn() {
    if (!supabase || busy) return;

    setBusy(true);

    try {
      const { error } =
        await supabase.auth.signOut({
          scope: "global"
        });

      if (error) throw error;

      onCompleted();
    } catch {
      setMessage(
        "Password updated, but sign-out failed. " +
        "Please try again."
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
        <h1>
          {updated
            ? "Password updated"
            : "Create a new password"}
        </h1>

        <p>Keep your GODZYA account secure.</p>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        {!updated && (
          <>
            <label htmlFor="new-password">
              New password
            </label>

            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
              minLength={12}
              value={password}
              onChange={e =>
                setPassword(e.target.value)
              }
              required
              disabled={busy}
            />

            <label htmlFor="confirm-password">
              Confirm new password
            </label>

            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm your new password"
              value={confirm}
              onChange={e =>
                setConfirm(e.target.value)
              }
              required
              disabled={busy}
            />
          </>
        )}

        {message && (
          <p
            className="auth-message"
            role="status"
          >
            {message}
          </p>
        )}

        {updated ? (
          <button
            className="welcome-option passenger-option"
            type="button"
            disabled={busy}
            onClick={() => void returnToSignIn()}
          >
            {busy
              ? "Please wait..."
              : "Sign in with new password"}
          </button>
        ) : (
          <button
            className="welcome-option passenger-option"
            type="submit"
            disabled={busy || !supabase}
          >
            {busy
              ? "Updating..."
              : "Update password"}
          </button>
        )}

        <small>
          Your account security matters.
        </small>
      </form>
    </main>
  );
}
