/**
 * HomeWidget — fixed bottom-right FAB speed-dial.
 *
 * Collapsed: yellow pill (pen / Sun-lightning icons). Click → expand.
 * Expanded: vertical stack with "Thể lệ" + "Viết KUDOS" action buttons
 *   above a red circular close button.
 *
 * Design refs:
 *   Collapsed: node 313:9138 (screen _hphd32jN2)
 *   Expanded container 313:9140 (screen Sv7DFwBw1h)
 *     Thể lệ button I313:9140;214:3799 — 149×64, padding 16, gap 8, radius 4px, bg #FFEA9E
 *     Viết KUDOS button I313:9140;214:3732 — 214×64, same style
 *     Close button I313:9140;214:3827 — 56×56, radius 100px, bg #D4271D
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CreateKudosDialog } from "@/components/kudos/create-kudos-dialog";
import { RulesDrawer } from "@/components/home/rules-drawer";

export function HomeWidget() {
  const t = useTranslations("Rules");
  const [expanded, setExpanded] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);
  // True when the menu collapsed via dismiss (✕/Esc/outside) rather than via a
  // selection — tells the focus effect to return focus to the pill.
  const restoreFocusRef = useRef(false);

  // "Viết KUDOS" in the rules drawer: close the drawer then open the create
  // dialog. Never open simultaneously — no focus/scroll-lock conflict.
  function handleWriteKudos() {
    setRulesOpen(false);
    setCreateOpen(true);
  }

  // Collapse on selecting an action — focus moves into the opened dialog.
  function collapse() {
    setExpanded(false);
  }

  // Collapse via ✕/Esc/outside-click — return focus to the pill for keyboard users.
  function dismiss() {
    restoreFocusRef.current = true;
    setExpanded(false);
  }

  function handleRulesClick() {
    collapse();
    setRulesOpen(true);
  }

  function handleCreateClick() {
    collapse();
    setCreateOpen(true);
  }

  // Move focus into the menu on expand; restore it to the pill on dismiss.
  useEffect(() => {
    if (expanded) {
      firstItemRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      pillRef.current?.focus();
    }
  }, [expanded]);

  // Click-outside + Esc collapse the expanded menu.
  // Listeners are only active while expanded; cleaned up on unmount or collapse.
  useEffect(() => {
    if (!expanded) return;

    function onPointerDown(e: PointerEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        dismiss();
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        dismiss();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  // Hide the whole widget while a dialog/drawer is open so the pill (z-100)
  // never overlaps the overlay content.
  const dialogOpen = rulesOpen || createOpen;

  return (
    <>
      <div
        ref={widgetRef}
        className={cn("home-widget", dialogOpen && "home-widget--hidden")}
        {...(dialogOpen ? { "aria-hidden": true } : {})}
      >
        {expanded ? (
          /* ── Expanded speed-dial stack ─────────────────────────── */
          <div className="home-widget__menu" role="menu" aria-label={t("openMenu")}>
            {/* "Thể lệ" action button */}
            <button
              ref={firstItemRef}
              type="button"
              role="menuitem"
              className="home-widget__action-btn"
              onClick={handleRulesClick}
              aria-label={t("title")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home/widget-kudos.svg"
                alt=""
                width={24}
                height={24}
                className="home-widget__icon"
                aria-hidden="true"
              />
              <span className="home-widget__action-label">{t("title")}</span>
            </button>

            {/* "Viết KUDOS" action button */}
            <button
              type="button"
              role="menuitem"
              className="home-widget__action-btn"
              onClick={handleCreateClick}
              aria-label={t("writeKudos")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/home/widget-pen.svg"
                alt=""
                width={24}
                height={24}
                className="home-widget__icon"
                aria-hidden="true"
              />
              <span className="home-widget__action-label">{t("writeKudos")}</span>
            </button>

            {/* Red circular close button */}
            <button
              type="button"
              role="menuitem"
              className="home-widget__close-btn"
              onClick={dismiss}
              aria-label={t("collapseMenu")}
            >
              <X width={24} height={24} color="#ffffff" aria-hidden="true" />
            </button>
          </div>
        ) : (
          /* ── Collapsed pill ──────────────────────────────────────── */
          <button
            ref={pillRef}
            type="button"
            className="home-widget__pill"
            onClick={() => setExpanded(true)}
            aria-label={t("openMenu")}
            aria-haspopup="menu"
            aria-expanded={expanded}
          >
            {/* Pen icon — write kudos */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/home/widget-pen.svg"
              alt=""
              width={24}
              height={24}
              className="home-widget__icon"
              aria-hidden="true"
            />
            {/* Separator */}
            <span className="home-widget__sep" aria-hidden="true">/</span>
            {/* SAA/Kudos icon */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/home/widget-kudos.svg"
              alt=""
              width={24}
              height={24}
              className="home-widget__icon"
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <RulesDrawer
        open={rulesOpen}
        onOpenChange={setRulesOpen}
        onWriteKudos={handleWriteKudos}
      />
      <CreateKudosDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
