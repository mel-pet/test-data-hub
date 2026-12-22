"use server";

import { DEMO_EMAIL } from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";

// Logs in to the demo account on the server, so its password never reaches the browser (AUTH-12).
export async function logInToDemo(): Promise<boolean> {
  const password = process.env.DEMO_PASSWORD;
  if (!password) return false;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password });
  // For the Vercel logs: the visitor sees only a general message.
  if (error) console.error("Try demo failed:", error.message);
  return !error;
}
