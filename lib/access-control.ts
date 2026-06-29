/**
 * Pure access-control resolver — no framework dependencies, fully unit-testable.
 * Encodes the site's access matrix; the edge proxy (lib/supabase/proxy.ts) calls
 * this after resolving the auth state, and redirects when it returns allow:false.
 *
 * Matrix:
 * - Prelaunch (now < NEXT_PUBLIC_EVENT_DATE): only "/" is reachable; everything
 *   else → "/". The prelaunch countdown page is public (no auth).
 * - Launched: "/login" and "/auth/*" are public; everything else (incl. "/" and
 *   "/protected") requires authentication → redirect to "/login".
 */

export interface AccessInput {
  /** request.nextUrl.pathname */
  path: string;
  /** true when now < NEXT_PUBLIC_EVENT_DATE */
  isPrelaunch: boolean;
  /** true when the request has a valid session */
  isAuthenticated: boolean;
}

export type AccessDecision = { allow: true } | { allow: false; redirectTo: string };

/** Paths reachable WITHOUT auth in the launched phase (login + OAuth routes). */
function isPublicPath(path: string): boolean {
  return path === "/login" || path === "/auth" || path.startsWith("/auth/");
}

/**
 * Decide whether a request may proceed, or where to redirect it.
 * Pure: same inputs → same output. Add new public/launched rules here only.
 */
export function resolveAccess({
  path,
  isPrelaunch,
  isAuthenticated,
}: AccessInput): AccessDecision {
  if (isPrelaunch) {
    // Lockdown: the prelaunch page ("/") is the only reachable route.
    return path === "/" ? { allow: true } : { allow: false, redirectTo: "/" };
  }

  // Launched phase.
  if (isPublicPath(path)) return { allow: true };
  if (isAuthenticated) return { allow: true };
  return { allow: false, redirectTo: "/login" };
}
