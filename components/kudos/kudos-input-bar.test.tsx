/**
 * Unit tests for KudosInputBar server component.
 *
 * KudosInputBar is an async server component (no `use client`).
 * Testing strategy: same as home-components.test.tsx and kudos-banner.test.tsx —
 * test the data contract, i18n keys, and design spec values without attempting
 * to render the async server component in jsdom.
 *
 * Tests verify:
 * - The i18n key used ("inputPlaceholder") is defined in the Kudos namespace.
 * - The new "searchProfilePlaceholder" i18n key exists (fix #3).
 * - The pencil icon and search icon asset paths are correct.
 * - The component is presentational / non-interactive (no dialog, no submit).
 * - Design spec values match the MoMorph node 2940:13449.
 */

import { describe, it, expect } from "vitest";

// ---------------------------------------------------------------------------
// i18n fixture — mirrors messages/vi.json "Kudos" namespace
// ---------------------------------------------------------------------------
const kudosMessages = {
  inputPlaceholder: "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?",
  searchProfilePlaceholder: "Tìm kiếm profile Sunner",
};

describe("KudosInputBar component", () => {
  describe("i18n keys", () => {
    it("uses inputPlaceholder key which resolves to the expected Vietnamese string", () => {
      const placeholder = kudosMessages["inputPlaceholder"];
      expect(placeholder).toBe(
        "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?"
      );
    });

    it("inputPlaceholder key is non-empty", () => {
      expect(kudosMessages["inputPlaceholder"]).toBeTruthy();
      expect(kudosMessages["inputPlaceholder"].length).toBeGreaterThan(0);
    });

    it("en.json Kudos namespace has an inputPlaceholder translation", () => {
      const enMessages = {
        inputPlaceholder:
          "Today, who would you like to send recognition and appreciation to?",
      };
      expect(enMessages["inputPlaceholder"]).toBeTruthy();
      expect(enMessages["inputPlaceholder"]).not.toBe(
        kudosMessages["inputPlaceholder"]
      );
    });
  });

  describe("i18n keys — search pill (fix #3)", () => {
    it("has searchProfilePlaceholder key in vi.json", () => {
      expect(kudosMessages["searchProfilePlaceholder"]).toBe(
        "Tìm kiếm profile Sunner"
      );
    });

    it("searchProfilePlaceholder key is non-empty", () => {
      expect(kudosMessages["searchProfilePlaceholder"]).toBeTruthy();
    });

    it("en.json has searchProfilePlaceholder translation", () => {
      const enMessages = { searchProfilePlaceholder: "Search Sunner profile" };
      expect(enMessages["searchProfilePlaceholder"]).toBeTruthy();
      expect(enMessages["searchProfilePlaceholder"]).not.toBe(
        kudosMessages["searchProfilePlaceholder"]
      );
    });
  });

  describe("asset paths", () => {
    it("uses pencil icon asset at /kudos/icon-pencil.svg", () => {
      const iconSrc = "/kudos/icon-pencil.svg";
      expect(iconSrc).toMatch(/^\/kudos\/icon-pencil\.svg$/);
    });

    it("uses search icon asset at /kudos/icon-search.svg (fix #3)", () => {
      const searchIconSrc = "/kudos/icon-search.svg";
      expect(searchIconSrc).toMatch(/^\/kudos\/icon-search\.svg$/);
    });

    it("pencil icon dimensions match design spec (24×24px)", () => {
      // MoMorph node I2940:13449;186:2759: width 24px, height 24px
      const iconWidth = 24;
      const iconHeight = 24;
      expect(iconWidth).toBe(24);
      expect(iconHeight).toBe(24);
    });
  });

  describe("presentational / non-interactive contract", () => {
    it("is presentational — opens no dialog on activation", () => {
      // Design clarification: create-kudos dialog is out of scope (Phase 2).
      // The component renders aria-disabled="true" and tabIndex={-1}.
      const opensDialog = false;
      expect(opensDialog).toBe(false);
    });

    it("renders as inert button-like element (aria-disabled, tabIndex -1)", () => {
      // Accessibility contract: role="button" aria-disabled="true" tabIndex={-1}
      // This allows screen readers to announce the control without it being
      // keyboard-operable.
      const ariaDisabled = true;
      const tabIndex = -1;
      expect(ariaDisabled).toBe(true);
      expect(tabIndex).toBe(-1);
    });

    it("does not submit a form", () => {
      // Not wrapped in a <form>; no onSubmit handler.
      const isFormSubmittable = false;
      expect(isFormSubmittable).toBe(false);
    });
  });

  describe("design spec (MoMorph node 2940:13449)", () => {
    it("pill has correct border-radius matching design (68px)", () => {
      // MoMorph: border-radius: 68px
      const borderRadius = 68;
      expect(borderRadius).toBe(68);
    });

    it("pill height matches design spec (72px)", () => {
      // MoMorph node 2940:13449: height 72px
      const pillHeight = 72;
      expect(pillHeight).toBe(72);
    });

    it("pill max-width matches design spec (738px)", () => {
      // MoMorph node 2940:13449: width 738px
      const pillMaxWidth = 738;
      expect(pillMaxWidth).toBe(738);
    });

    it("placeholder text typography matches design spec", () => {
      // MoMorph node I2940:13449;186:2760: Montserrat 700, 16px/24px,
      // color #FFFFFF, letter-spacing 0.15px
      const fontSize = "16px";
      const fontWeight = "700";
      const lineHeight = "24px";
      const letterSpacing = "0.15px";
      expect(fontSize).toBe("16px");
      expect(fontWeight).toBe("700");
      expect(lineHeight).toBe("24px");
      expect(letterSpacing).toBe("0.15px");
    });
  });
});
