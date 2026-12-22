"use client";

import { useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { GUEST_POPUP_KEY } from "@/lib/auth/guest";
import styles from "./GuestPopup.module.css";

// Tells a guest about the limits right after "Continue as guest" (AUTH-11).
// The login screen leaves a mark in sessionStorage; closing the popup removes it,
// so the popup is shown once per entry and never to logged-in users.
export default function GuestPopup() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (sessionStorage.getItem(GUEST_POPUP_KEY)) dialog?.showModal();
    // An open modal popup blocks clicks on the whole site, even after moving to another page,
    // so it must be closed when the visitor leaves this page.
    return () => dialog?.close();
  }, []);

  function createAccount() {
    ref.current?.close();
    router.push("/login?mode=signup");
  }

  return (
    <dialog
      ref={ref}
      onClose={() => sessionStorage.removeItem(GUEST_POPUP_KEY)}
      className={styles.dialog}
      aria-labelledby="guest-popup-title"
      aria-describedby="guest-popup-text"
    >
      <h2 id="guest-popup-title" className={styles.title}>
        Guest access is limited
      </h2>
      <p id="guest-popup-text" className={styles.text}>
        As a guest, you can search and download files. To upload your own files, make new ones of
        the size you need and get more features, create a free account.
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={createAccount} className={styles.primary}>
          Create account
        </button>
        <button type="button" onClick={() => ref.current?.close()} className={styles.secondary}>
          Continue as guest
        </button>
      </div>
    </dialog>
  );
}
