"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import styles from "./TopBar.module.css";

const tabs = [
  { href: "/", label: "Search" },
  { href: "/upload", label: "Upload" },
];

export default function TopBar() {
  const pathname = usePathname();

  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.brand} data-testid="logo">
        <Logo />
        <span>Test Data Hub</span>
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

      <Link href="/account" className={styles.account} aria-label="Account">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="4" fill="currentColor" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
        </svg>
      </Link>
    </header>
  );
}
