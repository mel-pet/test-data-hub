"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountPanel from "./AccountPanel";
import Logo from "./Logo";
import styles from "./TopBar.module.css";

const allTabs = [
  { href: "/", label: "Search", guest: true },
  { href: "/upload", label: "Upload", guest: false },
  { href: "/create", label: "Create", guest: false },
];

// Guests see only Search, plus Log in and Sign up buttons instead of the account icon (AUTH-6, NAV-3).
export default function TopBar({ isGuest, email, userId }: { isGuest: boolean; email?: string; userId?: string }) {
  const pathname = usePathname();

  // The login screen shows only the logo and the form (AUTH-1).
  if (pathname === "/login") return null;

  const tabs = allTabs.filter((tab) => !isGuest || tab.guest);

  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.brand} data-testid="logo">
        <Logo />
        <span>MediaNeed</span>
      </Link>

      <nav className={styles.tabs}>
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={pathname === tab.href ? styles.active : styles.tab}
            aria-current={pathname === tab.href ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {isGuest ? (
        <div className={styles.guestActions}>
          <Link href="/login" className={styles.loginLink}>
            Log in
          </Link>
          <Link href="/login?mode=signup" className={styles.signupLink}>
            Sign up
          </Link>
        </div>
      ) : (
        <AccountPanel email={email} userId={userId} />
      )}
    </header>
  );
}
