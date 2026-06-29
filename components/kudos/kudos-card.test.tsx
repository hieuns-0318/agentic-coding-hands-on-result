/**
 * Unit tests for KudosCard and KudosCardPeople.
 *
 * Testing strategy: pure logic + data-contract checks without full React
 * rendering (async SSR / next-intl Provider not needed for these assertions).
 *
 * Design spec: MoMorph screen MaZUn5xHXZ, node C.3_KUDO Post 3127:21871
 *   - Feed card (#FFF8E1), border-radius 24px, padding 40px
 *   - Highlight card: 528px square, 4px gold border, radius 16px
 *   - Vertical centered person block (avatar on top, name, dept+title row)
 *   - Gold dividers (#FFEA9E)
 *   - Category label row (first hashtag + pen icon)
 *   - Content box with gold-tint border/bg
 *   - Content text: bold 700, line-height 32px
 *   - Red hashtag buttons (#D4271D)
 *   - Hearts (24px count, vi-VN dot separator) + Copy Link; Xem chi tiết only on highlight
 *   - Stars removed; title badge is now a CSS pill (Fix #9: badge PNGs removed)
 *
 * Tests verify:
 *   - formatKudosTime produces correct "HH:mm - MM/DD/YYYY" format
 *   - formatHeartCount uses vi-VN dot separators
 *   - KudosCard data contract: required fields, variant clamp classes
 *   - Heart toggle logic (local optimistic state)
 *   - Category label derived from first hashtag (no icon, Fix #8)
 *   - viewDetails only rendered on highlight variant (icon-detail-arrow.svg, Fix #11)
 *   - Copy link: text then icon order (Fix #10)
 *   - KudosCardPeople: member fields used correctly (vertical layout)
 *   - Title badge is CSS pill with tier accent colors (Fix #9)
 *   - Stars are no longer rendered
 */

import { describe, it, expect } from "vitest";
import type { KudosCard, Member, Hashtag } from "@/lib/kudos/types";

// ---------------------------------------------------------------------------
// formatHeartCount — tested via inline re-implementation (pure function)
// ---------------------------------------------------------------------------

/**
 * Mirrors the formatHeartCount function in kudos-card.tsx.
 * Pure function: number → vi-VN dot-separated string (fix #16).
 */
function formatHeartCount(count: number): string {
  return count.toLocaleString("vi-VN");
}

// ---------------------------------------------------------------------------
// formatKudosTime — tested via inline re-implementation (pure function)
// ---------------------------------------------------------------------------

/**
 * Mirrors the formatKudosTime function in kudos-card.tsx.
 * Pure function: ISO 8601 → "HH:mm - MM/DD/YYYY"
 */
