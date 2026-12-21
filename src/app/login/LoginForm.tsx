"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GUEST_COOKIE } from "@/lib/auth/guest";
import styles from "./login.module.css";

type Mode = "login" | "signup";

const CONFIRM_ERROR = "The confirmation link is invalid or expired. Please try again.";

export default function LoginForm() {
  const router = useRouter();
  const initialError = useSearchParams().get("error") === "confirm" ? CONFIRM_ERROR : "";
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isLogin = mode === "login";

  function switchMode() {
    setMode(isLogin ? "signup" : "login");
    setError("");
    setInfo("");
  }

  function goToSite() {
    // A real login replaces guest mode.
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    router.replace("/");
    router.refresh();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else goToSite();
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) setError(error.message);
      else if (data.session) goToSite();
      else setInfo("Almost done! Check your email and click the link to confirm your account.");
    }

    setBusy(false);
  }

  function continueAsGuest() {
    document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    router.replace("/");
    router.refresh();
  }

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{isLogin ? "Log in" : "Sign up"}</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.label}>
          Password
          <input
            type="password"
            required
            minLength={6}
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
          />
        </label>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        {info && (
          <p role="status" className={styles.info}>
            {info}
          </p>
        )}

        <button type="submit" disabled={busy} className={styles.primary}>
          {isLogin ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className={styles.switch}>
        {isLogin ? "New here?" : "Already have an account?"}{" "}
        <button type="button" onClick={switchMode} className={styles.link}>
          {isLogin ? "Sign up" : "Log in"}
        </button>
      </p>

      <div className={styles.divider}>or</div>

      <button type="button" onClick={continueAsGuest} className={styles.guest}>
        Continue as guest
      </button>
      <p className={styles.hint}>Guests can search and download, but not upload.</p>
    </div>
  );
}
