import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./LogoutButton";

async function UserEmail() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return <>{data?.claims?.email as string | undefined}</>;
}

export default function AccountPage() {
  return (
    <main className="container">
      <h1>Account</h1>
      <p className="muted">
        Logged in as{" "}
        <Suspense fallback="…">
          <UserEmail />
        </Suspense>
      </p>
      <p className="muted">My files and History. Coming soon.</p>
      <div style={{ marginTop: 24 }}>
        <LogoutButton />
      </div>
    </main>
  );
}
