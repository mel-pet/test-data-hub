"use client";

import EntryPopup from "./EntryPopup";
import styles from "./EntryPopup.module.css";

type Props = {
  /** Whether the email was confirmed; if not, the link was invalid or expired. */
  isConfirmed: boolean;
  /** Who is logged in in this browser. */
  account: string;
};

// The link of a confirmation letter was opened where another account is logged in (AUTH-19).
export default function ConfirmPopup({ isConfirmed, account }: Props) {
  return (
    <EntryPopup
      addressMark="letter"
      title={isConfirmed ? "Your email is confirmed" : "The confirmation link did not work"}
      text={
        isConfirmed
          ? `But this browser is logged in to another account: ${account}. To open the new account, log out and log in with the email you have just confirmed.`
          : `The link is invalid or expired. This browser is logged in to the account ${account}. If you wanted to confirm another email, log out and log in with it: if it is not confirmed yet, you can get a new letter.`
      }
    >
      <button className={styles.primary}>OK</button>
    </EntryPopup>
  );
}
