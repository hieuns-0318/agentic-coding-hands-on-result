/**
 * KudosCard — shared card component used by highlight carousel and
 * all-kudos feed.
 *
 * Props:
 *   card      — KudosCard data (sender, receiver, content, hashtags, etc.)
 *   variant   — "highlight" (3-line clamp, square 528px) | "feed" (5-line, 680px, gallery)
 *   onHashtagClick — optional; clicking a hashtag fires this with label
 *   onCopyLink — optional real copy handler wired by the feed.
 *
 * Heart toggle is LOCAL optimistic state only.
 * Copy Link and Xem chi tiết are placeholder no-ops unless wired externally.
 *
 * MoMorph design values (screen MaZUn5xHXZ, node C.3_KUDO Post 3127:21871):
 *   Feed card bg: #FFF8E1 (cream)  border-radius: 24px  padding: 40px 40px 16px 40px
 *   Highlight card: 528px, aspect-ratio 1/1, border 4px solid #FFEA9E, radius 16px,
 *                   padding 24px 24px 16px, bg #FFF8E1
 *   Divider: 1px solid #FFEA9E (gold)
 *   Content text: Montserrat 700 16px/32px #00101A (fix #15)
 *   Heart count: dot-separated (vi-VN locale), color #00101A (fix #16)
 *   Heart icon: always red #D4271D (fix #17)
 *   Copy link icon: rendered black (fix #18)
 *   View details: ArrowUpRight icon appended (fix #19)
 */

"use client";

import Image from "next/image";
// ArrowUpRight removed (Fix #11: replaced by icon-detail-arrow.svg)
import { useTranslations } from "next-intl";
import { KudosCardPeople } from "@/components/kudos/kudos-card-people";
import { KudosGallery } from "@/components/kudos/kudos-gallery";
import { sanitizeKudosContent } from "@/lib/kudos/sanitize-content";
import type { KudosCard as KudosCardType, Hashtag } from "@/lib/kudos/types";
import { useLike } from "@/lib/kudos/use-like";
import { cn } from "@/lib/utils";

