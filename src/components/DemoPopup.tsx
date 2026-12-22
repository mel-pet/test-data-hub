"use client";

import { DEMO_POPUP_KEY } from "@/lib/auth/demo";
import EntryPopup from "./EntryPopup";
import styles from "./EntryPopup.module.css";

// Tells a demo visitor that the account is shared, right after "Try demo" (AUTH-13).
export default function DemoPopup() {
  return (
    <EntryPopup
      storageKey={DEMO_POPUP_KEY}
      title="Welcome to the demo"
      text="Everything is open here: search, upload, create files and see your history. All visitors share this account, so others can see and delete what you add. Please do not upload anything personal."
    >
      <button className={styles.primary}>Start exploring</button>
    </EntryPopup>
  );
}
