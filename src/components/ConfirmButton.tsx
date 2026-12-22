"use client";

import { useState } from "react";
import styles from "./ConfirmButton.module.css";

type Props = {
  /** Text on the button, e.g. "Delete". */
  label: string;
  /** Full name for screen readers if the label is too short, e.g. "Delete photo.jpg". */
  name?: string;
  question: string;
  confirmLabel: string;
  busyLabel: string;
  errorText: string;
  action: () => Promise<void>;
};

// A button for something that cannot be undone: it asks first, then does it.
export default function ConfirmButton({ label, name = label, question, confirmLabel, busyLabel, errorText, action }: Props) {
  const [state, setState] = useState<"ready" | "asking" | "busy" | "failed">("ready");

  async function confirm() {
    setState("busy");
    try {
      await action();
      setState("ready");
    } catch {
      setState("failed");
    }
  }

  if (state === "asking" || state === "busy") {
    return (
      <div role="group" aria-label={`${name}?`} className={styles.confirm}>
        <p>{question}</p>
        <button type="button" className={styles.yes} disabled={state === "busy"} onClick={confirm}>
          {state === "busy" ? busyLabel : confirmLabel}
        </button>
        <button
          type="button"
          className={styles.button}
          autoFocus
          disabled={state === "busy"}
          onClick={() => setState("ready")}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={name === label ? undefined : name}
        onClick={() => setState("asking")}
      >
        {label}
      </button>
      {state === "failed" && (
        <p role="alert" className={styles.error}>
          {errorText}
        </p>
      )}
    </>
  );
}
