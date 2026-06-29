/**
 * KudosSidebar — right sidebar for the /kudos page.
 *
 * Composes KudosStats (spec D.1) + the gift-recipients KudosLeaderboard (spec D.3).
 * Independent scroll when content overflows the viewport.
 *
 * Server component — purely compositional, no client state.
 */

import { getTranslations } from "next-intl/server";
import { KudosStats } from "@/components/kudos/kudos-stats";
import { KudosLeaderboard } from "@/components/kudos/kudos-leaderboard";
import type { UserStats, Leaderboards } from "@/lib/kudos/types";

interface KudosSidebarProps {
  stats: UserStats;
  leaderboards: Leaderboards;
}

export async function KudosSidebar({ stats, leaderboards }: KudosSidebarProps) {
  const t = await getTranslations("Kudos");

  return (
    <aside className="kudos-sidebar" aria-label="Sidebar">
      {/* Personal stats panel */}
      <KudosStats stats={stats} />

      {/* Gift recipients leaderboard */}
      <KudosLeaderboard
        title={t("leaderboardGift")}
        entries={leaderboards.giftRecipients}
      />
    </aside>
  );
}
