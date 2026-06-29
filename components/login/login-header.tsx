// ============================================================
// LoginHeader — fixed top bar (node 662:14391 mms_A_Header)
// Design values from MoMorph screen GzbNeVGJHz:
//   width:1440px  height:80px  padding:12px 144px
//   background: rgba(11,15,18,0.8)
//   display:flex  justify-content:space-between  align-items:center
// Logo frame (I662:14391;186:2166): 52×56px
// Logo image (I662:14391;178:1033): 52×48px — non-interactive per test GUI-b9805e65
// Language switcher frame (I662:14391;186:1601): 108×56px
// ============================================================

import Image from "next/image";
import { getLocale } from "next-intl/server";
import { LanguageSwitcher } from "./language-switcher";

export async function LoginHeader() {
  const currentLocale = await getLocale();

  return (
    <header className="login-header fixed top-0 left-0 right-0 z-20 flex items-center justify-between">
      {/* SAA Logo — plain image, NOT a link (test case GUI-b9805e65: non-interactive) */}
      <div className="flex items-center" style={{ width: 52, height: 56 }}>
        <Image
          src="/login/logo-saa.png"
          alt="Sun* Awards 2025 logo"
          width={52}
          height={48}
          priority
          className="object-contain"
        />
      </div>

      {/* Language switcher — receives active locale from server cookie */}
      <LanguageSwitcher currentLocale={currentLocale} />
    </header>
  );
}
