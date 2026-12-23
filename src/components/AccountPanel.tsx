"use client";

import { useRef, useState } from "react";
import { DEMO_EMAIL } from "@/lib/auth/demo";
import { openFresh } from "@/lib/auth/openFresh";
import { createClient } from "@/lib/supabase/client";
import AccountFiles from "./AccountFiles";
import styles from "./AccountPanel.module.css";

function PersonIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="currentColor" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
    </svg>
  );
}

// Account icon in the top bar and the side panel it opens (NAV-3, ACC-4).
// The browser's own <dialog> closes on Esc and keeps the keyboard focus inside.
export default function AccountPanel({ email, userId }: { email?: string; userId?: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [logOutFailed, setLogOutFailed] = useState(false);
  const isDemo = email === DEMO_EMAIL;

  async function logOut() {
    // By default this logs out on all devices. In the demo account those are other visitors.
    const { auth } = createClient();
    setLogOutFailed(false);
    const { error } = await auth.signOut({ scope: isDemo ? "local" : "global" });
    // Without internet the person can still be logged in. Say so, or they could walk away from an open account.
    if (error && (await auth.getSession()).data.session) setLogOutFailed(true);
    else openFresh("/login");
  }

  return (
    <>
      <button
        type="button"
        className={styles.icon}
        aria-label="Account"
        aria-haspopup="dialog"
        onClick={() => {
          panel.current?.showModal();
          setOpen(true);
          setLogOutFailed(false);
        }}
      >
        <PersonIcon />
      </button>

      <dialog
        ref={panel}
        className={styles.panel}
        aria-labelledby="account-title"
        onClose={() => setOpen(false)}
        // The content fills the whole panel, so a click on the dialog itself is a click outside it.
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
      >
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 id="account-title">Account</h2>
            <button
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={() => panel.current?.close()}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className={styles.user}>
            <span className={styles.avatar}>
              <PersonIcon />
            </span>
            <div className={styles.userText}>
              <p className="muted">Logged in as</p>
              <p className={styles.email}>{isDemo ? "Demo account" : email}</p>
              {isDemo && <p className="muted">Shared by all visitors</p>}
            </div>
          </div>

          <div className={styles.sections}>
            {/* Drawn only while the panel is open, so the lists are loaded fresh every time. */}
            {isOpen && userId && <AccountFiles userId={userId} />}
          </div>

          <div className={styles.footer}>
            {logOutFailed && (
              <p role="alert" className={styles.error}>
                You are still logged in. Check your connection and try again.
              </p>
            )}
            <button type="button" onClick={logOut} className="button-secondary">
              Log out
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
