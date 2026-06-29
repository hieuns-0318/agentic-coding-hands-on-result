/**
 * KudosInputBar — pill-shaped input bar below the banner.
 * Converted to client component so the write-kudos pill opens CreateKudosDialog.
 *
 * MoMorph node 2940:13449 (A.1_Button ghi nhận), screen MaZUn5xHXZ.
 * Design values:
 *   - Container: full-width row, padding matches the banner (144px sides on artboard).
 *   - Write pill: height 72px, width 738px, border-radius 68px,
 *     border 1px solid #998C5F, bg rgba(255,234,158,0.10), padding 24px 16px,
 *     gap 8px, flex row, align center.
 *   - Search pill: same pill style, magnifier icon 24px, narrower, stays inert.
 *   - The section itself is transparent so the banner bg shows behind it.
 *   - Negative margin-top ~-48px to overlap the banner bottom.
 *
 * Search pill remains presentational (aria-disabled).
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CreateKudosDialog } from "@/components/kudos/create-kudos-dialog";

export function KudosInputBar() {
  const t = useTranslations("Kudos");
  const tCreate = useTranslations("CreateKudos");
  const placeholder = t("inputPlaceholder");
  const searchPlaceholder = t("searchProfilePlaceholder");
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="kudos-input-bar" aria-label={placeholder}>
        <div className="kudos-input-bar__inner">
          {/* Write kudos pill — opens CreateKudosDialog */}
          <button
            type="button"
            className="kudos-input-bar__pill"
            onClick={() => setOpen(true)}
            aria-label={tCreate("modalTitle")}
          >
            <Image
              src="/kudos/icon-pencil.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden="true"
              className="kudos-input-bar__icon"
            />
            <span className="kudos-input-bar__placeholder">{placeholder}</span>
          </button>

          {/* Search profile pill — stays inert */}
          <div
            className="kudos-input-bar__pill kudos-input-bar__pill--search"
            role="button"
            aria-disabled="true"
            aria-label={searchPlaceholder}
            tabIndex={-1}
          >
            <Image
              src="/kudos/icon-search.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden="true"
              className="kudos-input-bar__icon"
            />
            <span className="kudos-input-bar__placeholder">
              {searchPlaceholder}
            </span>
          </div>
        </div>
      </section>

      <CreateKudosDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
