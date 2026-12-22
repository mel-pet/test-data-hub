"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./EntryPopup.module.css";

type Props = {
  /** The mark in sessionStorage that the login screen leaves to ask for this popup. */
  storageKey: string;
  title: string;
  text: string;
  /** The buttons. Each of them closes the popup. */
  children: ReactNode;
};

// A popup on the Search page right after entering the site (AUTH-11, AUTH-13).
// Closing it removes the mark, so it is shown once per entry.
export default function EntryPopup({ storageKey, title, text, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (sessionStorage.getItem(storageKey)) dialog?.showModal();
    // An open modal popup blocks clicks on the whole site, even after moving to another page,
    // so it must be closed when the visitor leaves this page.
    return () => dialog?.close();
  }, [storageKey]);

  return (
    <dialog
      ref={ref}
      onClose={() => sessionStorage.removeItem(storageKey)}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
    >
      <h2 id={`${id}-title`} className={styles.title}>
        {title}
      </h2>
      <p id={`${id}-text`} className={styles.text}>
        {text}
      </p>
      {/* The browser itself closes the popup when a button of such a form is clicked. */}
      <form method="dialog" className={styles.actions}>
        {children}
      </form>
    </dialog>
  );
}
