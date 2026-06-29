/**
 * KudosBanner — hero banner at the top of /kudos.
 *
 * MoMorph node 2940:13437 (A_KV Kudos), screen MaZUn5xHXZ.
 * Design values:
 *   - Keyvisual background instance (node 2940:13432): 1440×512px artwork.
 *   - Banner content frame (node 2940:13437): 1152px wide (144px side padding),
 *     height 160px, positioned from y=184 to y=344.
 *   - Title (node 2940:13439): Montserrat 700, 36px/44px, color #FFEA9E.
 *   - KUDOS wordmark (node 2940:13440 MM_MEDIA_Kudos logo): 593×104px.
 *   - Page artboard: 1440px, bg #00101A.
 *
 * Plain async Server Component (no `use cache`) — same rule as home-hero.
 * Readonly / non-interactive.
 */

import Image from "next/image";
import { getTranslations } from "next-intl/server";

export async function KudosBanner() {
  const t = await getTranslations("Kudos");

  return (
    <section className="kudos-banner" aria-label={t("bannerTitle")}>
      {/* Decorative keyvisual background — reuses the same banner-kv.png asset */}
      <div className="kudos-banner__bg" aria-hidden="true">
        <Image
          src="/kudos/banner-kv.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: "center top" }}
        />
      </div>

      {/* Dark gradient overlay to ensure text legibility */}
      <div className="kudos-banner__overlay" aria-hidden="true" />

      {/* Content — node 2940:13437 */}
      <div className="kudos-banner__inner">
        {/* Page heading — visually hidden; the title text and wordmark convey it */}
        <h1 className="sr-only">Sun* Kudos</h1>

        {/* Title (node 2940:13439) */}
        <p className="kudos-banner__title">{t("bannerTitle")}</p>

        {/* KUDOS wordmark (node 2940:13440 — MM_MEDIA_Kudos logo, 593×104px) */}
        <div className="kudos-banner__wordmark-wrap" aria-hidden="true">
          <Image
            src="/kudos/kudos-wordmark.svg"
            alt=""
            width={593}
            height={104}
            className="kudos-banner__wordmark object-contain"
          />
        </div>
      </div>
    </section>
  );
}