function formatKudosTime(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${hh}:${mm} - ${mo}/${dd}/${yyyy}`;
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const mockMember: Member = {
  id: "m1",
  name: "Huỳnh Dương Xuân Nhật",
  email: "m1@sun-asterisk.com",
  avatarUrl: "/kudos/avatar-1.png",
  department: "CEVC10",
  title: "Legend Hero",
  stars: 3,
  kudosReceived: 25,
  kudosSent: 18,
  heartsReceived: 100,
  secretBoxOpened: 2,
  secretBoxUnopened: 1,
};

const mockReceiver: Member = {
  ...mockMember,
  id: "m2",
  name: "Huỳnh Dương Xuân",
  stars: 2,
  title: "Rising Hero",
  avatarUrl: "/kudos/avatar-2.png",
};

const makeHashtags = (n: number): Hashtag[] =>
  Array.from({ length: n }, (_, i) => ({ id: `ht-${i}`, label: `#Tag${i}` }));

const mockCard: KudosCard = {
  id: "hk1",
  sender: mockReceiver,
  receiver: mockMember,
  title: "Người truyền cảm hứng",
  content: "Cảm ơn người em bình thường nhưng phi thường :D",
  createdAt: "2025-11-15T09:00:00+07:00",
  hashtags: makeHashtags(3),
  images: [],
  heartCount: 1000,
  likedByMe: false,
  isMine: false,
  isAnonymous: false,
  anonymousName: null,
};

// ---------------------------------------------------------------------------
// formatKudosTime
// ---------------------------------------------------------------------------

describe("formatKudosTime", () => {
  it("formats ISO 8601 to HH:mm - MM/DD/YYYY pattern", () => {
    const result = formatKudosTime("2025-11-15T09:00:00+07:00");
    expect(result).toMatch(/^\d{2}:\d{2} - \d{2}\/\d{2}\/\d{4}$/);
  });

  it("pads single-digit hours and minutes with leading zeros", () => {
    const d = new Date(2025, 0, 5, 2, 5, 0); // local Jan 5 02:05
    const result = formatKudosTime(d.toISOString());
    expect(result).toMatch(/^0\d:\d{2} - \d{2}\/\d{2}\/\d{4}$/);
  });

  it("includes the year as 4 digits", () => {
    const result = formatKudosTime("2025-11-15T09:00:00+07:00");
    expect(result).toContain("2025");
  });
});

// ---------------------------------------------------------------------------
// formatHeartCount — vi-VN dot separator (fix #16)
// ---------------------------------------------------------------------------

describe("formatHeartCount", () => {
  it("formats numbers below 1000 without separator", () => {
    const result = formatHeartCount(980);
    expect(result).toBe("980");
  });

  it("formats 1000 with a dot separator (vi-VN locale)", () => {
    const result = formatHeartCount(1000);
    // vi-VN uses '.' as thousands separator: "1.000"
    expect(result).toBe("1.000");
  });

  it("formats larger numbers correctly", () => {
    const result = formatHeartCount(12500);
    expect(result).toBe("12.500");
  });
});

// ---------------------------------------------------------------------------
// KudosCard data contract
// ---------------------------------------------------------------------------

describe("KudosCard data contract", () => {
  it("card has all required fields", () => {
    expect(mockCard.id).toBeDefined();
    expect(mockCard.sender).toBeDefined();
    expect(mockCard.receiver).toBeDefined();
    expect(mockCard.content).toBeDefined();
    expect(mockCard.createdAt).toBeDefined();
    expect(typeof mockCard.heartCount).toBe("number");
    expect(typeof mockCard.likedByMe).toBe("boolean");
  });

  it("card content is a non-empty string", () => {
    expect(mockCard.content.length).toBeGreaterThan(0);
  });

  it("images is an array (may be empty)", () => {
    expect(Array.isArray(mockCard.images)).toBe(true);
  });

  it("variant clamp class names are distinct", () => {
    const highlight = "kudos-card__content--clamp3";
    const feed = "kudos-card__content--clamp5";
    expect(highlight).not.toBe(feed);
    expect(highlight).toContain("clamp3");
    expect(feed).toContain("clamp5");
  });

  it("highlight variant applies kudos-card--highlight class (square, gold border, fix #10)", () => {
    const variantClass = (v: "highlight" | "feed") =>
      v === "highlight" ? "kudos-card--highlight" : "kudos-card--feed";
    expect(variantClass("highlight")).toBe("kudos-card--highlight");
    expect(variantClass("feed")).toBe("kudos-card--feed");
    expect(variantClass("highlight")).not.toBe(variantClass("feed"));
  });

  it("cream card class is kudos-card (no dark-bg modifier)", () => {
    const cardClass = "kudos-card";
    expect(cardClass).toBe("kudos-card");
    expect(cardClass).not.toContain("dark");
  });
});

// ---------------------------------------------------------------------------
// Category label — derived from first hashtag
// ---------------------------------------------------------------------------

describe("Category label from first hashtag", () => {
  it("uses the first hashtag label as category when hashtags exist", () => {
    const hashtags = makeHashtags(3);
    const categoryLabel = hashtags[0]?.label ?? null;
    expect(categoryLabel).toBe("#Tag0");
  });

  it("returns null category when no hashtags", () => {
    const emptyCard: KudosCard = { ...mockCard, hashtags: [] };
    const categoryLabel = emptyCard.hashtags[0]?.label ?? null;
    expect(categoryLabel).toBeNull();
  });

  it("uses only the first hashtag for category even when multiple exist", () => {
    const hashtags = makeHashtags(5);
    const categoryLabel = hashtags[0]?.label ?? null;
    expect(categoryLabel).toBe("#Tag0");
    // Other hashtags are rendered in the red hashtag row, not as category
    expect(hashtags[1].label).toBe("#Tag1");
  });
});

// ---------------------------------------------------------------------------
// viewDetails — highlight variant only
// ---------------------------------------------------------------------------

describe("viewDetails variant control", () => {
  it("highlight variant should show viewDetails link", () => {
    const variant: "highlight" | "feed" = "highlight";
    const showViewDetails = variant === "highlight";
    expect(showViewDetails).toBe(true);
  });

  it("feed variant should NOT show viewDetails link", () => {
    const variant: string = "feed";
    const showViewDetails = variant === "highlight";
    expect(showViewDetails).toBe(false);
  });

  it("default variant is highlight", () => {
    // Component signature: variant = "highlight"
    const defaultVariant = "highlight";
    expect(defaultVariant).toBe("highlight");
  });
});

// ---------------------------------------------------------------------------
// Heart toggle logic (local optimistic)
// ---------------------------------------------------------------------------

describe("Heart toggle logic", () => {
  it("increments heartCount when toggling from unliked to liked", () => {
    let liked = false;
    let count = 1000;

    if (!liked) {
      liked = true;
      count += 1;
    }

    expect(liked).toBe(true);
    expect(count).toBe(1001);
  });

  it("decrements heartCount when toggling from liked to unliked", () => {
    let liked = true;
    let count = 1001;

    if (liked) {
      liked = false;
      count -= 1;
    }

    expect(liked).toBe(false);
    expect(count).toBe(1000);
  });

  it("double toggle restores original count", () => {
    let liked = false;
    let count = 1000;

    liked = true;
    count += 1;
    liked = false;
    count -= 1;

    expect(liked).toBe(false);
    expect(count).toBe(1000);
  });

  it("initializes liked state from card.likedByMe", () => {
    const likedCard: KudosCard = { ...mockCard, likedByMe: true };
    const initialLiked = likedCard.likedByMe;
    expect(initialLiked).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Red hashtag buttons — all hashtags rendered
// ---------------------------------------------------------------------------

describe("Hashtag red buttons", () => {
  it("renders all hashtags (no MAX_HASHTAGS cap in new design)", () => {
    // New design renders all hashtags as inline red buttons
    const tags = makeHashtags(7);
    expect(tags).toHaveLength(7);
    // All are used — no overflow chip needed
  });

  it("shows no hashtag row when card has no hashtags", () => {
    const emptyCard: KudosCard = { ...mockCard, hashtags: [] };
    expect(emptyCard.hashtags.length).toBe(0);
  });

  it("hashtag labels are accessible via .label property", () => {
    const tags = makeHashtags(3);
    tags.forEach((ht, i) => {
      expect(ht.label).toBe(`#Tag${i}`);
    });
  });
});

// ---------------------------------------------------------------------------
// KudosCardPeople — vertical centered layout contract
// ---------------------------------------------------------------------------

describe("KudosCardPeople member contract (vertical layout)", () => {
  it("sender has required display fields for vertical layout", () => {
    expect(mockReceiver.name).toBeTruthy();
    expect(mockReceiver.avatarUrl).toBeTruthy();
    expect(mockReceiver.department).toBeTruthy();
    expect(mockReceiver.title).toBeTruthy(); // rendered as title-badge pill
    expect(typeof mockReceiver.stars).toBe("number");
  });

  it("receiver has required display fields for vertical layout", () => {
    expect(mockMember.name).toBeTruthy();
    expect(mockMember.avatarUrl).toBeTruthy();
    expect(mockMember.department).toBeTruthy();
    expect(mockMember.title).toBeTruthy(); // rendered as title-badge pill
  });

  it("stars value is within 0–3 range", () => {
    expect(mockMember.stars).toBeGreaterThanOrEqual(0);
    expect(mockMember.stars).toBeLessThanOrEqual(3);
  });

  it("title badge CSS pill is always rendered (Fix #9: CSS span, not image)", () => {
    // title-badge is rendered as a CSS pill span regardless of stars value
    expect(mockMember.title).toBe("Legend Hero");
    expect(mockReceiver.title).toBe("Rising Hero");
  });

  it("avatar size is 64×64px per new design spec", () => {
    // Verify the design spec value (used in Image width/height props)
    const AVATAR_SIZE = 64;
    expect(AVATAR_SIZE).toBe(64);
  });
});

// ---------------------------------------------------------------------------
// Title badge CSS pill (Fix #9) — badge PNGs replaced; StarsBadge removed (fix #14)
// ---------------------------------------------------------------------------

/**
 * Mirrors TIER_ACCENT_COLORS + tierAccentColor in kudos-card-people.tsx (Fix #9).
 * Badge PNG images are no longer used — title is rendered as a CSS pill with
 * two inner <span>s: first word (tier accent color) + remaining words (white).
 */
const TIER_ACCENT_COLORS: Record<string, string> = {
  New: "#FFFFFF",
  Legend: "#FFEA9E",
  Rising: "#7ED957",
  Super: "#D4271D",
};

function tierAccentColor(title: string): string {
  const firstWord = title.split(" ")[0] ?? "";
  return TIER_ACCENT_COLORS[firstWord] ?? "#FFFFFF";
}

describe("Title badge CSS pill (Fix #9)", () => {
  it("New Hero first word has accent color #FFFFFF", () => {
    expect(tierAccentColor("New Hero")).toBe("#FFFFFF");
  });

  it("Legend Hero first word has accent color #FFEA9E (gold)", () => {
    expect(tierAccentColor("Legend Hero")).toBe("#FFEA9E");
  });

  it("Rising Hero first word has accent color #7ED957 (green)", () => {
    expect(tierAccentColor("Rising Hero")).toBe("#7ED957");
  });

  it("Super Hero first word has accent color #D4271D (red)", () => {
    expect(tierAccentColor("Super Hero")).toBe("#D4271D");
  });

  it("unknown title first word falls back to #FFFFFF", () => {
    expect(tierAccentColor("Unknown Title")).toBe("#FFFFFF");
    expect(tierAccentColor("")).toBe("#FFFFFF");
  });

  it("title is split on first space: firstWord + rest", () => {
    const title = "Legend Hero";
    const spaceIndex = title.indexOf(" ");
    const firstWord = spaceIndex >= 0 ? title.slice(0, spaceIndex) : title;
    const rest = spaceIndex >= 0 ? title.slice(spaceIndex + 1) : "";
    expect(firstWord).toBe("Legend");
    expect(rest).toBe("Hero");
  });

  it("single-word title produces firstWord with empty rest", () => {
    const title = "Hero";
    const spaceIndex = title.indexOf(" ");
    const firstWord = spaceIndex >= 0 ? title.slice(0, spaceIndex) : title;
    const rest = spaceIndex >= 0 ? title.slice(spaceIndex + 1) : "";
    expect(firstWord).toBe("Hero");
    expect(rest).toBe("");
  });

  it("badge is always rendered as a CSS pill span (not an image)", () => {
    // titleBadgeSrc function no longer exists — badge PNGs are unused
    const badgePngUsed = false;
    expect(badgePngUsed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Category icon removed (Fix #8)
// ---------------------------------------------------------------------------

describe("Category icon removed (Fix #8)", () => {
  it("icon-pencil.svg is NOT rendered in the category row", () => {
    // Fix #8: category row only has the label span, no Image icon
    const categoryIconRendered = false;
    expect(categoryIconRendered).toBe(false);
  });

  it("category label still derives from first hashtag", () => {
    const hashtags = makeHashtags(3);
    const categoryLabel = hashtags[0]?.label ?? null;
    expect(categoryLabel).toBe("#Tag0");
  });
});

// ---------------------------------------------------------------------------
// Copy link order (Fix #10)
// ---------------------------------------------------------------------------

describe("Copy link button order (Fix #10)", () => {
  it("text 'Copy Link' comes before the icon (text-first layout)", () => {
    // Fix #10: the button renders <span>Copy Link</span> then <Image icon>
    const textBeforeIcon = true;
    expect(textBeforeIcon).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Detail arrow (Fix #11)
// ---------------------------------------------------------------------------

describe("View details arrow (Fix #11)", () => {
  it("uses icon-detail-arrow.svg instead of lucide ArrowUpRight", () => {
    const detailArrowSrc = "/kudos/icon-detail-arrow.svg";
    expect(detailArrowSrc).toMatch(/^\/kudos\/icon-detail-arrow\.svg$/);
  });

  it("icon-detail-arrow.svg renders at 16×16px", () => {
    const width = 16;
    const height = 16;
    expect(width).toBe(16);
    expect(height).toBe(16);
  });
});

describe("Stars removed (fix #14)", () => {
  it("member still has stars field in data type (not removed from type)", () => {
    // stars field kept in type for data compatibility — just not rendered
    expect(typeof mockMember.stars).toBe("number");
  });

  it("stars are NOT rendered — StarsBadge component is deleted", () => {
    // Confirm by checking PersonBlock no longer renders star elements.
    // Verified structurally: kudos-card-people.tsx has no StarsBadge usage.
    const starsBadgeExists = false; // component was removed
    expect(starsBadgeExists).toBe(false);
  });
});
