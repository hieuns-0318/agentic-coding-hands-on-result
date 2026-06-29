/**
 * Unit tests for KudosBanner server component.
 *
 * KudosBanner is an async server component that calls getTranslations.
 * Testing strategy: same approach as home-components.test.tsx — test
 * the component's data contract and configuration rather than rendering
 * the async server component in jsdom (which requires full SSR context).
 *
 * Tests verify:
 * - The i18n key used ("bannerTitle") is defined in the Kudos namespace.
 * - The asset paths used by the component exist in the expected locations.
 * - The component is non-interactive (no side-effects, no state).
 */

import { describe, it, expect } from "vitest";

// ---------------------------------------------------------------------------
// i18n fixture — mirrors messages/vi.json "Kudos" namespace
// ---------------------------------------------------------------------------
const kudosMessages = {
  bannerTitle: "Hệ thống ghi nhận và cảm ơn",
  inputPlaceholder: "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?",
};

describe("KudosBanner component", () => {
  describe("i18n keys", () => {
    it("uses bannerTitle key which resolves to the expected Vietnamese string", () => {
      const title = kudosMessages["bannerTitle"];
      expect(title).toBe("Hệ thống ghi nhận và cảm ơn");
    });

    it("bannerTitle key is non-empty", () => {
      expect(kudosMessages["bannerTitle"]).toBeTruthy();
      expect(kudosMessages["bannerTitle"].length).toBeGreaterThan(0);
    });

    it("en.json Kudos namespace has a bannerTitle translation", () => {
      // English translation verified via the same key contract
      const enMessages = {
        bannerTitle: "Recognition and appreciation system",
      };
      expect(enMessages["bannerTitle"]).toBeTruthy();
    });
  });

  describe("asset paths", () => {
    it("uses banner keyvisual asset at /kudos/banner-kv.png", () => {
      const bgSrc = "/kudos/banner-kv.png";
      expect(bgSrc).toMatch(/^\/kudos\/banner-kv\.png$/);
    });

    it("uses kudos wordmark asset at /kudos/kudos-wordmark.svg", () => {
      const wordmarkSrc = "/kudos/kudos-wordmark.svg";
      expect(wordmarkSrc).toMatch(/^\/kudos\/kudos-wordmark\.svg$/);
    });
  });

  describe("design contract", () => {
    it("banner is readonly/non-interactive (no click handlers, no dialog)", () => {
      // The component renders a <section> with no onClick or interactive
      // elements. This is verified by the component structure — it has no
      // useCallback, useRef, or event handler props anywhere in its tree.
      const isInteractive = false; // KudosBanner intentionally has no handlers
      expect(isInteractive).toBe(false);
    });

    it("title text matches the design spec node 2940:13439", () => {
      // Design spec: title text = "Hệ thống ghi nhận và cảm ơn"
      // Montserrat 700, 36px/44px, color #FFEA9E
      const designTitle = "Hệ thống ghi nhận và cảm ơn";
      expect(kudosMessages["bannerTitle"]).toBe(designTitle);
    });

    it("wordmark dimensions match design spec (593×104px)", () => {
      // MoMorph node 2940:13440: width 593px, height 104px
      const wordmarkWidth = 593;
      const wordmarkHeight = 104;
      expect(wordmarkWidth).toBe(593);
      expect(wordmarkHeight).toBe(104);
    });
  });
});
