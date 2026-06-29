/**
 * /award-information — Award Information detail page (server component).
 *
 * Auth-gated by the edge proxy (lib/supabase/proxy.ts): in the launched phase an
 * unauthenticated visitor is 302'd to /login; during prelaunch every non-"/" path
 * is 302'd to "/". The proxy matcher already covers this path (it excludes only
 * static/_next/image assets), so no access-control change is required.
 *
 * Layout (TC ID-3): title top / sticky nav left / award blocks centre / Kudos
 * banner bottom. Mirrors MoMorph screen zFYDgyj_pD.
 */

import { getTranslations } from "next-intl/server";
import { HomeHeader } from "@/components/home/home-header";
import { HomeFooter } from "@/components/home/home-footer";
import { HomeWidget } from "@/components/home/home-widget";
import { Toaster } from "@/components/ui/sonner";
import { KudosSection } from "@/components/home/kudos-section";
import { AwardInfoHero } from "@/components/awards/award-info-hero";
import { AwardNav, type AwardNavItem } from "@/components/awards/award-nav";
import { AwardDetailBlock } from "@/components/awards/award-detail-block";
import { AWARD_DETAILS } from "@/lib/award-details";

export default async function AwardInformationPage() {
  const t = await getTranslations("AwardInfo");

  const navItems: AwardNavItem[] = AWARD_DETAILS.map((award) => ({
    slug: award.slug,
    label: t(award.navKey as Parameters<typeof t>[0]),
  }));

  return (
    <div className="award-info">
      <HomeHeader active="awardsInfo" />
      <main>
        <AwardInfoHero />

        {/* Body — node mms_B_Hệ thống giải thưởng: nav aside + blocks column */}
        <section className="award-info-body" aria-label="Award system">
          <div className="award-info-body__inner">
            <aside className="award-info-body__aside">
              <AwardNav items={navItems} />
            </aside>
            <div className="award-info-body__blocks">
              {AWARD_DETAILS.map((award, index) => (
                <AwardDetailBlock key={award.slug} award={award} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* Sun* Kudos promo — same component as the homepage (mms_D1_Sunkudos) */}
        <KudosSection />
      </main>
      <HomeFooter active="awardsInfo" />
      <HomeWidget />
      {/* Toast host for the create-kudo dialog opened from HomeWidget. */}
      <Toaster />
    </div>
  );
}
