"use client";

import { useLayoutEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { GUEST_COOKIE, GUEST_MAX_AGE_SECONDS, GUEST_POPUP_KEY } from "@/lib/auth/guest";
import { DEMO_POPUP_KEY } from "@/lib/auth/demo";
import { openFresh } from "@/lib/auth/openFresh";
import { PASSWORD_RULES, isPasswordValid } from "@/lib/auth/passwordRules";
import { logInToDemo } from "./actions";
import styles from "./login.module.css";

type Mode = "login" | "signup";

const CONFIRM_ERROR = "The confirmation link is invalid or expired. Please try again.";
const DEMO_ERROR = "The demo is not available right now. Try again later or continue as guest.";

// Without internet Supabase gives only the browser's technical text, e.g. "Failed to fetch".
const errorText = (error: AuthError) =>
  isAuthRetryableFetchError(error) ? "Could not connect. Check your connection and try again." : error.message;

export default function LoginForm({ hasDemo }: { hasDemo: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const initialError = params.get("error") === "confirm" ? CONFIRM_ERROR : "";
  // The mode lives in the address (/login or /login?mode=signup), so links can open Sign up directly.
  const mode: Mode = params.get("mode") === "signup" ? "signup" : "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Next.js keeps this page in memory after the user leaves it and shows it again with the same state.
  // So on leaving, clear the password and hide it again (AUTH-9).
  useLayoutEffect(() => {
    return () => {
      setPassword("");
      setShowPassword(false);
    };
  }, []);

  const isLogin = mode === "login";

  function switchMode() {
    router.replace(isLogin ? "/login?mode=signup" : "/login");
    setError("");
    setInfo("");
  }

  function goToSite() {
    // A real login replaces guest mode.
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    openFresh("/");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isLogin && !isPasswordValid(password)) {
      setError("The password does not meet all the rules below the field.");
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) return goToSite(); // the buttons stay off until the site opens
      setError(errorText(error));
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (data.session) return goToSite();
      if (error) setError(errorText(error));
      else setInfo("Almost done! Check your email and click the link to confirm your account.");
    }

    setBusy(false);
  }

  async function tryDemo() {
    setBusy(true);
    setError("");
    setInfo("");
    // Also false if the request itself fails, e.g. without internet.
    const isIn = await logInToDemo().catch(() => false);
    if (isIn) {
      sessionStorage.setItem(DEMO_POPUP_KEY, "1");
      goToSite();
      return;
    }
    setError(DEMO_ERROR);
    setBusy(false);
  }

  function continueAsGuest() {
    document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${GUEST_MAX_AGE_SECONDS}; samesite=lax`;
    sessionStorage.setItem(GUEST_POPUP_KEY, "1");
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
          <span className={styles.passwordBox}>
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${styles.input} ${styles.passwordInput}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={styles.eye}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {showPassword && <path d="M4 4l16 16" />}
              </svg>
            </button>
          </span>
        </label>

        {!isLogin && (
          <ul className={styles.rules} aria-label="Password rules">
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(password);
              return (
                <li key={rule.id} className={ok ? styles.ruleOk : styles.rule} data-ok={ok}>
                  <span aria-hidden="true">{ok ? "✓" : "•"}</span> {rule.label}
                </li>
              );
            })}
          </ul>
        )}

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

      {hasDemo && (
        <div className={styles.demo}>
          <button type="button" onClick={tryDemo} disabled={busy} className={styles.guest}>
            Try demo
          </button>
          <p className={styles.hint}>Everything is open, no sign-up needed.</p>
        </div>
      )}

      <button type="button" onClick={continueAsGuest} disabled={busy} className={styles.guest}>
        Continue as guest
      </button>
      <p className={styles.hint}>Only search and download.</p>
    </div>
  );
}
