"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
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
export default function AccountPanel({ email }: { email?: string }) {
  const panel = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  async function logOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        className={styles.icon}
        aria-label="Account"
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
      >
        <PersonIcon />
      </button>

      <dialog
        ref={panel}
        className={styles.panel}
        aria-labelledby="account-title"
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
              <p className={styles.email}>{email}</p>
            </div>
          </div>

          <div className={styles.sections}>
            <section>
              <h3>Your files</h3>
              <p className="muted">Files you upload will appear here.</p>
            </section>
            <section>
              <h3>History</h3>
              <p className="muted">Your uploads and downloads will appear here.</p>
            </section>
          </div>

          <div className={styles.footer}>
            <button type="button" onClick={logOut} className="button-secondary">
              Log out
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
