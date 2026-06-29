// ============================================================
// LoginFooter — fixed bottom bar (node 662:14447 mms_D_Footer)
// Design values from MoMorph screen GzbNeVGJHz:
//   width:1440px  padding:40px 90px
//   border-top: 1px solid #2E3940
//   display:flex  align-items:center  justify-content:space-between
// Copyright text (I662:14447;342:1413):
//   "Montserrat Alternates" 700 16px/24px  #FFFFFF  text-align:center
//   width:275px  positioned at center (x=582)
// ============================================================

import { getTranslations } from "next-intl/server";

export async function LoginFooter() {
  const t = await getTranslations("LoginPage");

  return (
    <footer className="login-footer fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between">
      {/* Spacer to balance the centered copyright */}
      <span aria-hidden="true" className="login-footer__spacer" />

      {/* Copyright — node I662:14447;342:1413 */}
      <p
        className="login-footer__copyright font-montserrat font-bold text-white text-center"
        style={{
          /* Montserrat Alternates not separately loaded; Montserrat is the closest available */
          fontSize: 16,
          lineHeight: "24px",
        }}
      >
        {t("copyright")}
      </p>

      {/* Spacer to balance flex layout (justify-content:space-between on 1440px) */}
      <span aria-hidden="true" className="login-footer__spacer" />
    </footer>
  );
}
