// ============================================================
// LoginHero — main content section (node 662:14393 mms_B_Bìa)
// Design values from MoMorph screen GzbNeVGJHz:
//   width:1440px  height:845px  padding:96px 144px
//   gap:120px (column)  align-items:flex-start
// Inner frame (662:14394): width:1152px  height:653px  gap:80px  justify-content:center
// Key visual frame (662:14395): 1152×200px  gap:24px
//   Root Further logo (2939:9548): 451×200px  aspect-ratio:115/51
// Content frame (662:14755): 496×164px  padding-left:16px  gap:24px
//   Welcome text (662:14753):
//     Montserrat 700 20px/40px  #FFFFFF  letter-spacing:0.5px
// ============================================================

import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export async function LoginHero() {
  const t = await getTranslations("LoginPage");

  return (
    <main className="login-hero relative z-10 flex items-start">
      <div className="login-hero__inner flex flex-col justify-center">
        {/* Root Further logo — node 2939:9548, 451×200px, aspect-ratio 115/51 */}
        <div className="login-hero__keyvisual">
          <Image
            src="/login/logo-root-further.png"
            alt="Root Further"
            width={451}
            height={200}
            priority
            className="login-hero__root-further-logo object-contain"
          />
        </div>

        {/* Welcome text + login button */}
        <div className="login-hero__content">
          {/* Welcome text — node 662:14753: Montserrat 700 20px/40px #FFFFFF letter-spacing:0.5px */}
          <p className="login-hero__welcome-text font-montserrat font-bold text-white">
            {t("welcomeLine1")}
            <br />
            {t("welcomeLine2")}
          </p>

          {/* Google sign-in button — node 662:14425/662:14426 */}
          <div className="login-hero__login-frame">
            <GoogleSignInButton />
          </div>
        </div>
      </div>
    </main>
  );
}
