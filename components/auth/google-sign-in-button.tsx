"use client";

// ============================================================
// GoogleSignInButton — restyled to match design node 662:14426
// Design values from MoMorph screen GzbNeVGJHz:
//   Button (662:14426): 305×60px  padding:16px 24px  border-radius:8px
//   background: #FFEA9E (cream/light yellow)  gap:8px  align-items:center
//   Label (I662:14426;186:1568): Montserrat 700 22px/28px  color:#00101A
//     text: "LOGIN With Google "
//   Google icon (I662:14426;186:1766): 24×24px (MM_MEDIA_Google)
// Interactive states:
//   hover: box-shadow elevation (test c18649fa)
//   disabled + loading spinner during auth (test 37eae882)
// ============================================================

import { useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

export function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("LoginPage");
  const tCommon = useTranslations("Common");

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
    // On success the browser redirects — no need to reset loading state.
  };

  const buttonLabel = loading ? tCommon("signingIn") : t("googleButton");

  return (
    <div className="flex flex-col gap-3">
      {/* Button — node 662:14426: 305×60px, bg:#FFEA9E, radius:8px, padding:16px 24px */}
      <button
        type="button"
        onClick={handleSignIn}
        disabled={loading}
        className="login-google-btn flex items-center gap-2 font-montserrat font-bold cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
        style={{
          width: 305,
          height: 60,
          padding: "16px 24px",
          borderRadius: 8,
          backgroundColor: "#FFEA9E",
          gap: 8,
          border: "none",
          /* font */
          fontSize: 22,
          lineHeight: "28px",
          color: "#00101A",
        }}
        aria-label={buttonLabel}
      >
        {loading ? (
          /* Spinner shown while redirecting — test 37eae882 */
          <svg
            className="login-google-btn__spinner shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            {/* Rotation handled by the .login-google-btn__spinner CSS keyframe (single source). */}
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="#00101A"
              strokeWidth="2"
              strokeDasharray="31.4"
              strokeDashoffset="10"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          /* Google icon — node I662:14426;186:1766: 24×24px */
          <Image
            src="/login/icon-google.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
            className="shrink-0"
          />
        )}
        <span>{buttonLabel}</span>
      </button>

      {error && (
        <p className="text-sm text-center" style={{ color: "#FF6B6B" }} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
