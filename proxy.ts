import { updateSession } from "@/lib/supabase/proxy";
import { type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * - fonts - .woff, .woff2, .ttf, .otf
     * Feel free to modify this pattern to include more paths.
     *
     * Static assets must be excluded here, otherwise the prelaunch
     * access-control gate 302-redirects them to "/" and the browser
     * receives HTML instead of the asset (e.g. the countdown digit
     * font failing to load and falling back to monospace).
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf)$).*)",
  ],
};
