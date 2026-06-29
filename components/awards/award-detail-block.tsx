/**
 * AwardDetailBlock — one award entry on /award-information (node mms_D.1…D.6).
 *
 * Layout: 336×336 trophy (shared frame + reused name graphic) beside the content
 * column (title, long description, quantity, prize value). The trophy side
 * alternates by index parity to match the design (even = left, odd = right).
 *
 * `id={slug}` is the anchor target for homepage deep-links and the left-nav;
 * `scroll-margin-top` offsets the sticky header so the title isn't hidden.
 * Signature 2025 - Creator renders two prize rows (individual / team), TC ID-6.
 */

import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { AwardDetail } from "@/lib/award-details";
import { TargetIcon, DiamondIcon, LicenseIcon } from "./award-icons";

interface AwardDetailBlockProps {
  award: AwardDetail;
  /** Position in the list — drives the alternating trophy side. */
  index: number;
}

export async function AwardDetailBlock({ award, index }: AwardDetailBlockProps) {
  const t = await getTranslations("AwardInfo");
  const title = t(award.titleKey as Parameters<typeof t>[0]);
  const trophyRight = index % 2 === 1;

  return (
    <article
      id={award.slug}
      className={`award-block${trophyRight ? " award-block--reverse" : ""}`}
    >
      {/* Trophy — shared 336×336 frame with the award name graphic centred */}
      <div className="award-block__trophy">
        <Image
          src="/awards/trophy-frame.png"
          alt=""
          width={336}
          height={336}
          priority={index === 0}
          className="award-block__trophy-frame"
          aria-hidden="true"
        />
        <Image
          src={award.nameImg}
          alt={title}
          width={232}
          height={37}
          priority={index === 0}
          className="award-block__trophy-name"
        />
      </div>

      {/* Content column */}
      <div className="award-block__content">
        {/* Title — leading target icon (MM_MEDIA_Target) */}
        <div className="award-block__title-row">
          <TargetIcon className="award-block__icon" />
          <h2 className="award-block__title">{title}</h2>
        </div>

        <p className="award-block__desc">
          {t(award.descKey as Parameters<typeof t>[0])}
        </p>

        {/* Quantity — Số lượng giải thưởng (ruled above & below, design Rectangle 8/10) */}
        <div className="award-block__meta award-block__meta--divided">
          <DiamondIcon className="award-block__icon" />
          <span className="award-block__meta-label">{t("meta.quantityLabel")}</span>
          <span className="award-block__meta-qty">{award.quantity}</span>
          <span className="award-block__meta-unit">
            {t(award.unitKey as Parameters<typeof t>[0])}
          </span>
        </div>

        {/* Prize value(s) — Giá trị giải thưởng (Signature has two) */}
        {award.prizes.map((prize, i) => (
          <div className="award-block__prize" key={`${prize.captionKey}-${i}`}>
            {i > 0 && <span className="award-block__prize-or">{t("meta.or")}</span>}
            <div className="award-block__meta">
              <LicenseIcon className="award-block__icon" />
              <span className="award-block__meta-label">{t("meta.valueLabel")}</span>
            </div>
            <p className="award-block__prize-value">{prize.value}</p>
            <p className="award-block__prize-caption">
              {t(prize.captionKey as Parameters<typeof t>[0])}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
