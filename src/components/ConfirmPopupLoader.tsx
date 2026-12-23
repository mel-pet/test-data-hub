import { DEMO_EMAIL } from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";
import ConfirmPopup from "./ConfirmPopup";

// src/app/auth/callback opens Search as /?letter=confirmed or /?letter=failed to ask for this popup.
export default async function ConfirmPopupLoader({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { letter } = await searchParams;
  if (letter !== "confirmed" && letter !== "failed") return null;

  const { data } = await (await createClient()).auth.getClaims();
  const email = data?.claims.email;
  if (!email) return null;

  return <ConfirmPopup isConfirmed={letter === "confirmed"} account={email === DEMO_EMAIL ? "the demo" : email} />;
}
