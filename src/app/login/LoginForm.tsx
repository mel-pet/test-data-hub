"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GUEST_COOKIE, GUEST_MAX_AGE_SECONDS } from "@/lib/auth/guest";
import { PASSWORD_RULES, isPasswordValid } from "@/lib/auth/passwordRules";
import styles from "./login.module.css";

type Mode = "login" | "signup";

const CONFIRM_ERROR = "The confirmation link is invalid or expired. Please try again.";

export default function LoginForm() {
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

  const guestDialog = useRef<HTMLDialogElement>(null);

  // An open modal popup blocks clicks on the whole page, even after moving to another screen.
  // So close it whenever the visitor leaves the login screen (Continue as guest, browser Back).
  useLayoutEffect(() => {
    const dialog = guestDialog.current;
    return () => dialog?.close();
  }, []);

  const isLogin = mode === "login";

  function switchMode() {
    router.replace(isLogin ? "/login?mode=signup" : "/login");
    setError("");
    setInfo("");
  }

  function goToSite() {
    setPassword("");
    // A real login replaces guest mode.
    document.cookie = `${GUEST_COOKIE}=; path=/; max-age=0`;
    router.replace("/");
    router.refresh();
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
    document.cookie = `${GUEST_COOKIE}=1; path=/; max-age=${GUEST_MAX_AGE_SECONDS}; samesite=lax`;
    router.replace("/");
    router.refresh();
  }

  function chooseSignUp() {
    guestDialog.current?.close();
    if (isLogin) switchMode();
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

      <button type="button" onClick={() => guestDialog.current?.showModal()} className={styles.guest}>
        Continue as guest
      </button>
      <p className={styles.hint}>Guests can search and download, but not upload.</p>

      {/* Tells the guest about the limits before entering the site (AUTH-11). Esc closes it. */}
      <dialog
        ref={guestDialog}
        className={styles.dialog}
        aria-labelledby="guest-dialog-title"
        aria-describedby="guest-dialog-text"
      >
        <h2 id="guest-dialog-title" className={styles.dialogTitle}>
          Guest access is limited
        </h2>
        <p id="guest-dialog-text" className={styles.dialogText}>
          As a guest, you can search and download files. To upload your own files and get access to
          more features, create a free account.
        </p>
        <div className={styles.dialogActions}>
          <button type="button" onClick={chooseSignUp} className={styles.primary}>
            Create account
          </button>
          <button type="button" onClick={continueAsGuest} className={styles.guest}>
            Continue as guest
          </button>
        </div>
      </dialog>
    </div>
  );
}
