/**
 * Unit tests for useInfiniteScroll hook.
 *
 * Strategy: render the hook inside a wrapper component that attaches the
 * returned ref to a real DOM <div>, so useEffect can observe it.
 * The IntersectionObserver is mocked globally; intersection is simulated
 * by invoking the captured callback directly.
 *
 * Verifies:
 *   - onLoadMore fires when sentinel intersects AND hasMore=true
 *   - onLoadMore does NOT fire when hasMore=false
 *   - onLoadMore does NOT fire when isIntersecting=false
 *   - observer.disconnect is called on unmount
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import { useInfiniteScroll } from "@/lib/kudos/use-infinite-scroll";

// ---------------------------------------------------------------------------
// IntersectionObserver mock
// ---------------------------------------------------------------------------

type IOCallback = (entries: IntersectionObserverEntry[]) => void;

let capturedCallback: IOCallback | null = null;
const mockDisconnect = vi.fn();
const mockObserve = vi.fn();

function MockIO(cb: IOCallback) {
  capturedCallback = cb;
  // Return a fresh object each time but delegate to shared spies so
  // we can assert on them across renders.
  return { observe: mockObserve, disconnect: mockDisconnect };
}

function triggerIntersection(isIntersecting: boolean) {
  capturedCallback?.([{ isIntersecting } as IntersectionObserverEntry]);
}

// ---------------------------------------------------------------------------
// Wrapper component — renders a sentinel div with the hook's ref attached
// so useEffect can actually call observer.observe(el).
// ---------------------------------------------------------------------------

interface WrapperProps {
  onLoadMore: () => void;
  hasMore: boolean;
}

function SentinelWrapper({ onLoadMore, hasMore }: WrapperProps) {
  const ref = useInfiniteScroll(onLoadMore, hasMore);
  return <div data-testid="sentinel" ref={ref} />;
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  capturedCallback = null;
  mockDisconnect.mockReset();
  mockObserve.mockReset();
  vi.stubGlobal("IntersectionObserver", MockIO);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("useInfiniteScroll", () => {
  it("creates an IntersectionObserver and observes the sentinel element", () => {
    render(<SentinelWrapper onLoadMore={vi.fn()} hasMore={true} />);
    expect(mockObserve).toHaveBeenCalledOnce();
  });

  it("calls onLoadMore when sentinel intersects and hasMore=true", () => {
    const onLoadMore = vi.fn();
    render(<SentinelWrapper onLoadMore={onLoadMore} hasMore={true} />);

    act(() => {
      triggerIntersection(true);
    });

    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it("does NOT call onLoadMore when hasMore=false even if sentinel intersects", () => {
    const onLoadMore = vi.fn();
    render(<SentinelWrapper onLoadMore={onLoadMore} hasMore={false} />);

    act(() => {
      triggerIntersection(true);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("does NOT call onLoadMore when isIntersecting=false", () => {
    const onLoadMore = vi.fn();
    render(<SentinelWrapper onLoadMore={onLoadMore} hasMore={true} />);

    act(() => {
      triggerIntersection(false);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("calls observer.disconnect on unmount", () => {
    const { unmount } = render(
      <SentinelWrapper onLoadMore={vi.fn()} hasMore={true} />,
    );

    unmount();

    expect(mockDisconnect).toHaveBeenCalledOnce();
  });

  it("does not fire onLoadMore when hasMore flips to false before intersection", () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <SentinelWrapper onLoadMore={onLoadMore} hasMore={true} />,
    );

    // Flip hasMore to false before any intersection
    rerender(<SentinelWrapper onLoadMore={onLoadMore} hasMore={false} />);

    act(() => {
      triggerIntersection(true);
    });

    expect(onLoadMore).not.toHaveBeenCalled();
  });
});
