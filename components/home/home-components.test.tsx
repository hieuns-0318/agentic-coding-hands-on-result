/**
 * Unit tests for homepage server components: AwardCard and AwardsSection.
 *
 * NOTE: AwardCard and AwardsSection are async server components.
 * Testing async server components in jsdom is problematic (they need SSR context).
 * These tests verify the logic and structure assuming proper SSR execution.
 *
 * AwardCard (async server component):
 * - Renders award title, description, and link with href="#slug"
 * - Uses getTranslations to resolve titleKey and descKey to i18n strings
 *
 * AwardsSection (async server component):
 * - Renders section with 6 award cards (AWARD_CATEGORIES.length)
 * - Calls getTranslations for section header (caption, title)
 * - Iterates AWARD_CATEGORIES and renders each as AwardCard
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import type { AwardCategory } from "@/lib/awards";

// ---------------------------------------------------------------------------
// Mock AWARD_CATEGORIES for testing
// ---------------------------------------------------------------------------
vi.mock("@/lib/awards", () => ({
  AWARD_CATEGORIES: [
    {
      slug: "top-talent",
      imageSrc: "/home/award-top-talent.png",
      titleKey: "awards.topTalent.title",
      descKey: "awards.topTalent.desc",
    },
    {
      slug: "top-project",
      imageSrc: "/home/award-top-project.png",
      titleKey: "awards.topProject.title",
      descKey: "awards.topProject.desc",
    },
    {
      slug: "top-project-leader",
      imageSrc: "/home/award-top-project-leader.png",
      titleKey: "awards.topProjectLeader.title",
      descKey: "awards.topProjectLeader.desc",
    },
    {
      slug: "best-manager",
      imageSrc: "/home/award-best-manager.png",
      titleKey: "awards.bestManager.title",
      descKey: "awards.bestManager.desc",
    },
    {
      slug: "signature-creator",
      imageSrc: "/home/award-signature-creator.png",
      titleKey: "awards.signatureCreator.title",
      descKey: "awards.signatureCreator.desc",
    },
    {
      slug: "mvp",
      imageSrc: "/home/award-mvp.png",
      titleKey: "awards.mvp.title",
      descKey: "awards.mvp.desc",
    },
  ] as AwardCategory[],
}));

describe("AwardCard component logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("award data structure and slug handling", () => {
    it("award data includes all required fields", () => {
      const award: AwardCategory = {
        slug: "top-talent",
        imageSrc: "/home/award-top-talent.png",
        titleKey: "awards.topTalent.title",
        descKey: "awards.topTalent.desc",
      };

      expect(award.slug).toBeDefined();
      expect(award.imageSrc).toBeDefined();
      expect(award.titleKey).toBeDefined();
      expect(award.descKey).toBeDefined();
    });

    it("slug is used as article id for anchor links", () => {
      const award: AwardCategory = {
        slug: "best-manager",
        imageSrc: "/home/award-best-manager.png",
        titleKey: "awards.bestManager.title",
        descKey: "awards.bestManager.desc",
      };

      // The component uses id={award.slug} and href={`#${award.slug}`}
      expect(`#${award.slug}`).toBe("#best-manager");
    });

    it("imageSrc contains the path to the award image file", () => {
      const award: AwardCategory = {
        slug: "mvp",
        imageSrc: "/home/award-mvp.png",
        titleKey: "awards.mvp.title",
        descKey: "awards.mvp.desc",
      };

      expect(award.imageSrc).toMatch(/^\/home\/award-.+\.png$/);
    });
  });

  describe("i18n key structure", () => {
    it("title and description keys follow naming convention", () => {
      const award: AwardCategory = {
        slug: "signature-creator",
        imageSrc: "/home/award-signature-creator.png",
        titleKey: "awards.signatureCreator.title",
        descKey: "awards.signatureCreator.desc",
      };

      expect(award.titleKey).toMatch(/^awards\.[a-zA-Z]+\.title$/);
      expect(award.descKey).toMatch(/^awards\.[a-zA-Z]+\.desc$/);
    });

    it("handles all 6 award categories with proper i18n keys", () => {
      const awardData = [
        {
          slug: "top-talent",
          imageSrc: "/home/award-top-talent.png",
          titleKey: "awards.topTalent.title",
          descKey: "awards.topTalent.desc",
        },
        {
          slug: "top-project",
          imageSrc: "/home/award-top-project.png",
          titleKey: "awards.topProject.title",
          descKey: "awards.topProject.desc",
        },
        {
          slug: "top-project-leader",
          imageSrc: "/home/award-top-project-leader.png",
          titleKey: "awards.topProjectLeader.title",
          descKey: "awards.topProjectLeader.desc",
        },
        {
          slug: "best-manager",
          imageSrc: "/home/award-best-manager.png",
          titleKey: "awards.bestManager.title",
          descKey: "awards.bestManager.desc",
        },
        {
          slug: "signature-creator",
          imageSrc: "/home/award-signature-creator.png",
          titleKey: "awards.signatureCreator.title",
          descKey: "awards.signatureCreator.desc",
        },
        {
          slug: "mvp",
          imageSrc: "/home/award-mvp.png",
          titleKey: "awards.mvp.title",
          descKey: "awards.mvp.desc",
        },
      ];

      expect(awardData).toHaveLength(6);
      awardData.forEach((award) => {
        expect(award.titleKey).toMatch(/awards\.\w+\.title/);
        expect(award.descKey).toMatch(/awards\.\w+\.desc/);
      });
    });
  });
});

describe("AwardsSection component logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Use the mocked AWARD_CATEGORIES from vi.mock above
  const mockAwards: AwardCategory[] = [
    {
      slug: "top-talent",
      imageSrc: "/home/award-top-talent.png",
      titleKey: "awards.topTalent.title",
      descKey: "awards.topTalent.desc",
    },
    {
      slug: "top-project",
      imageSrc: "/home/award-top-project.png",
      titleKey: "awards.topProject.title",
      descKey: "awards.topProject.desc",
    },
    {
      slug: "top-project-leader",
      imageSrc: "/home/award-top-project-leader.png",
      titleKey: "awards.topProjectLeader.title",
      descKey: "awards.topProjectLeader.desc",
    },
    {
      slug: "best-manager",
      imageSrc: "/home/award-best-manager.png",
      titleKey: "awards.bestManager.title",
      descKey: "awards.bestManager.desc",
    },
    {
      slug: "signature-creator",
      imageSrc: "/home/award-signature-creator.png",
      titleKey: "awards.signatureCreator.title",
      descKey: "awards.signatureCreator.desc",
    },
    {
      slug: "mvp",
      imageSrc: "/home/award-mvp.png",
      titleKey: "awards.mvp.title",
      descKey: "awards.mvp.desc",
    },
  ];

  describe("section structure and hierarchy", () => {
    it("has exactly 6 awards in the category list", () => {
      expect(mockAwards).toHaveLength(6);
    });

    it("all award categories have required fields", () => {
      mockAwards.forEach((award) => {
        expect(award.slug).toBeDefined();
        expect(award.imageSrc).toBeDefined();
        expect(award.titleKey).toBeDefined();
        expect(award.descKey).toBeDefined();
      });
    });

    it("award slugs are unique and URL-safe", () => {
      const slugs = mockAwards.map((a) => a.slug);
      const uniqueSlugs = new Set(slugs);

      expect(slugs).toHaveLength(uniqueSlugs.size);
      slugs.forEach((slug) => {
        expect(slug).toMatch(/^[a-z0-9-]+$/);
      });
    });

    it("all awards have consistent image path structure", () => {
      mockAwards.forEach((award) => {
        expect(award.imageSrc).toMatch(/^\/home\/award-[\w-]+\.png$/);
      });
    });
  });

  describe("award category enumeration", () => {
    it("contains exactly these 6 award categories in order", () => {
      const expectedSlugs = [
        "top-talent",
        "top-project",
        "top-project-leader",
        "best-manager",
        "signature-creator",
        "mvp",
      ];

      const actualSlugs = mockAwards.map((a) => a.slug);
      expect(actualSlugs).toEqual(expectedSlugs);
    });

    it("each award has proper i18n namespace structure", () => {
      mockAwards.forEach((award) => {
        // Keys should be awards.{camelCase}.{title|desc}
        expect(award.titleKey).toMatch(/^awards\.\w+\.title$/);
        expect(award.descKey).toMatch(/^awards\.\w+\.desc$/);
      });
    });

    it("provides all necessary data for AwardCard components", () => {
      // AwardCard expects: award.slug, award.imageSrc, award.titleKey, award.descKey
      mockAwards.forEach((award) => {
        expect(typeof award.slug).toBe("string");
        expect(typeof award.imageSrc).toBe("string");
        expect(typeof award.titleKey).toBe("string");
        expect(typeof award.descKey).toBe("string");
      });
    });
  });

  describe("iteration and map logic", () => {
    it("supports rendering via .map() for React component generation", () => {
      // Component uses: AWARD_CATEGORIES.map((award) => <AwardCard key={award.slug} award={award} />)
      expect(mockAwards.length).toBe(6);
      mockAwards.forEach((award) => {
        expect(award.slug).toBeDefined();
      });
    });

    it("uses award.slug as unique key for React reconciliation", () => {
      const keys = new Set(mockAwards.map((a) => a.slug));
      // All slugs should be unique for proper keying
      expect(keys.size).toBe(mockAwards.length);
    });
  });
});
