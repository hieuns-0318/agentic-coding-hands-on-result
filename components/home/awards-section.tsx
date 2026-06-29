/**
 * Awards Section — node 2167:9068 (Hệ thống giải thưởng)
 * Design: 1224×1353px, gap 80px flex-col
 * Header: caption 24px/32px + divider + title 57px/64px #FFEA9E
 * Grid: 3-col desktop, 2-col tablet, 1-col mobile, gap 80px between rows
 */

import { getTranslations } from "next-intl/server";
import { AWARD_CATEGORIES } from "@/lib/awards";
import { AwardCard } from "./award-card";

export async function AwardsSection() {
  const t = await getTranslations("Homepage");

  return (
    <section aria-label="Awards" className="home-awards">
      <div className="home-awards__inner">
        {/* Header — node 2167:9069 mms_C1_Header Giải thưởng */}
        <div className="home-awards__header">
          <p className="home-awards__caption">{t("awards.caption")}</p>
          <div className="home-awards__divider" />
          <div className="home-awards__title-row">
            <h2 className="home-awards__title">{t("awards.title")}</h2>
          </div>
        </div>

        {/* Award grid — mms_C2_Award list: 3 cols × 2 rows */}
        <div className="home-awards__grid">
          {AWARD_CATEGORIES.map((award) => (
            <AwardCard key={award.slug} award={award} />
          ))}
        </div>
      </div>
    </section>
  );
}
