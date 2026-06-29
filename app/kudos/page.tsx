/**
 * /kudos — Sun* Kudos Live Board (server component).
 *
 * Auth-gated by the edge proxy (lib/supabase/proxy.ts): in the launched phase an
 * unauthenticated visitor is 302'd to /login; during prelaunch every non-"/" path
 * is 302'd to "/". The proxy matcher already covers this path.
 *
 * P11: fully data-driven. The page provisions the viewer's member row, fetches
 * every section from the Supabase data layer (lib/kudos/queries.ts), and passes
 * the results into the client islands. Filters live in KudosFilterProvider so a
 * hashtag/department selection narrows both the highlight carousel and the feed.
 */

import { getTranslations } from "next-intl/server";
import { HomeHeader } from "@/components/home/home-header";
import { HomeFooter } from "@/components/home/home-footer";
import { HomeWidget } from "@/components/home/home-widget";
import { KudosBanner } from "@/components/kudos/kudos-banner";
import { KudosInputBar } from "@/components/kudos/kudos-input-bar";
import { KudosFilters } from "@/components/kudos/kudos-filters";
import { HighlightCarousel } from "@/components/kudos/highlight-carousel";
import { SpotlightBoard } from "@/components/kudos/spotlight-board";
import { KudosFeed } from "@/components/kudos/kudos-feed";
import { KudosSidebar } from "@/components/kudos/kudos-sidebar";
import { KudosFilterProvider } from "@/lib/kudos/kudos-filter-context";
import { Toaster } from "@/components/ui/sonner";
import {
  getHighlightKudos,
  getFeed,
  getHashtagFilters,
  getDepartmentFilters,
  getUserStats,
  getLeaderboards,
  getSpotlightNodes,
  getSpotlightRecent,
  getKudosCount,
} from "@/lib/kudos/queries";

export default async function KudosPage() {
  const t = await getTranslations("Kudos");

  // Member provisioning happens at login (app/auth/callback/route.ts), so the
  // viewer's row already exists by the time the board loads.
  const [
    highlight,
    feed,
    hashtags,
    departments,
    stats,
    leaderboards,
    spotlightNodes,
    spotlightRecent,
    kudosCount,
  ] = await Promise.all([
    getHighlightKudos(),
    getFeed(),
    getHashtagFilters(),
    getDepartmentFilters(),
    getUserStats(),
    getLeaderboards(),
    getSpotlightNodes(),
    getSpotlightRecent(),
    getKudosCount(),
  ]);

  return (
    <div className="kudos-page">
      <HomeHeader active="kudos" />
      <main>
        {/* Banner — phase-02 */}
        <KudosBanner />

        {/* Input bar — phase-02 */}
        <KudosInputBar />

        {/* Filters narrow BOTH the highlight carousel and the feed. */}
        <KudosFilterProvider>
          {/* Highlight Kudos carousel — phase-03 */}
          <section aria-label={t("highlightTitle")} className="kudos-highlight">
            <div className="kudos-highlight__header">
              <p className="kudos-highlight__subtitle">{t("highlightSubtitle")}</p>
              <div className="kudos-highlight__title-row">
                <h2 className="kudos-highlight__title">{t("highlightTitle")}</h2>
                <KudosFilters hashtags={hashtags} departments={departments} />
              </div>
            </div>

            <HighlightCarousel cards={highlight} />
          </section>

          {/* Spotlight interactive word cloud — phase-04 */}
          <section aria-label={t("spotlightTitle")} className="kudos-spotlight">
            <div className="kudos-spotlight__header">
              <p className="kudos-spotlight__subtitle">{t("highlightSubtitle")}</p>
              <h2 className="kudos-spotlight__title">{t("spotlightTitle")}</h2>
            </div>

            <SpotlightBoard
              nodes={spotlightNodes}
              totalCount={kudosCount}
              recentItems={spotlightRecent}
              messages={{
                kudosCountLabel: t("kudosCountLabel", { count: kudosCount }),
                searchPlaceholder: t("searchPlaceholder"),
                panZoomTooltip: t("panZoomTooltip"),
                emptyData: t("emptyData"),
              }}
            />
          </section>

          {/* All Kudos feed + sidebar — phase-05 + phase-06 */}
          <section aria-label={t("allKudosTitle")} className="kudos-all">
            <header className="kudos-all__header">
              <p className="kudos-all__subtitle">{t("highlightSubtitle")}</p>
              <h2 className="kudos-all__title">{t("allKudosTitle")}</h2>
            </header>

            <div className="kudos-all__body">
              <div className="kudos-all__feed">
                <KudosFeed initialPage={feed} />
              </div>

              <div className="kudos-all__sidebar">
                <KudosSidebar stats={stats} leaderboards={leaderboards} />
              </div>
            </div>
          </section>
        </KudosFilterProvider>
      </main>
      <HomeFooter active="kudos" />
      <HomeWidget />
      {/* Toast provider — mounted once for the entire kudos page */}
      <Toaster />
    </div>
  );
}
