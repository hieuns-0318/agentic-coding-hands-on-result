// ============================================================
// Login page — restyled to MoMorph screen GzbNeVGJHz
// Pixel-perfect implementation matching design node 662:14387 (1440×1024px artboard)
//
// Layer order (bottom → top):
//   662:14388 mms_C_Keyvisual — background artwork image
//   662:14392 Rectangle 57   — side gradient: linear-gradient(90deg, #00101A 0%, #00101A 25.41%, rgba(0,16,26,0) 100%)
//   662:14390 Cover           — bottom gradient: linear-gradient(0deg, #00101A 22.48%, rgba(0,19,32,0) 51.74%)
//   662:14391 mms_A_Header    — fixed header (z-20)
//   662:14393 mms_B_Bìa       — main content (z-10)
//   662:14447 mms_D_Footer    — fixed footer (z-20)
//
// Auth-redirect: if user already has valid session → redirect("/")
// Pattern mirrors app/protected/page.tsx — async data-fetch in nested component
// inside <Suspense> to satisfy cacheComponents:true (next.config.ts).
// ============================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import { LoginHeader } from "@/components/login/login-header";
import { LoginHero } from "@/components/login/login-hero";
import { LoginFooter } from "@/components/login/login-footer";

// generateMetadata reads translations dynamically — must NOT be inside any use cache boundary.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("LoginPage");
  return {
    title: t("metaTitle"),
  };
}

/**
 * Server component that checks auth and redirects authenticated users.
 * Isolated so it can be wrapped in Suspense (required by cacheComponents).
 */
async function AuthGuard() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    redirect("/");
  }
  return null;
}

/**
 * Login page shell — synchronous root renders the layout immediately.
 * AuthGuard streams in via Suspense and redirects if already authenticated.
 */
export default function LoginPage() {
  return (
    <div className="login-screen">
      {/* Auth check — redirects to "/" if session already exists */}
      <Suspense fallback={null}>
        <AuthGuard />
      </Suspense>

      {/* Background artwork — node 662:14388 mms_C_Keyvisual.
          NOTE: the login-specific background could not be exported cleanly from MoMorph
          (no media export for this node; get_figma_image 500s). We reuse the countdown
          page's clean root/line artwork (same design-system key visual, no baked-in text).
          TODO: swap to the login frame's exact background export when MoMorph export is stable. */}
      <div className="login-bg" aria-hidden="true">
        <Image
          src="/prelaunch-bg.png"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>

      {/* Side gradient overlay — node 662:14392 Rectangle 57
          linear-gradient(90deg, #00101A 0%, #00101A 25.41%, rgba(0,16,26,0) 100%) */}
      <div className="login-overlay-side" aria-hidden="true" />

      {/* Bottom gradient overlay — node 662:14390 Cover
          linear-gradient(0deg, #00101A 22.48%, rgba(0,19,32,0) 51.74%) */}
      <div className="login-overlay-bottom" aria-hidden="true" />

      {/* Header — node 662:14391 mms_A_Header */}
      <LoginHeader />

      {/* Main content — node 662:14393 mms_B_Bìa */}
      <LoginHero />

      {/* Footer — node 662:14447 mms_D_Footer */}
      <LoginFooter />
    </div>
  );
}
