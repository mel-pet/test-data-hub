"use client";

import { useRouter } from "next/navigation";
import { GUEST_POPUP_KEY } from "@/lib/auth/guest";
import EntryPopup from "./EntryPopup";
import styles from "./EntryPopup.module.css";

// Tells a guest about the limits right after "Continue as guest" (AUTH-11).
export default function GuestPopup() {
  const router = useRouter();

  return (
    <EntryPopup
      storageKey={GUEST_POPUP_KEY}
      title="Guest access is limited"
      text="As a guest, you can search and download files. To upload your own files, make new ones of the size you need and get more features, create a free account."
    >
      <button className={styles.primary} onClick={() => router.push("/login?mode=signup")}>
        Create account
      </button>
      <button className={styles.secondary}>Continue as guest</button>
    </EntryPopup>
  );
}
