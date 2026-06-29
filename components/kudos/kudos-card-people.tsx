/**
 * KudosCardPeople — sender → receiver people block.
 *
 * Renders a sender block + sent-icon (center) + receiver block.
 * Reused by KudosCard (highlight + feed variants).
 *
 * MoMorph design values (screen MaZUn5xHXZ, node 256:4857):
 *   People row: flex row, justify space-between, gap 24px
 *   Person block: flex COLUMN, align-items center, gap 13px
 *   Avatar: 64×64px, border 1.87px solid #FFFFFF, border-radius 50%
 *   Name: Montserrat 700 16px/24px #00101A, text-align center, letter-spacing 0.15px
 *   Dept row: gap 10px, align center, justify center
 *     Dept text: Montserrat 700 14px/20px #999999, letter-spacing 0.1px
 *     Dot separator: 4px round dot #999999 ~0.4 opacity
 *     Title badge: CSS pill (Fix #9) — real HTML text, NOT an image
 *   Sent icon: /kudos/icon-sent.svg 32×32px, vertically centered — rendered BLACK
 *
 * Stars removed (fix #14) — StarsBadge component deleted.
 * Fix #9: title badge is now a CSS-styled <span> with TWO inner spans:
 *   first word (tier accent color) + rest of title (white #FFFFFF).
 *   Badge PNG images are no longer used.
 * Sent arrow recolored black (fix #11) via CSS filter.
 * Dot separator between dept and badge (fix #12).
 */

import Image from "next/image";
import type { Member } from "@/lib/kudos/types";

/**
 * Tier accent color map keyed by the first word of the title (Fix #9).
 * New → #FFFFFF, Legend → #FFEA9E (gold), Rising → #7ED957 (green), Super → #D4271D (red).
 */
const TIER_ACCENT_COLORS: Record<string, string> = {
  New: "#FFFFFF",
  Legend: "#FFEA9E",
  Rising: "#7ED957",
  Super: "#D4271D",
};

/** Returns the accent color for the first word of a title (Fix #9). */
function tierAccentColor(title: string): string {
  const firstWord = title.split(" ")[0] ?? "";
  return TIER_ACCENT_COLORS[firstWord] ?? "#FFFFFF";
}

/** A single person block — vertical centered layout: avatar on top, name, dept+title row. */
function PersonBlock({ member }: { member: Member }) {
  // Split title into first word and the remainder (Fix #9)
  const spaceIndex = member.title.indexOf(" ");
  const firstWord = spaceIndex >= 0 ? member.title.slice(0, spaceIndex) : member.title;
  const restOfTitle = spaceIndex >= 0 ? member.title.slice(spaceIndex + 1) : "";
  const accentColor = tierAccentColor(member.title);

  return (
    <div className="kudos-card-people__person">
      <Image
        src={member.avatarUrl}
        alt={member.name}
        width={64}
        height={64}
        className="kudos-card-people__avatar"
      />
      <span className="kudos-card-people__name">{member.name}</span>
      <div className="kudos-card-people__dept-row">
        <span className="kudos-card-people__dept">{member.department}</span>

        {/* Dot separator between dept text and title badge (fix #12) */}
        <span className="kudos-card-people__dept-dot" aria-hidden="true" />

        {/* Title badge — CSS pill with real HTML text (Fix #9).
            Dark teal bg + gold border + two inner spans for tier accent coloring. */}
        <span
          className="kudos-card-people__title-badge"
          aria-label={member.title}
        >
          <span style={{ color: accentColor }}>{firstWord}</span>
          {restOfTitle && (
            <span style={{ color: "#FFFFFF" }}>{` ${restOfTitle}`}</span>
          )}
        </span>
      </div>
    </div>
  );
}

interface KudosCardPeopleProps {
  sender: Member;
  receiver: Member;
  /** When true, display anonymousName (or fallback) instead of sender identity. */
  isAnonymous?: boolean;
  anonymousName?: string | null;
}

/** Fallback display name when sender is anonymous but provided no name. */
const ANONYMOUS_FALLBACK = "Ẩn danh";

export function KudosCardPeople({
  sender,
  receiver,
  isAnonymous = false,
  anonymousName,
}: KudosCardPeopleProps) {
  return (
    <div className="kudos-card-people">
      {isAnonymous ? (
        /* Anonymous sender block — show anonymousName or fallback, no avatar/dept/badge */
        <div className="kudos-card-people__person">
          <div className="kudos-card-people__avatar kudos-card-people__avatar--anon" aria-hidden="true" />
          <span className="kudos-card-people__name">
            {anonymousName?.trim() || ANONYMOUS_FALLBACK}
          </span>
        </div>
      ) : (
        <PersonBlock member={sender} />
      )}

      {/* Sent icon — 32×32px vertically centered; rendered BLACK via CSS filter (fix #11) */}
      <Image
        src="/kudos/icon-sent.svg"
        alt=""
        width={32}
        height={32}
        aria-hidden="true"
        className="kudos-card-people__sent-arrow"
      />

      <PersonBlock member={receiver} />
    </div>
  );
}
