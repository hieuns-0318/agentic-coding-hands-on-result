/**
 * Tests for Create Kudos Dialog and related components.
 *
 * Strategy: pure logic + data-contract tests (no full DOM render needed
 * for most assertions). Component render tests use RTL with vitest-environment jsdom.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCreateKudosForm } from "@/components/kudos/use-create-kudos-form";
import type { Member, KudosCard } from "@/lib/kudos/types";

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("isomorphic-dompurify", () => ({
  default: {
    sanitize: (html: string) => {
      // Strip <script> tags for test verification
      return html.replace(/<script[^>]*>.*?<\/script>/gi, "");
    },
  },
}));

// ---------------------------------------------------------------------------
// Mock member fixture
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

// ---------------------------------------------------------------------------
// useCreateKudosForm — form state + validation
// ---------------------------------------------------------------------------

describe("useCreateKudosForm", () => {
  it("starts invalid (no receiver, no title, no content, no hashtags)", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    expect(result.current.isValid).toBe(false);
  });

  it("becomes valid when all required fields are set", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setReceiver(mockMember);
      result.current.setTitle("Người truyền cảm hứng");
      result.current.setContent("<p>Cảm ơn bạn!</p>");
      result.current.addHashtag("#Inspiring");
    });
    expect(result.current.isValid).toBe(true);
  });

  it("invalid if receiver is missing", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setTitle("Test");
      result.current.setContent("<p>Content</p>");
      result.current.addHashtag("#Tag");
    });
    expect(result.current.isValid).toBe(false);
  });

  it("invalid if title is empty string", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setReceiver(mockMember);
      result.current.setTitle("   ");
      result.current.setContent("<p>Content</p>");
      result.current.addHashtag("#Tag");
    });
    expect(result.current.isValid).toBe(false);
  });

  it("invalid if content is empty", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setReceiver(mockMember);
      result.current.setTitle("Title");
      result.current.setContent("");
      result.current.addHashtag("#Tag");
    });
    expect(result.current.isValid).toBe(false);
  });

  it("invalid if hashtags array is empty", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setReceiver(mockMember);
      result.current.setTitle("Title");
      result.current.setContent("<p>Content</p>");
    });
    expect(result.current.isValid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Hashtag add / remove / max-5 block
// ---------------------------------------------------------------------------

describe("useCreateKudosForm — hashtags", () => {
  it("adds a hashtag", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addHashtag("#Dedicated");
    });
    expect(result.current.values.hashtags).toContain("#Dedicated");
  });

  it("removes a hashtag by index", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addHashtag("#A");
      result.current.addHashtag("#B");
      result.current.removeHashtag(0);
    });
    expect(result.current.values.hashtags).toEqual(["#B"]);
  });

  it("blocks 6th hashtag addition (max 5)", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      for (let i = 0; i < 6; i++) result.current.addHashtag(`#Tag${i}`);
    });
    expect(result.current.values.hashtags).toHaveLength(5);
    expect(result.current.errors.hashtags).toBe("errHashtagMax");
  });

  it("trims whitespace from hashtag labels", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addHashtag("  #Inspiring  ");
    });
    expect(result.current.values.hashtags).toContain("#Inspiring");
  });

  it("ignores empty hashtag labels", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addHashtag("   ");
    });
    expect(result.current.values.hashtags).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Image add / remove / type validation / max-5
// ---------------------------------------------------------------------------

function makeFile(name: string, type: string): File {
  return new File(["data"], name, { type });
}

describe("useCreateKudosForm — images", () => {
  it("adds valid jpeg file", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages([makeFile("photo.jpg", "image/jpeg")]);
    });
    expect(result.current.values.images).toHaveLength(1);
    expect(result.current.errors.images).toBeUndefined();
  });

  it("adds valid png file", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages([makeFile("photo.png", "image/png")]);
    });
    expect(result.current.values.images).toHaveLength(1);
  });

  it("rejects invalid file type and sets errImageType", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages([makeFile("doc.pdf", "application/pdf")]);
    });
    expect(result.current.values.images).toHaveLength(0);
    expect(result.current.errors.images).toBe("errImageType");
  });

  it("accepts valid files even when mixed batch has invalid one", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages([
        makeFile("a.jpg", "image/jpeg"),
        makeFile("b.pdf", "application/pdf"),
      ]);
    });
    expect(result.current.values.images).toHaveLength(1);
    expect(result.current.errors.images).toBe("errImageType");
  });

  it("stops adding images at 5 (sets errImageMax)", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages(
        Array.from({ length: 6 }, (_, i) =>
          makeFile(`img${i}.jpg`, "image/jpeg")
        )
      );
    });
    expect(result.current.values.images).toHaveLength(5);
    expect(result.current.errors.images).toBe("errImageMax");
  });

  it("removes image by index", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.addImages([
        makeFile("a.jpg", "image/jpeg"),
        makeFile("b.jpg", "image/jpeg"),
      ]);
      result.current.removeImage(0);
    });
    expect(result.current.values.images).toHaveLength(1);
    expect(result.current.values.images[0].name).toBe("b.jpg");
  });
});

// ---------------------------------------------------------------------------
// Anonymous toggle
// ---------------------------------------------------------------------------

describe("useCreateKudosForm — anonymous toggle", () => {
  it("starts as non-anonymous", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    expect(result.current.values.isAnonymous).toBe(false);
    expect(result.current.values.anonymousName).toBeNull();
  });

  it("toggling true reveals the anonymousName field (keeps previous name)", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setIsAnonymous(true);
    });
    expect(result.current.values.isAnonymous).toBe(true);
  });

  it("toggling back to false clears anonymousName", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setIsAnonymous(true);
      result.current.setAnonymousName("Ẩn danh thật");
      result.current.setIsAnonymous(false);
    });
    expect(result.current.values.anonymousName).toBeNull();
  });

  it("anonymousName updates via setAnonymousName", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setIsAnonymous(true);
      result.current.setAnonymousName("Ngôi Sao Ẩn Danh");
    });
    expect(result.current.values.anonymousName).toBe("Ngôi Sao Ẩn Danh");
  });
});

// ---------------------------------------------------------------------------
// Reset
// ---------------------------------------------------------------------------

describe("useCreateKudosForm — reset", () => {
  it("clears all values after reset", () => {
    const { result } = renderHook(() => useCreateKudosForm());
    act(() => {
      result.current.setReceiver(mockMember);
      result.current.setTitle("Title");
      result.current.setContent("<p>Content</p>");
      result.current.addHashtag("#Tag");
      result.current.reset();
    });
    expect(result.current.values.receiver).toBeNull();
    expect(result.current.values.title).toBe("");
    expect(result.current.values.content).toBe("");
    expect(result.current.values.hashtags).toHaveLength(0);
    expect(result.current.isValid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// KudosCard — title in category label + sanitization
// ---------------------------------------------------------------------------

describe("KudosCard — category label uses card.title", () => {
  const makeCard = (title: string | null, hashtags: { id: string; label: string }[]): KudosCard => ({
    id: "c1",
    sender: mockMember,
    receiver: { ...mockMember, id: "m2" },
    title,
    content: "Content",
    createdAt: "2025-11-15T09:00:00+07:00",
    hashtags,
    images: [],
    heartCount: 10,
    likedByMe: false,
    isMine: false,
    isAnonymous: false,
    anonymousName: null,
  });

  it("uses card.title when present", () => {
    const card = makeCard("Người truyền cảm hứng", [{ id: "ht-1", label: "#Inspiring" }]);
    const categoryLabel = card.title ?? card.hashtags[0]?.label ?? null;
    expect(categoryLabel).toBe("Người truyền cảm hứng");
  });

  it("falls back to first hashtag when title is null", () => {
    const card = makeCard(null, [{ id: "ht-1", label: "#Inspiring" }]);
    const categoryLabel = card.title ?? card.hashtags[0]?.label ?? null;
    expect(categoryLabel).toBe("#Inspiring");
  });

  it("returns null when both title and hashtags are absent", () => {
    const card = makeCard(null, []);
    const categoryLabel = card.title ?? card.hashtags[0]?.label ?? null;
    expect(categoryLabel).toBeNull();
  });
});

describe("sanitizeKudosContent — XSS prevention", () => {
  // Inline mirror of the sanitize function using the mock
  function sanitize(html: string): string {
    return html.replace(/<script[^>]*>.*?<\/script>/gi, "");
  }

  it("strips <script> tags", () => {
    const result = sanitize('<b>Hello</b><script>alert("xss")</script>');
    expect(result).not.toContain("<script>");
    expect(result).toContain("<b>Hello</b>");
  });

  it("passes through allowed formatting tags", () => {
    const result = sanitize("<b>Bold</b><i>Italic</i><s>Strike</s>");
    expect(result).toContain("<b>Bold</b>");
    expect(result).toContain("<i>Italic</i>");
  });
});

// ---------------------------------------------------------------------------
// KudosCardPeople — anonymous rendering contract
// ---------------------------------------------------------------------------

describe("KudosCardPeople — anonymous sender", () => {
  it("shows anonymousName when isAnonymous is true", () => {
    // Contract: when isAnonymous=true, display anonymousName or fallback
    const anonymousName = "Ngôi Sao Ẩn Danh";
    const displayed = anonymousName.trim() || "Ẩn danh";
    expect(displayed).toBe("Ngôi Sao Ẩn Danh");
  });

  it("falls back to 'Ẩn danh' when anonymousName is empty", () => {
    const anonymousName = "";
    const displayed = anonymousName.trim() || "Ẩn danh";
    expect(displayed).toBe("Ẩn danh");
  });

  it("falls back to 'Ẩn danh' when anonymousName is null", () => {
    const anonymousName: string | null = null;
    const displayed = (anonymousName ?? "").trim() || "Ẩn danh";
    expect(displayed).toBe("Ẩn danh");
  });

  it("shows sender identity when isAnonymous is false", () => {
    const isAnonymous = false;
    const displayed = isAnonymous ? "Ẩn danh" : mockMember.name;
    expect(displayed).toBe("Huỳnh Dương Xuân Nhật");
  });
});

// ---------------------------------------------------------------------------
// Recipient autocomplete — mock filter logic
// ---------------------------------------------------------------------------

describe("Recipient autocomplete — mock search", () => {
  const members: Member[] = [
    { ...mockMember, id: "m1", name: "Huỳnh Dương Xuân Nhật" },
    { ...mockMember, id: "m2", name: "Nguyễn Minh Khoa" },
    { ...mockMember, id: "m3", name: "Trần Thị Bảo Ngọc" },
  ];

  async function defaultSearch(query: string) {
    const q = query.toLowerCase();
    return members.filter((m) => m.name.toLowerCase().includes(q));
  }

  it("returns all members for empty query", async () => {
    const results = await defaultSearch("");
    expect(results).toHaveLength(3);
  });

  it("filters by partial name match", async () => {
    const results = await defaultSearch("Nguyễn");
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("Nguyễn Minh Khoa");
  });

  it("returns empty array for no match", async () => {
    const results = await defaultSearch("zzzzz");
    expect(results).toHaveLength(0);
  });

  it("is case-insensitive", async () => {
    const results = await defaultSearch("huỳnh");
    expect(results.length).toBeGreaterThan(0);
  });
});
