/**
 * Root Further Section — node 3204:10152 (Frame 486)
 * Design: 1152×1219px, padding 120px 104px, gap 32px, flex-col center
 * Watermark group: 290×134px centered above body content
 * Body text: Montserrat 700 24px/32px #FFFFFF, text-align justified
 * Quote: Montserrat 700 20px/32px #FFFFFF, text-align center
 */

import { getTranslations } from "next-intl/server";
import Image from "next/image";

export async function RootFurtherSection() {
  const t = await getTranslations("Homepage");

  return (
    <section
      aria-label="Root Further"
      className="home-root-further"
    >
      <div className="home-root-further__inner">
        {/* ROOT / FURTHER watermark text images — node 3204:10153 Group 434 */}
        <div className="home-root-further__watermark" aria-hidden="true">
          <Image
            src="/home/root-text.png"
            alt=""
            width={189}
            height={67}
            className="home-root-further__watermark-root"
          />
          <Image
            src="/home/further-text.png"
            alt=""
            width={290}
            height={67}
            className="home-root-further__watermark-further"
          />
        </div>

        {/* Body paragraphs — nodes 3204:10156, 3204:10162 */}
        <div className="home-root-further__body">
          <p className="home-root-further__para">{t("rootFurther.p1")}</p>
          <p className="home-root-further__para">{t("rootFurther.p2")}</p>
          <p className="home-root-further__para">{t("rootFurther.p3")}</p>

          {/* Quote — node 3204:10161 */}
          <blockquote className="home-root-further__quote">
            <p className="home-root-further__quote-text">{t("rootFurther.quote")}</p>
            <cite className="home-root-further__quote-attribution">
              {t("rootFurther.quoteAttribution")}
            </cite>
          </blockquote>

          <p className="home-root-further__para">{t("rootFurther.p4")}</p>
          <p className="home-root-further__para">{t("rootFurther.p5")}</p>
        </div>
      </div>
    </section>
  );
}
