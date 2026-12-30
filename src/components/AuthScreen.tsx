import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../services/supabase";
import ForgotPassword from "./ForgotPassword";
type Props = {
  onBack: () => void;
  onAuthenticated: () => void;
};

export default function AuthScreen({
  onBack,
  onAuthenticated
}: Props) {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [forgotPassword, setForgotPassword] =
    useState(false);
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Connection unavailable. Please try again later.");
      return;
    }

    if (register && password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    if (register && password.length < 12) {
      setMessage("Use at least 12 characters.");
      return;
    }

    setBusy(true);

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });

        if (error) throw error;

        if (data.session) {
          onAuthenticated();
        } else {
          setMessage(
            "Check your email for a confirmation link, then sign in."
          );
          setRegister(false);
          setPassword("");
          setConfirm("");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        onAuthenticated();
      }
    } catch {
      setMessage(
        register
          ? "Unable to register. Check your details or try again later."
          : "Unable to sign in. Check your credentials and email verification."
      );
    } finally {
      setBusy(false);
    }
  }

  if (forgotPassword) {
    return (
      <ForgotPassword
        onBack={() => setForgotPassword(false)}
      />
    );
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
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <p>One account. Two experiences.</p>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="auth-email">
          Email address
        </label>
        <input
          id="auth-email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          disabled={busy}
        />

        <label htmlFor="auth-password">
          Password
        </label>
        <input
          id="auth-password"
          type="password"
          autoComplete={
            register ? "new-password" : "current-password"
          }
          placeholder="Enter your password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          disabled={busy}
        />

        {register && (
          <>
            <label htmlFor="auth-confirm">
              Confirm password
            </label>
            <input
              id="auth-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm your password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
              disabled={busy}
            />
          </>
        )}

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
            : register
              ? "Create account"
              : "Sign in"}
        </button>

        {!supabase && (
          <p role="alert">
            Authentication connection unavailable.
          </p>
        )}

        {!register && (
          <button
            className="auth-link"
            type="button"
            disabled={busy}
            onClick={() => {
              setPassword("");
              setConfirm("");
              setMessage("");
              setForgotPassword(true);
            }}
          >
            Forgot password?
          </button>
        )}
        
        <button
          className="auth-link"
          type="button"
          disabled={busy}
          onClick={() => {
            setRegister(!register);
            setMessage("");
            setPassword("");
            setConfirm("");
          }}
        >
          {register
            ? "Already have an account? Sign in"
            : "New to GODZYA RIDE? Create account"}
        </button>

        <button
          className="auth-link"
          type="button"
          disabled={busy}
          onClick={onBack}
        >
          Back to welcome
        </button>

        <small>
          Development preview. Test accounts only.
        </small>
      </form>
    </main>
  );
}
