/**
 * AwardInfoHero — hero band for /award-information.
 *
 * MoMorph screen zFYDgyj_pD: keyvisual artwork (mms_3_Keyvisual) bleeding behind
 * the header, the ROOT FURTHER logo over it, then the page title block
 * (mms_A_Title): small caption + large yellow title.
 *
 * Plain async Server Component (no `use cache`) — same rule as home-hero.
 */

import Image from "next/image";
import { getTranslations } from "next-intl/server";

export async function AwardInfoHero() {
  const t = await getTranslations("AwardInfo");

  return (
    <section className="award-info-hero" aria-label="Hero">
      {/* Keyvisual artwork — reused from the homepage (node 2167:9028) */}
      <div className="award-info-hero__bg" aria-hidden="true">
        <Image
          src="/home/keyvisual-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "center 85%" }}
        />
      </div>
      <div className="award-info-hero__overlay" aria-hidden="true" />

      <div className="award-info-hero__inner">
        {/* ROOT FURTHER logo — node 2789:12915 */}
        <Image
          src="/home/root-further-logo.png"
          alt="Root Further"
          width={300}
          height={133}
          priority
          className="award-info-hero__logo object-contain"
        />

        {/* Title block — node 313:8453 (mms_A_Title hệ thống giải thưởng) */}
        <div className="award-info-hero__title-group">
          <p className="award-info-hero__caption">{t("hero.caption")}</p>
          {/* Divider — node 313:8455 (Rectangle 26) */}
          <div className="award-info-hero__divider" aria-hidden="true" />
          <h1 className="award-info-hero__title">{t("hero.title")}</h1>
        </div>
      </div>
    </section>
  );
}
