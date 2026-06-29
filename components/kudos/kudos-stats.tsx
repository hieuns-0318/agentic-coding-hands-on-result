/**
 * KudosStats — sidebar panel showing the current user's aggregate stats.
 *
 * MoMorph spec D.1 (screen MaZUn5xHXZ).
 * 6 stat rows (label: value), a divider between heartsReceived and
 * secretBoxOpened, and an inert "Mở quà" button (D.1.8).
 *
 * Server component — no interactivity. "Mở quà" button is presentational:
 * Secret Box dialog is out of scope per clarifications.md.
 */

import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { UserStats } from "@/lib/kudos/types";

interface KudosStatsProps {
  stats: UserStats;
}

export async function KudosStats({ stats }: KudosStatsProps) {
  const t = await getTranslations("Kudos");

  return (
    <div className="kudos-stats">
      {/* Stat rows — group 1: kudos + hearts */}
      <ul className="kudos-stats__list" aria-label={t("statsReceived")}>
        <li className="kudos-stats__row">
          <span className="kudos-stats__label">{t("statsReceived")}</span>
          <span className="kudos-stats__value">{stats.kudosReceived}</span>
        </li>
        <li className="kudos-stats__row">
          <span className="kudos-stats__label">{t("statsSent")}</span>
          <span className="kudos-stats__value">{stats.kudosSent}</span>
        </li>
        <li className="kudos-stats__row">
          <span className="kudos-stats__label">{t("statsHearts")}</span>
          <span className="kudos-stats__value">{stats.heartsReceived}</span>
        </li>
      </ul>

      {/* Divider — spec D.1 */}
      <hr className="kudos-stats__divider" aria-hidden="true" />

      {/* Stat rows — group 2: secret boxes */}
      <ul className="kudos-stats__list">
        <li className="kudos-stats__row">
          <span className="kudos-stats__label">{t("statsSecretOpened")}</span>
          <span className="kudos-stats__value">{stats.secretBoxOpened}</span>
        </li>
        <li className="kudos-stats__row">
          <span className="kudos-stats__label">{t("statsSecretUnopened")}</span>
          <span className="kudos-stats__value">{stats.secretBoxUnopened}</span>
        </li>
      </ul>

      {/* "Mở quà" button — D.1.8, presentational (no-op). Inert via aria-disabled +
          tabIndex + CSS pointer-events:none. No onClick: this is a Server Component,
          and the Secret Box dialog is out of scope (P11/follow-up). */}
      <button
        type="button"
        className="kudos-stats__open-gift"
        aria-disabled="true"
        tabIndex={-1}
      >
        <span>{t("openGift")}</span>
        <Image
          src="/kudos/icon-gift.svg"
          alt=""
          width={20}
          height={20}
          aria-hidden="true"
          className="kudos-stats__gift-icon"
        />
      </button>
    </div>
  );
}
