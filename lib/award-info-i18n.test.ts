/**
 * Unit tests for i18n validation of Award Information feature
 *
 * Validates that:
 * - AwardInfo namespace exists in both vi and en locales
 * - All award detail keys resolve in both locales
 * - No missing-key drift between locales
 * - All i18n keys from AWARD_DETAILS are resolvable
 */

import { describe, it, expect } from "vitest";
import viMessages from "@/messages/vi.json";
import enMessages from "@/messages/en.json";
import { AWARD_DETAILS } from "@/lib/award-details";

// Type for flattened message keys
interface FlattenedMessages {
  [key: string]: string;
}

/**
 * Flatten nested message object into dot-notation keys
 * e.g. { AwardInfo: { nav: { "top-talent": "..." } } }
 * becomes { "AwardInfo.nav.top-talent": "..." }
 */
function flattenMessages(messages: any, prefix = ""): FlattenedMessages {
  const result: FlattenedMessages = {};

  for (const [key, value] of Object.entries(messages)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === "string") {
      result[newKey] = value;
    } else if (value !== null && typeof value === "object") {
      Object.assign(result, flattenMessages(value, newKey));
    }
  }

  return result;
}

describe("Award Information i18n validation", () => {
  const viFlat = flattenMessages(viMessages);
  const enFlat = flattenMessages(enMessages);

  describe("AwardInfo namespace existence", () => {
    it("should have AwardInfo namespace in Vietnamese messages", () => {
      expect(viMessages).toHaveProperty("AwardInfo");
    });

    it("should have AwardInfo namespace in English messages", () => {
      expect(enMessages).toHaveProperty("AwardInfo");
    });

    it("should have hero section in both locales", () => {
      expect(viMessages.AwardInfo).toHaveProperty("hero");
      expect(enMessages.AwardInfo).toHaveProperty("hero");
    });

    it("should have nav section in both locales", () => {
      expect(viMessages.AwardInfo).toHaveProperty("nav");
      expect(enMessages.AwardInfo).toHaveProperty("nav");
    });

    it("should have meta section in both locales", () => {
      expect(viMessages.AwardInfo).toHaveProperty("meta");
      expect(enMessages.AwardInfo).toHaveProperty("meta");
    });

    it("should have items section in both locales", () => {
      expect(viMessages.AwardInfo).toHaveProperty("items");
      expect(enMessages.AwardInfo).toHaveProperty("items");
    });
  });

  describe("hero keys validation", () => {
    it("should have caption key in hero", () => {
      expect(viMessages.AwardInfo.hero).toHaveProperty("caption");
      expect(enMessages.AwardInfo.hero).toHaveProperty("caption");
    });

    it("should have title key in hero", () => {
      expect(viMessages.AwardInfo.hero).toHaveProperty("title");
      expect(enMessages.AwardInfo.hero).toHaveProperty("title");
    });

    it("should have non-empty caption strings", () => {
      expect(viMessages.AwardInfo.hero.caption).toBeTruthy();
      expect(enMessages.AwardInfo.hero.caption).toBeTruthy();
    });

    it("should have non-empty title strings", () => {
      expect(viMessages.AwardInfo.hero.title).toBeTruthy();
      expect(enMessages.AwardInfo.hero.title).toBeTruthy();
    });
  });

  describe("nav keys validation", () => {
    it("should have all award slugs as nav keys", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        expect(viMessages.AwardInfo.nav).toHaveProperty(key);
        expect(enMessages.AwardInfo.nav).toHaveProperty(key);
      });
    });

    it("should have non-empty nav labels for all awards", () => {
      AWARD_DETAILS.forEach((award) => {
        const viLabel = viMessages.AwardInfo.nav[award.slug as keyof typeof viMessages.AwardInfo.nav];
        const enLabel = enMessages.AwardInfo.nav[award.slug as keyof typeof enMessages.AwardInfo.nav];

        expect(viLabel).toBeTruthy();
        expect(enLabel).toBeTruthy();
      });
    });

    it("should have identical nav key sets between vi and en (no drift)", () => {
      const viKeys = Object.keys(viMessages.AwardInfo.nav).sort();
      const enKeys = Object.keys(enMessages.AwardInfo.nav).sort();

      expect(viKeys).toEqual(enKeys);
    });
  });

  describe("meta keys validation", () => {
    it("should have quantityLabel in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("quantityLabel");
      expect(enMessages.AwardInfo.meta).toHaveProperty("quantityLabel");
    });

    it("should have valueLabel in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("valueLabel");
      expect(enMessages.AwardInfo.meta).toHaveProperty("valueLabel");
    });

    it("should have perAward caption in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("perAward");
      expect(enMessages.AwardInfo.meta).toHaveProperty("perAward");
    });

    it("should have forIndividual caption in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("forIndividual");
      expect(enMessages.AwardInfo.meta).toHaveProperty("forIndividual");
    });

    it("should have forTeam caption in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("forTeam");
      expect(enMessages.AwardInfo.meta).toHaveProperty("forTeam");
    });

    it("should have or conjunction in meta", () => {
      expect(viMessages.AwardInfo.meta).toHaveProperty("or");
      expect(enMessages.AwardInfo.meta).toHaveProperty("or");
    });

    it("should have non-empty meta strings", () => {
      expect(viMessages.AwardInfo.meta.quantityLabel).toBeTruthy();
      expect(viMessages.AwardInfo.meta.valueLabel).toBeTruthy();
      expect(viMessages.AwardInfo.meta.perAward).toBeTruthy();
      expect(viMessages.AwardInfo.meta.forIndividual).toBeTruthy();
      expect(viMessages.AwardInfo.meta.forTeam).toBeTruthy();

      expect(enMessages.AwardInfo.meta.quantityLabel).toBeTruthy();
      expect(enMessages.AwardInfo.meta.valueLabel).toBeTruthy();
      expect(enMessages.AwardInfo.meta.perAward).toBeTruthy();
      expect(enMessages.AwardInfo.meta.forIndividual).toBeTruthy();
      expect(enMessages.AwardInfo.meta.forTeam).toBeTruthy();
    });

    it("should have identical meta key sets between vi and en", () => {
      const viKeys = Object.keys(viMessages.AwardInfo.meta).sort();
      const enKeys = Object.keys(enMessages.AwardInfo.meta).sort();

      expect(viKeys).toEqual(enKeys);
    });
  });

  describe("items keys validation", () => {
    it("should have items for all awards", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        expect(viMessages.AwardInfo.items).toHaveProperty(key);
        expect(enMessages.AwardInfo.items).toHaveProperty(key);
      });
    });

    it("should have identical items key sets between vi and en", () => {
      const viKeys = Object.keys(viMessages.AwardInfo.items).sort();
      const enKeys = Object.keys(enMessages.AwardInfo.items).sort();

      expect(viKeys).toEqual(enKeys);
    });

    it("should have title for each award item", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        const viItem = viMessages.AwardInfo.items[key as keyof typeof viMessages.AwardInfo.items];
        const enItem = enMessages.AwardInfo.items[key as keyof typeof enMessages.AwardInfo.items];

        expect(viItem).toHaveProperty("title");
        expect(enItem).toHaveProperty("title");
      });
    });

    it("should have unit for each award item", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        const viItem = viMessages.AwardInfo.items[key as keyof typeof viMessages.AwardInfo.items];
        const enItem = enMessages.AwardInfo.items[key as keyof typeof enMessages.AwardInfo.items];

        expect(viItem).toHaveProperty("unit");
        expect(enItem).toHaveProperty("unit");
      });
    });

    it("should have desc for each award item", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        const viItem = viMessages.AwardInfo.items[key as keyof typeof viMessages.AwardInfo.items];
        const enItem = enMessages.AwardInfo.items[key as keyof typeof enMessages.AwardInfo.items];

        expect(viItem).toHaveProperty("desc");
        expect(enItem).toHaveProperty("desc");
      });
    });

    it("should have non-empty strings for all item fields", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        const viItem = viMessages.AwardInfo.items[key as keyof typeof viMessages.AwardInfo.items];
        const enItem = enMessages.AwardInfo.items[key as keyof typeof enMessages.AwardInfo.items];

        expect(viItem.title).toBeTruthy();
        expect(viItem.unit).toBeTruthy();
        expect(viItem.desc).toBeTruthy();

        expect(enItem.title).toBeTruthy();
        expect(enItem.unit).toBeTruthy();
        expect(enItem.desc).toBeTruthy();
      });
    });

    it("should have identical structure for each award between vi and en", () => {
      AWARD_DETAILS.forEach((award) => {
        const key = award.slug;
        const viItem = viMessages.AwardInfo.items[key as keyof typeof viMessages.AwardInfo.items];
        const enItem = enMessages.AwardInfo.items[key as keyof typeof enMessages.AwardInfo.items];

        const viKeys = Object.keys(viItem).sort();
        const enKeys = Object.keys(enItem).sort();

        expect(viKeys).toEqual(enKeys);
      });
    });
  });

  describe("AWARD_DETAILS key resolution", () => {
    it("should resolve all navKey values to non-empty strings in vi", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.navKey}`;
        expect(viFlat[fullKey]).toBeDefined();
        expect(viFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all navKey values to non-empty strings in en", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.navKey}`;
        expect(enFlat[fullKey]).toBeDefined();
        expect(enFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all titleKey values to non-empty strings in vi", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.titleKey}`;
        expect(viFlat[fullKey]).toBeDefined();
        expect(viFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all titleKey values to non-empty strings in en", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.titleKey}`;
        expect(enFlat[fullKey]).toBeDefined();
        expect(enFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all descKey values to non-empty strings in vi", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.descKey}`;
        expect(viFlat[fullKey]).toBeDefined();
        expect(viFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all descKey values to non-empty strings in en", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.descKey}`;
        expect(enFlat[fullKey]).toBeDefined();
        expect(enFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all unitKey values to non-empty strings in vi", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.unitKey}`;
        expect(viFlat[fullKey]).toBeDefined();
        expect(viFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all unitKey values to non-empty strings in en", () => {
      AWARD_DETAILS.forEach((award) => {
        const fullKey = `AwardInfo.${award.unitKey}`;
        expect(enFlat[fullKey]).toBeDefined();
        expect(enFlat[fullKey]).toBeTruthy();
      });
    });

    it("should resolve all prize captionKey values to non-empty strings in vi", () => {
      AWARD_DETAILS.forEach((award) => {
        award.prizes.forEach((prize) => {
          const fullKey = `AwardInfo.${prize.captionKey}`;
          expect(viFlat[fullKey]).toBeDefined();
          expect(viFlat[fullKey]).toBeTruthy();
        });
      });
    });

    it("should resolve all prize captionKey values to non-empty strings in en", () => {
      AWARD_DETAILS.forEach((award) => {
        award.prizes.forEach((prize) => {
          const fullKey = `AwardInfo.${prize.captionKey}`;
          expect(enFlat[fullKey]).toBeDefined();
          expect(enFlat[fullKey]).toBeTruthy();
        });
      });
    });
  });

  describe("consistency between locales", () => {
    it("should have identical AwardInfo key structure in both locales", () => {
      const viKeys = new Set(Object.keys(viFlat).filter((k) => k.startsWith("AwardInfo")));
      const enKeys = new Set(Object.keys(enFlat).filter((k) => k.startsWith("AwardInfo")));

      // Check that no keys exist only in one locale
      const viOnlyKeys = Array.from(viKeys).filter((k) => !enKeys.has(k));
      const enOnlyKeys = Array.from(enKeys).filter((k) => !viKeys.has(k));

      expect(viOnlyKeys).toHaveLength(0);
      expect(enOnlyKeys).toHaveLength(0);
    });

    it("all AWARD_DETAILS keys should be resolvable in both locales with same set", () => {
      const allDetailKeys = new Set<string>();

      AWARD_DETAILS.forEach((award) => {
        allDetailKeys.add(`AwardInfo.${award.navKey}`);
        allDetailKeys.add(`AwardInfo.${award.titleKey}`);
        allDetailKeys.add(`AwardInfo.${award.descKey}`);
        allDetailKeys.add(`AwardInfo.${award.unitKey}`);

        award.prizes.forEach((prize) => {
          allDetailKeys.add(`AwardInfo.${prize.captionKey}`);
        });
      });

      // Add hero keys
      allDetailKeys.add("AwardInfo.hero.caption");
      allDetailKeys.add("AwardInfo.hero.title");

      // Add meta keys
      allDetailKeys.add("AwardInfo.meta.perAward");
      allDetailKeys.add("AwardInfo.meta.forIndividual");
      allDetailKeys.add("AwardInfo.meta.forTeam");

      // Verify all keys resolve in both locales
      allDetailKeys.forEach((key) => {
        expect(viFlat[key]).toBeDefined();
        expect(enFlat[key]).toBeDefined();
      });
    });
  });

  describe("no missing keys drift", () => {
    it("should have identical total count of AwardInfo keys in both locales", () => {
      const viAwardInfoKeys = Object.keys(viFlat).filter((k) =>
        k.startsWith("AwardInfo")
      );
      const enAwardInfoKeys = Object.keys(enFlat).filter((k) =>
        k.startsWith("AwardInfo")
      );

      expect(viAwardInfoKeys).toHaveLength(enAwardInfoKeys.length);
    });

    it("should not have any undefined values in AwardInfo keys", () => {
      Object.entries(viFlat)
        .filter(([key]) => key.startsWith("AwardInfo"))
        .forEach(([key, value]) => {
          expect(value).toBeDefined();
          expect(value).not.toBeNull();
        });

      Object.entries(enFlat)
        .filter(([key]) => key.startsWith("AwardInfo"))
        .forEach(([key, value]) => {
          expect(value).toBeDefined();
          expect(value).not.toBeNull();
        });
    });
  });
});