/** Format ISO 8601 → "HH:mm - MM/DD/YYYY" */
function formatKudosTime(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${hh}:${mm} - ${mo}/${dd}/${yyyy}`;
}

/** Format heart count with dot thousands separator (vi-VN locale). Fix #16. */
function formatHeartCount(count: number): string {
  return count.toLocaleString("vi-VN");
}

interface KudosCardProps {
  card: KudosCardType;
  variant?: "highlight" | "feed";
  onHashtagClick?: (hashtag: Hashtag) => void;
  onCopyLink?: () => void;
}

export function KudosCard({
  card,
  variant = "highlight",
  onHashtagClick,
  onCopyLink,
}: KudosCardProps) {
  const t = useTranslations("Kudos");
  // Real like via toggle_heart RPC: optimistic toggle + reconcile, reverts on
  // error; sender's own kudos is inert (self-like forbidden). Realtime/parent
  // updates re-sync the count when idle (see useLike).
  const { heartCount, liked, pending, toggle } = useLike({
    kudosId: card.id,
    heartCount: card.heartCount,
    likedByMe: card.likedByMe,
    isMine: card.isMine,
  });

  /**
   * Category label: prefer card.title (Danh hiệu), fall back to first hashtag.
   * Per clarification: title field included, stored in kudos.title.
   */
  const categoryLabel = card.title ?? card.hashtags[0]?.label ?? null;

  // Never expose the real sender name when the kudos was sent anonymously.
  const senderDisplayName = card.isAnonymous
    ? card.anonymousName ?? "Ẩn danh"
    : card.sender.name;

  return (
    <article
      className={cn(
        "kudos-card",
        variant === "highlight" ? "kudos-card--highlight" : "kudos-card--feed",
      )}
      aria-label={`Kudos từ ${senderDisplayName}`}
    >
      {/* Sender + receiver people block — anonymous sender replaces identity */}
      <KudosCardPeople
        sender={card.sender}
        receiver={card.receiver}
        isAnonymous={card.isAnonymous}
        anonymousName={card.anonymousName}
      />

      {/* Gold divider after people row */}
      <div className="kudos-card__divider" aria-hidden="true" />

      {/* Content area */}
      <div className="kudos-card__content-area">
        {/* Time label */}
        <time className="kudos-card__time" dateTime={card.createdAt}>
          {formatKudosTime(card.createdAt)}
        </time>

        {/* Category label row — first hashtag only (Fix #8: icon-pencil removed) */}
        {categoryLabel && (
          <div className="kudos-card__category-row" aria-label="Category">
            <span className="kudos-card__category-label">{categoryLabel}</span>
          </div>
        )}

        {/* Content box — rounded gold-tint wrapper */}
        <div className="kudos-card__content-box">
          {/* Render sanitized HTML from the rich-text editor (DOMPurify strips scripts). */}
          <div
            className={cn(
              "kudos-card__content",
              variant === "highlight"
                ? "kudos-card__content--clamp3"
                : "kudos-card__content--clamp5",
            )}
              dangerouslySetInnerHTML={{ __html: sanitizeKudosContent(card.content) }}
          />
        </div>

        {/* Image gallery — feed variant only, max 5 thumbnails */}
        {variant === "feed" && card.images.length > 0 && (
          <KudosGallery images={card.images} />
        )}

        {/* Hashtag row — red inline text */}
        {card.hashtags.length > 0 && (
          <div className="kudos-card__hashtags" aria-label="Hashtags">
            {card.hashtags.map((ht) => (
              <button
                key={ht.id}
                className="kudos-card__hashtag-btn"
                onClick={() => onHashtagClick?.(ht)}
                type="button"
                aria-label={`Lọc theo ${ht.label}`}
              >
                {ht.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Gold divider before action bar */}
      <div className="kudos-card__divider" aria-hidden="true" />

      {/* Action bar */}
      <div className="kudos-card__actions">
        {/* Heart — LEFT side. Icon is always red (fix #17). */}
        <button
          className="kudos-card__action-btn kudos-card__action-btn--heart"
          onClick={toggle}
          type="button"
          disabled={card.isMine || pending}
          aria-label={liked ? "Bỏ thích" : "Thích"}
          aria-pressed={liked}
        >
          {/* Heart count with vi-VN dot separator (fix #16) */}
          <span className="kudos-card__heart-count">
            {formatHeartCount(heartCount)}
          </span>
          {/* Heart icon — always red, no gray inactive filter (fix #17) */}
          <Image
            src="/kudos/icon-heart.svg"
            alt=""
            width={32}
            height={32}
            aria-hidden="true"
            className="kudos-card__heart-icon"
          />
        </button>

        {/* RIGHT side: Copy Link + optionally Xem chi tiết */}
        <div className="kudos-card__actions-right">
          {/* Copy Link — Fix #10: text first, then icon on the right */}
          <button
            className="kudos-card__action-btn kudos-card__action-btn--copy-link"
            type="button"
            aria-label={t("copyLink")}
            onClick={onCopyLink ?? (() => { /* wired externally */ })}
          >
            <span>{t("copyLink")}</span>
            <Image
              src="/kudos/icon-copy-link.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden="true"
              className="kudos-card__copy-link-icon"
            />
          </button>

          {/* Xem chi tiết — highlight variant only (Fix #11: icon-detail-arrow.svg replaces ArrowUpRight) */}
          {variant === "highlight" && (
            <a
              href="#"
              className="kudos-card__action-btn kudos-card__action-btn--view-details"
              aria-label={t("viewDetails")}
              onClick={(e) => e.preventDefault()}
            >
              {t("viewDetails")}
              <Image
                src="/kudos/icon-detail-arrow.svg"
                alt=""
                width={16}
                height={16}
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
