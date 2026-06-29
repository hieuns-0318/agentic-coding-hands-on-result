/**
 * Unit tests for lib/award-details.ts
 *
 * Validates the Award Detail data structure:
 * - Array length and slug ordering
 * - Parity with homepage AWARD_CATEGORIES
 * - Prize count per award (signature-creator has 2, others have 1)
 * - i18n key structure and validity
 */

import { describe, it, expect } from "vitest";
import { AWARD_DETAILS, type AwardDetail, type AwardPrize } from "@/lib/award-details";
import { AWARD_CATEGORIES } from "@/lib/awards";

describe("AWARD_DETAILS", () => {
  describe("array structure", () => {
    it("should have exactly 6 award details", () => {
      expect(AWARD_DETAILS).toHaveLength(6);
    });

    it("should contain only AwardDetail objects with required fields", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award).toHaveProperty("slug");
        expect(award).toHaveProperty("nameImg");
        expect(award).toHaveProperty("navKey");
        expect(award).toHaveProperty("titleKey");
        expect(award).toHaveProperty("descKey");
        expect(award).toHaveProperty("quantity");
        expect(award).toHaveProperty("unitKey");
        expect(award).toHaveProperty("prizes");
      });
    });
  });

  describe("slug parity with AWARD_CATEGORIES (TC ID-6)", () => {
    it("should have slugs matching AWARD_CATEGORIES in the same order", () => {
      const detailSlugs = AWARD_DETAILS.map((d) => d.slug);
      const categorySlugs = AWARD_CATEGORIES.map((c) => c.slug);

      expect(detailSlugs).toEqual(categorySlugs);
    });

    it("should maintain the exact order: top-talent, top-project, top-project-leader, best-manager, signature-creator, mvp", () => {
      const expectedOrder = [
        "top-talent",
        "top-project",
        "top-project-leader",
        "best-manager",
        "signature-creator",
        "mvp",
      ];

      const actualOrder = AWARD_DETAILS.map((d) => d.slug);
      expect(actualOrder).toEqual(expectedOrder);
    });
  });

  describe("slug validation", () => {
    it("all slugs should be unique", () => {
      const slugs = AWARD_DETAILS.map((d) => d.slug);
      const uniqueSlugs = new Set(slugs);

      expect(slugs).toHaveLength(uniqueSlugs.size);
    });

    it("all slugs should be URL-safe (lowercase alphanumeric and hyphens only)", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.slug).toMatch(/^[a-z0-9-]+$/);
      });
    });

    it("all slugs should match their corresponding AWARD_CATEGORIES slug", () => {
      const categoryMap = new Map(AWARD_CATEGORIES.map((c) => [c.slug, c]));

      AWARD_DETAILS.forEach((award) => {
        expect(categoryMap.has(award.slug)).toBe(true);
      });
    });
  });

  describe("prizes structure (TC ID-6)", () => {
    it("should have exactly 1 prize for all awards except signature-creator", () => {
      AWARD_DETAILS.forEach((award) => {
        if (award.slug === "signature-creator") {
          expect(award.prizes).toHaveLength(2);
        } else {
          expect(award.prizes).toHaveLength(1);
        }
      });
    });

    it("signature-creator should have exactly 2 prizes (individual and team)", () => {
      const signatureCreator = AWARD_DETAILS.find((a) => a.slug === "signature-creator");

      expect(signatureCreator).toBeDefined();
      expect(signatureCreator!.prizes).toHaveLength(2);
      expect(signatureCreator!.prizes[0].captionKey).toBe("meta.forIndividual");
      expect(signatureCreator!.prizes[1].captionKey).toBe("meta.forTeam");
    });

    it("should have non-empty value strings for all prizes", () => {
      AWARD_DETAILS.forEach((award) => {
        award.prizes.forEach((prize) => {
          expect(prize.value).toBeDefined();
          expect(typeof prize.value).toBe("string");
          expect(prize.value.length).toBeGreaterThan(0);
        });
      });
    });

    it("all prizes should have valid captionKey values", () => {
      const validCaptions = new Set([
        "meta.perAward",
        "meta.forIndividual",
        "meta.forTeam",
      ]);

      AWARD_DETAILS.forEach((award) => {
        award.prizes.forEach((prize) => {
          expect(validCaptions.has(prize.captionKey)).toBe(true);
        });
      });
    });

    it("non-signature-creator awards should use meta.perAward caption", () => {
      AWARD_DETAILS.filter((a) => a.slug !== "signature-creator").forEach(
        (award) => {
          expect(award.prizes[0].captionKey).toBe("meta.perAward");
        }
      );
    });
  });

  describe("i18n key structure", () => {
    it("all navKey values should follow pattern nav.<slug>", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.navKey).toBe(`nav.${award.slug}`);
      });
    });

    it("all titleKey values should follow pattern items.<slug>.title", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.titleKey).toBe(`items.${award.slug}.title`);
      });
    });

    it("all descKey values should follow pattern items.<slug>.desc", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.descKey).toBe(`items.${award.slug}.desc`);
      });
    });

    it("all unitKey values should follow pattern items.<slug>.unit", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.unitKey).toBe(`items.${award.slug}.unit`);
      });
    });
  });

  describe("quantity field", () => {
    it("all quantity fields should be non-empty strings", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.quantity).toBeDefined();
        expect(typeof award.quantity).toBe("string");
        expect(award.quantity.length).toBeGreaterThan(0);
      });
    });

    it("should have expected quantities for known awards", () => {
      const quantityMap: Record<string, string> = {
        "top-talent": "10",
        "top-project": "02",
        "top-project-leader": "03",
        "best-manager": "01",
        "signature-creator": "01",
        mvp: "01",
      };

      AWARD_DETAILS.forEach((award) => {
        expect(award.quantity).toBe(quantityMap[award.slug]);
      });
    });
  });

  describe("nameImg field", () => {
    it("all nameImg values should be valid paths", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.nameImg).toMatch(/^\/home\/award-[\w-]+\.png$/);
      });
    });

    it("nameImg path should match the award slug", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.nameImg).toContain(award.slug);
      });
    });
  });

  describe("data consistency", () => {
    it("should have matching slug in all related i18n keys", () => {
      AWARD_DETAILS.forEach((award) => {
        expect(award.navKey).toContain(award.slug);
        expect(award.titleKey).toContain(award.slug);
        expect(award.descKey).toContain(award.slug);
        expect(award.unitKey).toContain(award.slug);
      });
    });

    it("should have consistent slug across all string fields", () => {
      AWARD_DETAILS.forEach((award) => {
        // Extract slug from each i18n key and verify they match
        const navSlug = award.navKey.split(".")[1];
        const titleSlug = award.titleKey.split(".")[1];
        const descSlug = award.descKey.split(".")[1];
        const unitSlug = award.unitKey.split(".")[1];

        expect(navSlug).toBe(award.slug);
        expect(titleSlug).toBe(award.slug);
        expect(descSlug).toBe(award.slug);
        expect(unitSlug).toBe(award.slug);
      });
    });
  });

  describe("type safety", () => {
    it("should be a readonly array", () => {
      // AWARD_DETAILS is declared as a const array
      expect(Array.isArray(AWARD_DETAILS)).toBe(true);
    });

    it("should satisfy the AwardDetail interface", () => {
      AWARD_DETAILS.forEach((award) => {
        // Verify each award is a valid AwardDetail
        const detail: AwardDetail = award;
        expect(detail.slug).toBeDefined();
      });
    });
  });
});
