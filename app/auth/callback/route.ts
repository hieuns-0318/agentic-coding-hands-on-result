import { createClient } from "@/lib/supabase/server";
import { ensureCurrentMember } from "@/lib/kudos/queries";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/error?error=Missing+OAuth+code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent(error.message)}`,
    );
  }

  // First login provisions the user's members row (idempotent on re-login).
  // Fatal: never let an authenticated user proceed without a members row.
  try {
    await ensureCurrentMember();
  } catch {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent("Failed to provision member profile")}`,
    );
  }

  // Land authenticated users on the home page (same origin only).
  return NextResponse.redirect(`${origin}/`);
}
