import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { GUEST_COOKIE } from "@/lib/auth/guest";

// Runs before every page. Decides who may see what (requirements AUTH-1..AUTH-7):
// - not logged in and not a guest -> only /login
// - guest -> Search, but not Upload, Create or Account
// - logged in -> everything; /login sends them to Search
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Also refreshes the login session when it is about to expire.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = !!data?.claims;
  const isGuest = !isLoggedIn && request.cookies.get(GUEST_COOKIE)?.value === "1";
  const path = request.nextUrl.pathname;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (path.startsWith("/auth/")) return response;

  if (path === "/login") {
    return isLoggedIn ? redirectTo("/") : response;
  }

  if (!isLoggedIn && !isGuest) return redirectTo("/login");

  if (isGuest && ["/upload", "/create", "/account"].some((page) => path.startsWith(page))) {
    return redirectTo("/login");
  }

  return response;
}

export const config = {
  matcher: ["/((?!robots.txt|test-files/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
