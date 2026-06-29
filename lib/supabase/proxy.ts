import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";
import { resolveAccess } from "../access-control";
import { parseEventDate } from "../countdown";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // If the env vars are not set, skip proxy check (tutorial mode). NOTE: this
  // also bypasses the access matrix below — when Supabase is unconfigured there
  // is no auth anyway. In production both Supabase vars are always set.
  if (!hasEnvVars) {
    return supabaseResponse;
  }

  // Phase = prelaunch vs launched (pure date math — safe to run before the
  // Supabase client is created). Invalid/unset date → launched (fail to the
  // normal auth-gated site rather than a permanent lockdown).
  const eventMs = parseEventDate(process.env.NEXT_PUBLIC_EVENT_DATE);
  const isPrelaunch = Number.isFinite(eventMs) && Date.now() < eventMs;

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  // Enforce the access matrix (prelaunch lockdown + homepage login guard).
  const decision = resolveAccess({
    path: request.nextUrl.pathname,
    isPrelaunch,
    isAuthenticated: Boolean(user),
  });
  if (!decision.allow) {
    const url = request.nextUrl.clone();
    url.pathname = decision.redirectTo;
    url.search = ""; // drop any query string on redirect
    const redirect = NextResponse.redirect(url);
    // Preserve session-refresh cookies set on supabaseResponse so the browser
    // and server stay in sync (do not just `NextResponse.redirect(url)`).
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie);
    });
    return redirect;
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
