import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { GUEST_COOKIE } from "@/lib/auth/guest";
import TopBar from "./TopBar";

// Finds out on the server whether the visitor is a guest or a logged-in user, then draws the top bar.
export default async function TopBarLoader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isGuest = !data?.claims && (await cookies()).get(GUEST_COOKIE)?.value === "1";

  return <TopBar isGuest={isGuest} email={data?.claims?.email} userId={data?.claims?.sub} />;
}
