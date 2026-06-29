/**
 * Homepage — server component that composes all homepage sections.
 *
 * Rendered at `/` in the launched phase (now >= NEXT_PUBLIC_EVENT_DATE) by the
 * server-side phase router in app/page.tsx; the edge proxy guarantees the
 * visitor is authenticated.
 * Sections implemented in Part A: HomeHeader, HomeHero
 * Sections stubbed for Part B: RootFurtherSection, AwardsSection,
 *   KudosSection, HomeFooter, HomeWidget
 */

import Image from "next/image";
import { HomeHeader } from "@/components/home/home-header";
import { HomeHero } from "@/components/home/home-hero";
import { RootFurtherSection } from "@/components/home/root-further-section";
import { AwardsSection } from "@/components/home/awards-section";
import { KudosSection } from "@/components/home/kudos-section";
import { HomeFooter } from "@/components/home/home-footer";
import { HomeWidget } from "@/components/home/home-widget";
import { Toaster } from "@/components/ui/sonner";

export function Homepage() {
  return (
    <div className="homepage">
      <HomeHeader />
      <main>
        {/* Shared key-visual region: the artwork (node 2167:9028) bleeds from the
            hero down into the Root Further section, fading to #00101A via the overlay. */}
        <div className="home-keyvisual-region">
          <div className="home-keyvisual-region__bg" aria-hidden="true">
            <Image
              src="/home/keyvisual-bg.png"
              alt=""
              fill
              priority
              className="object-cover object-top"
              sizes="100vw"
            />
          </div>
          <div className="home-keyvisual-region__overlay" aria-hidden="true" />
          <HomeHero />
          <RootFurtherSection />
        </div>
        <AwardsSection />
        <KudosSection />
      </main>
      <HomeFooter />
      <HomeWidget />
      {/* Toast host for the create-kudo dialog opened from HomeWidget. */}
      <Toaster />
    </div>
  );
}
