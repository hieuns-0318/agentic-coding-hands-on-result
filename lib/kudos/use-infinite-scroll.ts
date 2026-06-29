/**
 * useInfiniteScroll — custom hook backed by IntersectionObserver.
 *
 * Returns a ref to attach to a sentinel element at the bottom of a list.
 * When the sentinel scrolls into view and hasMore is true, onLoadMore fires.
 *
 * Zero external dependencies. Client-only (uses useEffect + useRef).
 */

import { useEffect, useRef, useCallback } from "react";

/**
 * @param onLoadMore - called when the sentinel intersects the viewport
 * @param hasMore    - false prevents further calls once all pages are loaded
 * @param threshold  - intersection threshold (0–1), default 0.1
 */
export function useInfiniteScroll(
  onLoadMore: () => void,
  hasMore: boolean,
  threshold = 0.1,
): React.RefObject<HTMLDivElement | null> {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore) {
        onLoadMore();
      }
    },
    [onLoadMore, hasMore],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(handleIntersection, {
      threshold,
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [handleIntersection, threshold]);

  return sentinelRef;
}
