/**
 * HashtagChips — hashtag multi-select from a fixed dropdown list.
 *
 * Shows selected tags as chips, and a "+ Hashtag" button that opens a
 * dark dropdown panel (design: MoMorph screen p9zO-c4a4x) listing all
 * available options. Selecting toggles inclusion; max 5 enforced by
 * disabling unselected rows when the limit is reached.
 *
 * Props:
 *   hashtags  — currently selected labels (string[])
 *   options   — full available list (Hashtag[]) — passed by the dialog
 *   onAdd     — called with label string to add
 *   onRemove  — called with index to remove
 *   error     — i18n key for validation error
 */

"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, CheckCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Hashtag } from "@/lib/kudos/types";

interface HashtagChipsProps {
  hashtags: string[];
  options: Hashtag[];
  onAdd: (label: string) => void;
  onRemove: (index: number) => void;
  error?: string;
}

export function HashtagChips({
  hashtags,
  options,
  onAdd,
  onRemove,
  error,
}: HashtagChipsProps) {
  const t = useTranslations("CreateKudos");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const atMax = hashtags.length >= 5;

  // Close on outside click (only while open)
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function toggleDropdown() {
    setOpen((prev) => !prev);
  }

  function handleOptionClick(label: string) {
    const idx = hashtags.indexOf(label);
    if (idx !== -1) {
      onRemove(idx);
    } else {
      if (!atMax) onAdd(label);
    }
  }

  return (
    <div className="create-kudos-dialog__field-group">
      <div className="create-kudos-dialog__field-row">
        <span className="create-kudos-dialog__label create-kudos-dialog__label--compact">
          {t("hashtagLabel")}
          <span className="create-kudos-dialog__required" aria-hidden="true">
            *
          </span>
        </span>

        <div className="create-kudos-dialog__chips-wrap">
          {/* Selected tag chips */}
          {hashtags.map((tag, i) => (
            <span key={`${tag}-${i}`} className="create-kudos-dialog__chip">
              {tag}
              <button
                type="button"
                className="create-kudos-dialog__chip-remove"
                onClick={() => onRemove(i)}
                aria-label={`${t("removeHashtag")} ${tag}`}
              >
                <X size={14} />
              </button>
            </span>
          ))}

          {/* "+ Hashtag" button — always visible; toggles dropdown */}
          <div className="create-kudos-dialog__hashtag-anchor" ref={containerRef}>
            <button
              ref={buttonRef}
              type="button"
              className="create-kudos-dialog__add-btn"
              onClick={toggleDropdown}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-label={t("addHashtag")}
            >
              <Plus size={20} aria-hidden="true" />
              <span className="create-kudos-dialog__add-btn-labels">
                <span className="create-kudos-dialog__add-btn-title">
                  {t("addHashtag")}
                </span>
                <span className="create-kudos-dialog__max-note">
                  {t("hashtagMax")}
                </span>
              </span>
            </button>

            {open && (
              <ul
                role="listbox"
                aria-multiselectable="true"
                aria-label={t("hashtagLabel")}
                className="create-kudos-dialog__hashtag-dropdown"
              >
                {options.map((opt) => {
                  const selected = hashtags.includes(opt.label);
                  const disabled = !selected && atMax;
                  return (
                    <li
                      key={opt.id}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={disabled}
                      className={[
                        "create-kudos-dialog__hashtag-dropdown-row",
                        selected
                          ? "create-kudos-dialog__hashtag-dropdown-row--selected"
                          : "",
                        disabled
                          ? "create-kudos-dialog__hashtag-dropdown-row--disabled"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onMouseDown={
                        disabled ? undefined : () => handleOptionClick(opt.label)
                      }
                    >
                      <span className="create-kudos-dialog__hashtag-dropdown-label">
                        {opt.label}
                      </span>
                      {selected && (
                        <CheckCircle
                          size={24}
                          className="create-kudos-dialog__hashtag-dropdown-check"
                          aria-hidden="true"
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {error && (
        <span className="create-kudos-dialog__error" role="alert">
          {t(error as Parameters<typeof t>[0])}
        </span>
      )}
    </div>
  );
}
