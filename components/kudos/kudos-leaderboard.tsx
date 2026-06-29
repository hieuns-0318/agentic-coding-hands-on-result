/**
 * KudosLeaderboard — reusable vertical list of leaderboard entries.
 *
 * MoMorph spec D.3 (screen MaZUn5xHXZ).
 * Each row: avatar + name + description. Empty list → i18n emptyData.
 * Avatar/name links are presentational (href="#").
 *
 * Server component — no interactivity.
 */

import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { LeaderboardEntry } from "@/lib/kudos/types";

interface KudosLeaderboardProps {
  title: string;
  entries: LeaderboardEntry[];
}

export async function KudosLeaderboard({ title, entries }: KudosLeaderboardProps) {
  const t = await getTranslations("Kudos");

  return (
    <div className="kudos-leaderboard">
      <h3 className="kudos-leaderboard__title">{title}</h3>

      {entries.length === 0 ? (
        <p className="kudos-leaderboard__empty">{t("emptyData")}</p>
      ) : (
        <ul className="kudos-leaderboard__list">
          {entries.map((entry, index) => (
            <li key={`${entry.member.id}-${index}`} className="kudos-leaderboard__row">
              {/* Avatar — presentational link */}
              <a href="#" className="kudos-leaderboard__avatar-link" tabIndex={-1} aria-hidden="true">
                <Image
                  src={entry.member.avatarUrl}
                  alt=""
                  width={48}
                  height={48}
                  className="kudos-leaderboard__avatar"
                />
              </a>

              {/* Name + description */}
              <div className="kudos-leaderboard__info">
                <a href="#" className="kudos-leaderboard__name">
                  {entry.member.name}
                </a>
                <p className="kudos-leaderboard__desc">{entry.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
