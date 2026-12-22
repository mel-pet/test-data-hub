import type { Metadata } from "next";
import { Suspense } from "react";
import Clouds from "@/components/Clouds";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "Log in · Test Data Hub" };

export default function LoginPage() {
  return (
    <main className={styles.screen}>
      <Clouds place="login" />
      <div className={styles.logo} data-testid="login-logo">
        <Logo size={180} />
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
