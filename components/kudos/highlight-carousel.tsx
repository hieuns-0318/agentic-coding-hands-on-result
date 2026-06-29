/**
 * HighlightCarousel — embla carousel of the top-5 highlight kudos cards.
 *
 * MoMorph design values (screen MaZUn5xHXZ, spec B.2/B.5):
 *   - Center card: full scale, full opacity (prominent)
 *   - Side cards:  scale-90 opacity-40 + dark overlay (half-shadowed, fix #6)
 *   - Prev/Next:   absolute-positioned buttons overlaying left/right peeking items
 *                  vertically centered, z-index above cards (fix #7)
 *                  icon-arrow-prev.svg (left) / icon-arrow-next.svg (right) (fix #8)
 *                  disabled (opacity-40 cursor-not-allowed) at first/last
 *   - Pagination:  "2/5" text  Montserrat 700 28px/36px #999999 (fix #9)
 *   - Empty:       i18n Kudos.emptyKudos
 *   - Highlight card: 528px square, 4px gold border (fix #10 — variant on KudosCard)
 *
 * Center-active detection uses embla's selectedScrollSnap() index,
 * updated on every "select" event via setApi callback.
 */

"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { KudosCard } from "@/components/kudos/kudos-card";
import { cn } from "@/lib/utils";
import type { HighlightKudos, Hashtag } from "@/lib/kudos/types";
import { useKudosFilters } from "@/lib/kudos/kudos-filter-context";
import { useCopyKudosLink } from "@/lib/kudos/use-copy-kudos-link";
import { fetchHighlightAction } from "@/lib/kudos/actions";

interface HighlightCarouselProps {
  /** Server-fetched top-5 (unfiltered); re-queried client-side on filter change. */
  cards: HighlightKudos[];
  /** Optional extra callback when a hashtag chip is clicked. */
  onHashtagClick?: (hashtag: Hashtag) => void;
}

export function HighlightCarousel({
  cards,
  onHashtagClick,
}: HighlightCarouselProps) {
  const t = useTranslations("Kudos");
  const filters = useKudosFilters();
  const copyKudosLink = useCopyKudosLink();
  const [items, setItems] = useState<HighlightKudos[]>(cards);
  const [api, setApi] = useState<CarouselApi>();

  const hashtagId = filters?.hashtagId ?? null;
  const departmentId = filters?.departmentId ?? null;

  // Re-query the (filtered) top-5 when the shared filter changes (skip mount).
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    let cancelled = false;
    fetchHighlightAction({ hashtagId, departmentId })
      .then((c) => {
        if (!cancelled) setItems(c);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hashtagId, departmentId]);

  function handleHashtagClick(ht: Hashtag) {
    filters?.setHashtag(ht.id);
    onHashtagClick?.(ht);
  }
  const [current, setCurrent] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback((emblaApi: CarouselApi) => {
    if (!emblaApi) return;
    setCurrent(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!api) return;
    onSelect(api);
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, onSelect]);

  if (items.length === 0) {
    return (
      <p className="kudos-highlight__empty">{t("emptyKudos")}</p>
    );
  }

  const total = items.length;

  return (
    /* Outer wrapper — position:relative so absolute arrows can anchor to it */
    <div className="kudos-highlight__carousel-wrap">
      {/* Prev arrow — overlays the left peeking item (fix #7) */}
      <button
        type="button"
        className={cn(
          "kudos-highlight__arrow kudos-highlight__arrow--prev",
          !canScrollPrev && "kudos-highlight__arrow--disabled",
        )}
        onClick={() => api?.scrollPrev()}
        disabled={!canScrollPrev}
        aria-label="Previous slide"
      >
        <Image
          src="/kudos/icon-arrow-prev.svg"
          alt=""
          width={48}
          height={48}
          aria-hidden="true"
        />
      </button>

      <Carousel
        setApi={setApi}
        opts={{
          align: "center",
          loop: false,
          skipSnaps: false,
          // Let the first/last slides also sit in the true center (don't trim
          // end snaps to the edges) so the active card is always screen-centered.
          containScroll: false,
        }}
        className="kudos-highlight__carousel"
        aria-label="Highlight kudos carousel"
      >
        <CarouselContent className="kudos-highlight__carousel-content">
          {items.map((card, idx) => {
            const isActive = idx === current;
            return (
              <CarouselItem
                key={card.id}
                className="kudos-highlight__carousel-item"
                aria-roledescription="slide"
                aria-label={`Slide ${idx + 1} of ${total}`}
              >
                {/*
                 * Card wrap: transitions scale/opacity.
                 * Faded side items also get a dark overlay via ::after (fix #6).
                 */}
                <div
                  className={cn(
                    "kudos-highlight__card-wrap",
                    isActive
                      ? "kudos-highlight__card-wrap--active"
                      : "kudos-highlight__card-wrap--faded",
                  )}
                >
                  <KudosCard
                    card={card}
                    variant="highlight"
                    onCopyLink={() => copyKudosLink(card.id)}
                    onHashtagClick={handleHashtagClick}
                  />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {/* Next arrow — overlays the right peeking item (fix #7) */}
      <button
        type="button"
        className={cn(
          "kudos-highlight__arrow kudos-highlight__arrow--next",
          !canScrollNext && "kudos-highlight__arrow--disabled",
        )}
        onClick={() => api?.scrollNext()}
        disabled={!canScrollNext}
        aria-label="Next slide"
      >
        <Image
          src="/kudos/icon-arrow-next.svg"
          alt=""
          width={48}
          height={48}
          aria-hidden="true"
        />
      </button>

      {/* Pagination row: prev arrow — "current/total" — next arrow.
          The page arrows have the same functionality as the overlay arrows. */}
      <div className="kudos-highlight__pagination">
        <button
          type="button"
          className={cn(
            "kudos-highlight__page-arrow",
            !canScrollPrev && "kudos-highlight__arrow--disabled",
          )}
          onClick={() => api?.scrollPrev()}
          disabled={!canScrollPrev}
          aria-label="Previous slide"
        >
          <Image
            src="/kudos/icon-arrow-prev.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
          />
        </button>

        <span
          className="kudos-highlight__page-count"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="kudos-highlight__page-current">{current + 1}</span>
          <span className="kudos-highlight__page-total">/{total}</span>
        </span>

        <button
          type="button"
          className={cn(
            "kudos-highlight__page-arrow",
            !canScrollNext && "kudos-highlight__arrow--disabled",
          )}
          onClick={() => api?.scrollNext()}
          disabled={!canScrollNext}
          aria-label="Next slide"
        >
          <Image
            src="/kudos/icon-arrow-next.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
