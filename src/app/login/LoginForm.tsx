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

const CONFIRM_ERROR = "The confirmation link is invalid or expired. Try to log in: if the email is not confirmed yet, you can get a new letter.";
const CONFIRMED_INFO = "Your email is confirmed. Log in with your email and password.";
const DEMO_ERROR = "The demo is not available right now. Try again later or continue as guest.";

// Without internet Supabase gives only the browser's technical text, e.g. "Failed to fetch".
function errorText(error: AuthError) {
  if (isAuthRetryableFetchError(error)) return "Could not connect. Check your connection and try again.";
  if (error.code === "over_email_send_rate_limit") {
    // Supabase uses this code for two limits: a pause between letters to one address, whose text names the seconds,
    // and the number of letters an hour for the whole site.
    const seconds = error.message.match(/after (\d+) second/)?.[1];
    return seconds
      ? `The letter was not sent: it is too soon after the previous one. Try again in ${seconds} seconds.`
      : "The letter was not sent: the site has reached its limit of letters for now. Try again in an hour.";
  }
  return error.message;
}

// The link in the letter opens this address (src/app/auth/callback).
const confirmAddress = () => `${window.location.origin}/auth/callback`;

export default function LoginForm({ hasDemo }: { hasDemo: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const initialError = params.get("error") === "confirm" ? CONFIRM_ERROR : "";
  const initialInfo = params.has("confirmed") ? CONFIRMED_INFO : "";
  // The mode lives in the address (/login or /login?mode=signup), so links can open Sign up directly.
  const mode: Mode = params.get("mode") === "signup" ? "signup" : "login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [info, setInfo] = useState(initialInfo);
  // The address that waits for confirmation: while it is set, the letter can be sent again (AUTH-18).
  const [unconfirmedEmail, setUnconfirmedEmail] = useState("");
  // The buttons are not "disabled" while busy, because then the keyboard focus would be lost.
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
    setUnconfirmedEmail("");
  }

  function goToSite() {
    // A real login replaces guest mode.
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    openFresh("/");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!isLogin && !isPasswordValid(password)) {
      setError("The password does not meet all the rules below the field.");
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    setUnconfirmedEmail("");
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) return goToSite(); // the buttons stay off until the site opens
      if (error.code === "email_not_confirmed") {
        setUnconfirmedEmail(email);
        setError(`Your email is not confirmed yet. Click the link in the letter we sent to ${email}.`);
      } else setError(errorText(error));
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: confirmAddress() },
      });
      if (data.session) return goToSite();
      if (error) setError(errorText(error));
      else {
        setUnconfirmedEmail(email);
        setInfo("Almost done! Check your email and click the link to confirm your account.");
      }
    }

    setBusy(false);
  }

  async function sendLetterAgain() {
    if (busy) return;
    setBusy(true);
    setError("");
    setInfo("");
    const { error } = await createClient().auth.resend({
      type: "signup",
      email: unconfirmedEmail,
      options: { emailRedirectTo: confirmAddress() },
    });
    if (error) setError(errorText(error));
    else {
      // Supabase also answers "OK" without sending anything if the email is already confirmed.
      setInfo(
        `A new letter is on its way to ${unconfirmedEmail}. Check the Spam folder too. If this email is already confirmed, just log in.`,
      );
    }
    setBusy(false);
  }

  async function tryDemo() {
    if (busy) return;
    setBusy(true);
    setError("");
    setInfo("");
    setUnconfirmedEmail("");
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
    if (busy) return;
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
              aria-describedby={isLogin ? undefined : PASSWORD_RULES.map((rule) => `rule-${rule.id}`).join(" ")}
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
                <li key={rule.id} id={`rule-${rule.id}`} className={ok ? styles.ruleOk : styles.rule} data-ok={ok}>
                  <span aria-hidden="true">{ok ? "✓" : "•"}</span> {rule.label}
                  {/* The tick and the colour are only for the eyes. */}
                  <span className="visually-hidden">{ok ? " (met)" : " (not met)"}</span>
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
        {unconfirmedEmail && (
          <p className={styles.letter}>
            No letter?{" "}
            <button type="button" onClick={sendLetterAgain} aria-disabled={busy} className={styles.link}>
              Send it again
            </button>
          </p>
        )}

        <button type="submit" aria-disabled={busy} className={styles.primary}>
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
          <button type="button" onClick={tryDemo} aria-disabled={busy} className={styles.guest}>
            Try demo
          </button>
          <p className={styles.hint}>Everything is open, no sign-up needed.</p>
        </div>
      )}

      <button type="button" onClick={continueAsGuest} aria-disabled={busy} className={styles.guest}>
        Continue as guest
      </button>
      <p className={styles.hint}>Only search and download.</p>
    </div>
  );
}
