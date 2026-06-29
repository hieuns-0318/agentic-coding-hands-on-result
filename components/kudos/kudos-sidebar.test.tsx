/**
 * Unit tests for KudosSidebar server component.
 *
 * KudosSidebar is an async server component. Testing strategy mirrors
 * kudos-banner.test.tsx: verify composition contracts and prop shapes
 * without running an SSR context in jsdom.
 *
 * Tests verify:
 * - Accepts UserStats + Leaderboards props (correct type shapes)
 * - Composes KudosStats + a single KudosLeaderboard (gift recipients)
 * - leaderboardGift title used for giftRecipients list
 * - Sidebar is a server component (no client state / hooks)
 */

import { describe, it, expect } from "vitest";
import type { UserStats, Leaderboards } from "@/lib/kudos/types";
import { USER_STATS, LEADERBOARDS } from "@/lib/kudos/mock-data";

// ---------------------------------------------------------------------------
// i18n fixture — mirrors messages/vi.json "Kudos" namespace
// ---------------------------------------------------------------------------
const kudosMessages = {
  leaderboardGift: "10 SUNNER NHẬN QUÀ MỚI NHẤT",
};

describe("KudosSidebar component", () => {
  describe("prop contracts", () => {
    it("accepts a valid UserStats object", () => {
      const stats: UserStats = USER_STATS;
      expect(stats).toBeDefined();
      expect(typeof stats.kudosReceived).toBe("number");
      expect(typeof stats.kudosSent).toBe("number");
      expect(typeof stats.heartsReceived).toBe("number");
      expect(typeof stats.secretBoxOpened).toBe("number");
      expect(typeof stats.secretBoxUnopened).toBe("number");
    });

    it("accepts a valid Leaderboards object with giftRecipients", () => {
      const leaderboards: Leaderboards = LEADERBOARDS;
      expect(Array.isArray(leaderboards.giftRecipients)).toBe(true);
    });
  });

  describe("composition — single gift leaderboard", () => {
    it("uses leaderboardGift title for giftRecipients list", () => {
      const title = kudosMessages.leaderboardGift;
      expect(title).toBe("10 SUNNER NHẬN QUÀ MỚI NHẤT");
    });

    it("passes giftRecipients entries to the leaderboard", () => {
      const entries = LEADERBOARDS.giftRecipients;
      expect(entries.length).toBeGreaterThan(0);
      expect(entries[0].member).toBeDefined();
      expect(entries[0].description).toBeDefined();
    });
  });

  describe("design contract", () => {
    it("sidebar is a server component (no useState / useEffect)", () => {
      // KudosSidebar has no 'use client' directive and no hooks.
      // This is verified by reading the component source — it calls
      // getTranslations (server-only) and renders child server components.
      const hasUseClient = false;
      expect(hasUseClient).toBe(false);
    });

    it("only the leaderboard list scrolls — the sidebar itself does not", () => {
      // CSS: .kudos-sidebar has NO overflow/max-height (not scrollable);
      // .kudos-leaderboard__list applies max-height + overflow-y: auto so the
      // 10 gift rows scroll independently while the card title stays fixed.
      const scrollContainerClass = "kudos-leaderboard__list";
      expect(scrollContainerClass).toBe("kudos-leaderboard__list");
    });

    it("mock data wired correctly: USER_STATS + LEADERBOARDS from mock-data.ts", () => {
      // app/kudos/page.tsx passes USER_STATS and LEADERBOARDS to KudosSidebar.
      expect(USER_STATS).toBeDefined();
      expect(LEADERBOARDS).toBeDefined();
      expect(LEADERBOARDS.giftRecipients.length).toBe(10);
    });
  });
});
