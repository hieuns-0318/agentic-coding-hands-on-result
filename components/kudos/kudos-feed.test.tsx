/**
 * Unit tests for KudosFeed (P11 — real data layer).
 *
 * Verifies:
 *   - Renders cards from the server-provided initial page
 *   - Empty state renders i18n message when the initial page is empty
 *   - Copy Link button invokes clipboard + fires sonner toast
 *   - Infinite scroll sentinel present while a cursor remains
 *   - Appends the next page (via fetchFeedAction) when the sentinel intersects
 *   - Sentinel disappears once the cursor is exhausted
 *
 * Mocks: next/image, next-intl, sonner, navigator.clipboard, IntersectionObserver,
 *        lib/kudos/actions (fetchFeedAction/toggleHeartAction), use-kudos-realtime.
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { KudosFeed } from "@/components/kudos/kudos-feed";
import { FEED_PAGE } from "@/lib/kudos/mock-data";
import type { FeedPage } from "@/lib/kudos/types";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

const mockToast = vi.fn();
vi.mock("sonner", () => ({
  toast: (...args: unknown[]) => mockToast(...args),
}));

// Realtime is irrelevant here — stub to a no-op (avoids opening a websocket).
vi.mock("@/lib/kudos/use-kudos-realtime", () => ({ useKudosRealtime: () => {} }));

// Server actions — control the next page + keep toggle inert.
const { mockFetchFeed } = vi.hoisted(() => ({ mockFetchFeed: vi.fn() }));
vi.mock("@/lib/kudos/actions", () => ({
  fetchFeedAction: (...args: unknown[]) => mockFetchFeed(...args),
  toggleHeartAction: vi.fn().mockResolvedValue({ ok: true, heartCount: 0, liked: false }),
}));

// IntersectionObserver mock
type IOCallback = (entries: IntersectionObserverEntry[]) => void;
let capturedIOCallback: IOCallback | null = null;
const mockDisconnect = vi.fn();
const mockObserve = vi.fn();
function MockIO(cb: IOCallback) {
  capturedIOCallback = cb;
  return { observe: mockObserve, disconnect: mockDisconnect };
}

// Initial first page (server-provided) + a distinct second page for appends.
const firstPage: FeedPage = { items: FEED_PAGE.items, nextCursor: "cursor-2" };
const secondPageItems = FEED_PAGE.items.map((c) => ({ ...c, id: `${c.id}-p2` }));

beforeEach(() => {
  capturedIOCallback = null;
  mockToast.mockReset();
  mockDisconnect.mockReset();
  mockObserve.mockReset();
  mockFetchFeed.mockReset();
  mockFetchFeed.mockResolvedValue({ items: secondPageItems, nextCursor: null });
  vi.stubGlobal("IntersectionObserver", MockIO);

  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("KudosFeed", () => {
  it("renders cards from the server-provided initial page", () => {
    render(<KudosFeed initialPage={firstPage} />);
    const articles = screen.getAllByRole("article");
    expect(articles.length).toBe(FEED_PAGE.items.length);
  });

  it("renders a sentinel element while a cursor remains", () => {
    const { container } = render(<KudosFeed initialPage={firstPage} />);
    expect(container.querySelector(".kudos-feed__sentinel")).not.toBeNull();
  });

  it("appends the next page when the sentinel intersects", async () => {
    render(<KudosFeed initialPage={firstPage} />);
    const initialCount = screen.getAllByRole("article").length;

    await act(async () => {
      capturedIOCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mockFetchFeed).toHaveBeenCalledWith({
      cursor: "cursor-2",
      hashtagId: null,
      departmentId: null,
    });
    expect(screen.getAllByRole("article").length).toBeGreaterThan(initialCount);
  });

  it("copy link button calls clipboard.writeText with a kudos URL", async () => {
    render(<KudosFeed initialPage={firstPage} />);
    const copyButtons = screen.getAllByRole("button", { name: "copyLink" });
    expect(copyButtons.length).toBeGreaterThan(0);

    await act(async () => {
      fireEvent.click(copyButtons[0]);
      await Promise.resolve();
    });

    expect(navigator.clipboard.writeText).toHaveBeenCalledOnce();
    const calledWith = (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mock
      .calls[0][0] as string;
    expect(calledWith).toMatch(/\/kudos#/);
  });

  it("copy link button fires a sonner toast after clipboard write", async () => {
    render(<KudosFeed initialPage={firstPage} />);
    const copyButtons = screen.getAllByRole("button", { name: "copyLink" });

    await act(async () => {
      fireEvent.click(copyButtons[0]);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mockToast).toHaveBeenCalledOnce();
    expect(mockToast).toHaveBeenCalledWith("copyToast");
  });

  it("does not render sentinel once the cursor is exhausted", async () => {
    const { container } = render(<KudosFeed initialPage={firstPage} />);

    await act(async () => {
      capturedIOCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      await Promise.resolve();
      await Promise.resolve();
    });

    // secondPage has nextCursor=null → hasMore false → sentinel removed
    expect(container.querySelector(".kudos-feed__sentinel")).toBeNull();
  });
});

describe("KudosFeed empty state", () => {
  it("shows emptyKudos message when the initial page has no items", () => {
    render(<KudosFeed initialPage={{ items: [], nextCursor: null }} />);
    expect(screen.getByText("emptyKudos")).toBeDefined();
  });
});
