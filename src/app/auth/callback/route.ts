import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The link in the "Confirm your email" letter opens this address.
// It turns the one-time code from the letter into a login session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }

  // The session can be made only in the browser that asked for the letter. But Supabase gives the code
  // only after it has confirmed the email, so in another browser the user just needs to log in.
  const isConfirmed = !!code;

  // Another account may be logged in here. Say so, or it looks as if the link opened the wrong one (AUTH-19).
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    return NextResponse.redirect(new URL(`/?letter=${isConfirmed ? "confirmed" : "failed"}`, request.url));
  }

  return NextResponse.redirect(new URL(isConfirmed ? "/login?confirmed=1" : "/login?error=confirm", request.url));
}
