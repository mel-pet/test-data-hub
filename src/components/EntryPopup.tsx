"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./EntryPopup.module.css";

type Props = {
  /** The mark in sessionStorage that the login screen leaves to ask for this popup. */
  storageKey?: string;
  /** Or the name in the address that asks for it, for example "letter" in /?letter=confirmed. */
  addressMark?: string;
  title: string;
  text: string;
  /** The buttons. Each of them closes the popup. */
  children: ReactNode;
};

// A popup on the Search page right after entering the site (AUTH-11, AUTH-13, AUTH-19).
// Closing it removes the mark, so it is shown once per entry.
export default function EntryPopup({ storageKey, addressMark, title, text, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    const isAsked =
      (storageKey && sessionStorage.getItem(storageKey)) ||
      (addressMark && new URLSearchParams(window.location.search).has(addressMark));
    if (isAsked) dialog?.showModal();
    // An open modal popup blocks clicks on the whole site, even after moving to another page,
    // so it must be closed when the visitor leaves this page.
    return () => dialog?.close();
  }, [storageKey, addressMark]);

  function removeMark() {
    if (storageKey) sessionStorage.removeItem(storageKey);
    if (addressMark) window.history.replaceState(null, "", window.location.pathname);
  }

  return (
    <dialog
      ref={ref}
      onClose={removeMark}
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
