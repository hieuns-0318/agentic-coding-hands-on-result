/**
 * Kudos Section — node 3390:10349 (mms_D1_Sunkudos)
 * Design: 1224×500px dark card, border-radius 16px, bg #0F0F0F + kudos-bg.png
 * Content left (457×408px, gap 32px flex-col center):
 *   Label: "Phong trào ghi nhận" — Montserrat 700 24px/32px #FFFFFF
 *   Title: "Sun* Kudos" — Montserrat 700 57px/64px #FFEA9E letter-spacing -0.25px
 *   Desc:  Montserrat 700 16px/24px #FFFFFF letter-spacing 0.5px text-justified
 *   Button: 126×56px bg #FFEA9E, border-radius 4px, padding 16px, gap 8px
 * Art right: kudos-logo.svg (364×72px) + decorative frame 264×219px
 */

import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

export async function KudosSection() {
  const t = await getTranslations("Homepage");

  return (
    <section aria-label="Sun* Kudos" className="home-kudos">
      <div className="home-kudos__card">
        {/* Background image */}
        <Image
          src="/home/kudos-bg.png"
          alt=""
          fill
          className="home-kudos__bg-img"
          aria-hidden="true"
        />

        {/* Left content — mms_D2_Content */}
        <div className="home-kudos__content">
          <div className="home-kudos__text-group">
            <p className="home-kudos__label">{t("kudos.label")}</p>
            <h2 className="home-kudos__title">{t("kudos.title")}</h2>
            <p className="home-kudos__desc">
              <span className="home-kudos__desc-lead">{t("kudos.descLead")}</span>
              {t("kudos.description")}
            </p>
          </div>

          {/* CTA button — mms_D2.1_Button-IC */}
          <Link href="/kudos" className="home-kudos__btn" aria-label={t("kudos.detailLink")}>
            <span>{t("kudos.detailLink")}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/home/kudos-arrow.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Right art — kudos logo + decorative */}
        <div className="home-kudos__art" aria-hidden="true">
          <Image
            src="/home/kudos-logo.svg"
            alt="Sun* Kudos"
            width={364}
            height={72}
            className="home-kudos__logo"
          />
        </div>
      </div>
    </section>
  );
}
