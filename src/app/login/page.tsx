import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import Clouds from "@/components/Clouds";
import Logo from "@/components/Logo";
import { GUEST_COOKIE } from "@/lib/auth/guest";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export async function generateMetadata({ searchParams }: PageProps<"/login">): Promise<Metadata> {
  const { mode } = await searchParams;
  return {
    title: `${mode === "signup" ? "Sign up" : "Log in"} · MediaNeed`,
    // The site opens at two addresses, and Sign up is the same page: search engines should show only this one (GEN-5).
    alternates: { canonical: "https://medianeed.vercel.app/login" },
  };
}

// A guest who opened Log in or Sign up can go back to Search by the logo (NAV-1).
// For a visitor who has not entered yet it is only a picture: the site would send them back here (AUTH-1).
async function LoginLogo() {
  const isGuest = (await cookies()).get(GUEST_COOKIE)?.value === "1";
  if (!isGuest) return <Logo size={180} />;

  return (
    <Link href="/" className={styles.logo} aria-label="Back to Search" title="Back to Search">
      <Logo size={180} />
    </Link>
  );
}

export default function LoginPage() {
  return (
    <main className={styles.screen}>
      <Clouds place="login" />
      <div className={styles.logo} data-testid="login-logo">
        <Suspense fallback={<Logo size={180} />}>
          <LoginLogo />
        </Suspense>
      </div>
      <Suspense>
        {/* Without the password the demo is not set up yet, so there is no button (AUTH-12). */}
        <LoginForm hasDemo={Boolean(process.env.DEMO_PASSWORD)} />
      </Suspense>
    </main>
  );
}
