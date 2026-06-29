/**
 * KudosFeed — "use client" island for the All-Kudos section (spec C.2/C.3).
 *
 * Real data (P11): seeded with the server-fetched first page, then:
 *   - Infinite scroll → fetchFeedAction({ cursor }) appends keyset pages
 *   - Filter change (shared KudosFilterProvider) → re-query first page, reset
 *   - Realtime → live heart-count updates + prepend newly inserted kudos
 *   - Copy Link → useClipboard + sonner toast (spec C.4.2)
 *   - Hashtag chip → sets the shared hashtag filter
 *   - Empty state: i18n key Kudos.emptyKudos
 */

"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { KudosCard } from "@/components/kudos/kudos-card";
import { useInfiniteScroll } from "@/lib/kudos/use-infinite-scroll";
import { useCopyKudosLink } from "@/lib/kudos/use-copy-kudos-link";
import { useKudosFilters } from "@/lib/kudos/kudos-filter-context";
import { useKudosRealtime } from "@/lib/kudos/use-kudos-realtime";
import { fetchFeedAction } from "@/lib/kudos/actions";
import type {
  FeedPage,
  KudosCard as KudosCardType,
  Hashtag,
} from "@/lib/kudos/types";

interface KudosFeedProps {
  /** Server-fetched first page (unfiltered). */
  initialPage: FeedPage;
}

export function KudosFeed({ initialPage }: KudosFeedProps) {
  const t = useTranslations("Kudos");
  const copyKudosLink = useCopyKudosLink();
  const filters = useKudosFilters();

  const [cards, setCards] = useState<KudosCardType[]>(initialPage.items);
  const [cursor, setCursor] = useState<string | null>(initialPage.nextCursor);
  const [loading, setLoading] = useState(false);
  const hasMore = cursor !== null;

  const hashtagId = filters?.hashtagId ?? null;
  const departmentId = filters?.departmentId ?? null;

  // Re-query the first page whenever the shared filter changes (skip mount).
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchFeedAction({ hashtagId, departmentId })
      .then((page) => {
        if (cancelled) return;
        setCards(page.items);
        setCursor(page.nextCursor);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hashtagId, departmentId]);

  const loadMore = useCallback(() => {
    if (loading || cursor === null) return;
    setLoading(true);
    fetchFeedAction({ cursor, hashtagId, departmentId })
      .then((page) => {
        setCards((prev) => [...prev, ...page.items]);
        setCursor(page.nextCursor);
      })
      .finally(() => setLoading(false));
  }, [loading, cursor, hashtagId, departmentId]);

  const sentinelRef = useInfiniteScroll(loadMore, hasMore);

  // Realtime: authoritative heart-count updates + prepend new kudos (unfiltered).
  useKudosRealtime({
    onKudosUpdate: (row) => {
      setCards((prev) =>
        prev.map((c) => (c.id === row.id ? { ...c, heartCount: row.heart_count } : c)),
      );
    },
    onInsert: () => {
      if (hashtagId || departmentId) return; // filtered view: don't disturb
      fetchFeedAction({})
        .then((page) => {
          setCards((prev) => {
            const known = new Set(prev.map((c) => c.id));
            const fresh = page.items.filter((c) => !known.has(c.id));
            return fresh.length ? [...fresh, ...prev] : prev;
          });
        })
        .catch(() => {});
    },
  });

  function handleHashtagClick(ht: Hashtag) {
    filters?.setHashtag(ht.id);
  }

  if (cards.length === 0 && !loading) {
    return (
      <div className="kudos-feed kudos-feed--empty" role="status">
        <p className="kudos-feed__empty-text">{t("emptyKudos")}</p>
      </div>
    );
  }

  return (
    <div className="kudos-feed">
      <ul className="kudos-feed__list" aria-label={t("allKudosTitle")}>
        {cards.map((card) => (
          <li key={card.id} className="kudos-feed__item">
            <KudosCard
              card={card}
              variant="feed"
              onCopyLink={() => copyKudosLink(card.id)}
              onHashtagClick={handleHashtagClick}
            />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div ref={sentinelRef} className="kudos-feed__sentinel" aria-hidden="true" />
      )}

      {loading && (
        <div className="kudos-feed__loading" role="status" aria-live="polite">
          <span className="sr-only">Loading more kudos…</span>
        </div>
      )}
    </div>
  );
}
