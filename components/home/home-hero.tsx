/**
 * HomeHero — full-screen hero section over the keyvisual BG.
 *
 * Design values from MoMorph node 2167:9030 (Bìa):
 *   padding: 96px 144px   gap: 120px  flex-col
 *   Full hero frame: 1512×4220px (contains all sections stacked)
 *
 * Hero content (node 2167:9031, Frame 487): 1224×596px, gap 40px, col
 *   - Root Further Logo: 451×200px (node 2788:12911)
 *   - Countdown frame (node 2167:9034): gap 16px col
 *     - Countdown time (node 2167:9035): 1224×176px
 *     - Event info (node 2167:9053): 637×64px
 *   - CTAs (node 2167:9062): gap 40px row
 *
 * Keyvisual BG (node 2167:9028): 1512×1392px, positioned behind all
 *
 * RULE: no getTranslations/getLocale inside `use cache`.
 * This is a plain async Server Component (no `use cache`).
 */

import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { formatEventDate } from "@/lib/countdown";
import { HomeCountdown } from "./home-countdown";

export async function HomeHero() {
  const t = await getTranslations("Homepage");

  // Event date shown from the configured countdown target (DD/MM/YYYY),
  // falling back to the localized string if the env var is unset/invalid.
  const eventDate =
    formatEventDate(process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE) ||
    t("hero.eventTimeValue");

  return (
    // The keyvisual BG + dark overlay live on the shared <HomeKeyvisualRegion>
    // wrapper (in homepage.tsx) so the artwork bleeds from the hero down into
    // the Root Further section, matching the design. This section is transparent.
    <section className="home-hero" aria-label="Hero">
      {/* Content — node 2167:9031 */}
      <div className="home-hero__content">
        {/* Root Further Logo — node 2788:12911 (451×200) */}
        <div className="home-hero__logo-wrap">
          {/* Page heading (visually hidden — the logo image conveys it visually) */}
          <h1 className="sr-only">Root Further — Sun* Annual Awards 2025</h1>
          <Image
            src="/home/root-further-logo.png"
            alt=""
            width={451}
            height={200}
            priority
            className="home-hero__root-logo object-contain"
          />
        </div>

        {/* Countdown + event info block — node 2167:9034 */}
        <div className="home-hero__countdown-block">
          {/* Client countdown island */}
          <HomeCountdown
            labelDays={t("hero.days")}
            labelHours={t("hero.hours")}
            labelMinutes={t("hero.minutes")}
            comingSoonText={t("hero.comingSoon")}
          />

          {/* Event info — node 2167:9053 (mms_B2_Thông tin sự kiện) */}
          <div className="home-hero__event-info">
            <div className="home-hero__event-row">
              {/* Time group */}
              <div className="home-hero__event-group">
                <span className="home-hero__event-label">
                  {t("hero.eventTimeLabel")}
                </span>
                <span className="home-hero__event-value">{eventDate}</span>
              </div>
              {/* Venue group */}
              <div className="home-hero__event-group">
                <span className="home-hero__event-label">
                  {t("hero.eventVenueLabel")}
                </span>
                <span className="home-hero__event-value">
                  {t("hero.eventVenueValue")}
                </span>
              </div>
            </div>
            {/* Livestream note — node 2167:9061 */}
            <p className="home-hero__livestream">{t("hero.livestreamNote")}</p>
          </div>
        </div>

        {/* CTAs — node 2167:9062 (mms_B3_Call-To-Action) */}
        <div className="home-hero__ctas">
          {/* ABOUT AWARDS — solid yellow, node 2167:9063 → award detail page */}
          <Link href="/award-information" className="home-hero__cta home-hero__cta--primary">
            <span>{t("hero.ctaAwards")}</span>
            <CtaArrow />
          </Link>
          {/* ABOUT KUDOS — outline, node 2167:9064 → kudos live board */}
          <Link href="/kudos" className="home-hero__cta home-hero__cta--outline">
            <span>{t("hero.ctaKudos")}</span>
            <CtaArrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* Up-right arrow for the CTAs — inherits the button's text colour via currentColor
   (dark on the primary button, white on the outline button). Path matches the
   MoMorph "Up" arrow icon (node 2167:9063;186:2691). */
function CtaArrow() {
  return (
    <svg
      className="home-hero__cta-arrow"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8.49945 18.3104L5.68945 15.5004L12.0595 9.12043H7.10945V5.69043H18.3095V16.8904H14.8895V11.9404L8.49945 18.3104Z"
        fill="currentColor"
      />
    </svg>
  );
}
