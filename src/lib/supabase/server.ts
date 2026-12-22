import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

// Supabase client for code that runs on the server (pages, server actions, route handlers).
// It reads the logged-in user's session from cookies.
export async function createClient() {
  const cookieStore = await cookies();

  // Supabase compares the session's expiry time with the current time. This tells Next.js to do
  // that only for a real request, not while prerendering; otherwise every page a logged-in user
  // opens writes a "Date.now() while prerendering" error to the server logs.
  await io();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component, where cookies are read-only. Safe to ignore.
          }
        },
      },
    },
  );
}
