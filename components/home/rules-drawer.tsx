/**
 * RulesDrawer — "Thể lệ" right-docked rules panel.
 *
 * Presentational, controlled component. Reuses the shadcn Dialog primitive
 * restyled as a right-docked drawer via a CSS class override — same pattern
 * as `.create-kudos-dialog[data-slot="dialog-content"]` in app/globals.css.
 *
 * Design: MoMorph node 3204:6052 "Thể Lệ"
 *   Panel: 553px wide, full-height, bg rgba(0,7,12,1), padding 24px 40px 40px 40px
 *   Scrim: rgba(0,16,26,0.85)
 */

"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface RulesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWriteKudos: () => void;
}

/** Hero tier data — maps i18n key prefix to badge image path */
const HERO_TIERS = [
  { key: "newHero", badge: "/kudos/badge-new-hero.png" },
  { key: "risingHero", badge: "/kudos/badge-rising-hero.png" },
  { key: "superHero", badge: "/kudos/badge-super-hero.png" },
  { key: "legendHero", badge: "/kudos/badge-legend-hero.png" },
] as const;

/** Collectible icon data — maps i18n key to image path */
const COLLECT_ICONS = [
  { key: "iconRevival", src: "/kudos/icon-collect-revival.png" },
  { key: "iconTouchOfLight", src: "/kudos/icon-collect-touch-of-light.png" },
  { key: "iconStayGold", src: "/kudos/icon-collect-stay-gold.png" },
  { key: "iconFlowToHorizon", src: "/kudos/icon-collect-flow-to-horizon.png" },
  {
    key: "iconBeyondBoundary",
    src: "/kudos/icon-collect-beyond-the-boundary.png",
  },
  { key: "iconRootFurther", src: "/kudos/icon-collect-root-further.png" },
] as const;

export function RulesDrawer({
  open,
  onOpenChange,
  onWriteKudos,
}: RulesDrawerProps) {
  const t = useTranslations("Rules");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="rules-drawer"
        overlayClassName="rules-drawer-overlay"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        {/* Visually hidden title for a11y */}
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>

        {/* Scrollable content area */}
        <div className="rules-drawer__content">
          {/* Panel title */}
          <h1 className="rules-drawer__title" aria-hidden="true">
            {t("title")}
          </h1>

          {/* ── Người nhận section ── */}
          <section className="rules-drawer__section" aria-label={t("receiverHeading")}>
            <h2 className="rules-drawer__section-heading">
              {t("receiverHeading")}
            </h2>
            <p className="rules-drawer__section-intro">{t("receiverIntro")}</p>

            {/* 4 Hero tiers */}
            <div className="rules-drawer__hero-list">
              {HERO_TIERS.map(({ key, badge }) => (
                <div key={key} className="rules-drawer__hero-tier">
                  {/* Row 1: badge + range */}
                  <div className="rules-drawer__hero-head">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={badge}
                      alt={t(`${key}.label`)}
                      className="rules-drawer__hero-badge"
                    />
                    <p className="rules-drawer__hero-range">
                      {t(`${key}.range`)}
                    </p>
                  </div>
                  {/* Row 2: blurb — left-aligned with the badge */}
                  <p className="rules-drawer__hero-blurb">
                    {t(`${key}.blurb`)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Người gửi section ── */}
          <section className="rules-drawer__section" aria-label={t("senderHeading")}>
            <h2 className="rules-drawer__section-heading">
              {t("senderHeading")}
            </h2>
            <p className="rules-drawer__section-intro">{t("senderIntro")}</p>

            {/* 6 collectible icons — 3 cols × 2 rows */}
            <div className="rules-drawer__icons-grid">
              {COLLECT_ICONS.map(({ key, src }) => (
                <div key={key} className="rules-drawer__icon-item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={t(key)}
                    className="rules-drawer__icon-img"
                  />
                  <span className="rules-drawer__icon-label">{t(key)}</span>
                </div>
              ))}
            </div>

            <p className="rules-drawer__section-intro">{t("senderOutro")}</p>
          </section>

          {/* ── Kudos Quốc Dân section ── */}
          <section className="rules-drawer__section" aria-label={t("nationalHeading")}>
            <h2 className="rules-drawer__national-heading">
              {t("nationalHeading")}
            </h2>
            <p className="rules-drawer__national-body">{t("nationalBody")}</p>
          </section>
        </div>

        {/* Footer — pinned at bottom */}
        <div className="rules-drawer__footer">
          {/* Đóng button */}
          <button
            type="button"
            className="rules-drawer__btn-close"
            onClick={() => onOpenChange(false)}
          >
            <X size={24} className="rules-drawer__btn-icon" aria-hidden="true" />
            {t("close")}
          </button>

          {/* Viết KUDOS button */}
          <button
            type="button"
            className="rules-drawer__btn-write"
            onClick={onWriteKudos}
          >
            {/* Pencil icon — same asset as the home-widget pill */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/home/widget-pen.svg"
              alt=""
              width={24}
              height={24}
              className="rules-drawer__btn-icon"
              aria-hidden="true"
            />
            {t("writeKudos")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
