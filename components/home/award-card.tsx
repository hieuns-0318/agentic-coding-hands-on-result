/**
 * AwardCard — single award category card
 * Design: 336×504px card (flex-col gap 24px)
 * Image zone: 336×336px with glow BG (mix-blend-mode: screen)
 *   box-shadow: 0 4px 4px rgba(0,0,0,0.25), 0 0 6px #FAE287
 * Text zone: gap 4px
 *   Title: award name PNG image 32px height, color #FFEA9E (text shown as fallback)
 *   Desc:  Montserrat 400 16px/24px #FFFFFF letter-spacing 0.5px, 2-line clamp
 *   Link:  "Chi tiết" Montserrat 500 16px/24px #FFFFFF + arrow icon
 * Hover: translateY(-4px) + enhanced glow shadow
 */

import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import type { AwardCategory } from "@/lib/awards";

interface AwardCardProps {
  award: AwardCategory;
}

export async function AwardCard({ award }: AwardCardProps) {
  const t = await getTranslations("Homepage");
  const title = t(award.titleKey as Parameters<typeof t>[0]);
  const desc = t(award.descKey as Parameters<typeof t>[0]);

  return (
    <article className="home-award-card" id={award.slug}>
      {/* Award image zone — mms_C2.1.1_Picture-Award */}
      <div className="home-award-card__image-wrap">
        {/* Glow background circle (mix-blend-mode: screen) */}
        <Image
          src="/home/award-glow-bg.png"
          alt=""
          width={336}
          height={336}
          className="home-award-card__glow"
          aria-hidden="true"
        />
        {/* Award title image (name as graphic) */}
        <Image
          src={award.imageSrc}
          alt={title}
          width={232}
          height={64}
          className="home-award-card__title-img"
        />
      </div>

      {/* Text content — Frame 490 */}
      <div className="home-award-card__content">
        {/* Text title fallback (accessible label) */}
        <h3 className="home-award-card__title">{title}</h3>
        <p className="home-award-card__desc">{desc}</p>
        <Link
          href={`/award-information#${award.slug}`}
          className="home-award-card__link"
          aria-label={`${t("awards.detailLink")} — ${title}`}
        >
          <span>{t("awards.detailLink")}</span>
          {/* Arrow icon — detail-arrow.svg */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/home/detail-arrow.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
