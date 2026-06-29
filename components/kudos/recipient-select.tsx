/**
 * RecipientSelect — "Người nhận" field.
 *
 * Search input with dropdown autocomplete.
 * Props:
 *   value          — currently selected member or null
 *   onChange       — called when member is selected or cleared
 *   searchMembers  — async search fn (defaults to mock filter from MEMBERS)
 *   error          — validation error message key (e.g. "errRequired")
 *
 * Design: MoMorph node mms_B_Chọn người nhận (ihQ26W78P2)
 *   Input: border 1px #998C5F, bg #FFF, radius 8px, padding 16px 24px
 *   Label: Montserrat 700 22px, color #00101A, required asterisk red #CF1322
 */

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronDown, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { MEMBERS } from "@/lib/kudos/mock-data";
import type { Member } from "@/lib/kudos/types";

async function defaultSearchMembers(query: string): Promise<Member[]> {
  const q = query.toLowerCase();
  return MEMBERS.filter((m) => m.name.toLowerCase().includes(q));
}

interface RecipientSelectProps {
  value: Member | null;
  onChange: (member: Member | null) => void;
  searchMembers?: (query: string) => Promise<Member[]>;
  error?: string;
}

export function RecipientSelect({
  value,
  onChange,
  searchMembers = defaultSearchMembers,
  error,
}: RecipientSelectProps) {
  const t = useTranslations("CreateKudos");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Member[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const res = await searchMembers(q);
        setResults(res);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [searchMembers]
  );

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      doSearch(query);
    }, 150);
    return () => clearTimeout(timer);
  }, [query, open, doSearch]);

  useEffect(() => {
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
  }, []);

  function handleOpen() {
    setOpen(true);
    doSearch(query);
    inputRef.current?.focus();
  }

  function handleSelect(member: Member) {
    onChange(member);
    setOpen(false);
    setQuery("");
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(null);
    setQuery("");
    setOpen(false);
  }

  const inputId = "recipient-select-input";

  return (
    <div className="create-kudos-dialog__field-group">
      <div className="create-kudos-dialog__field-row">
      <label className="create-kudos-dialog__label" htmlFor={inputId}>
        {t("recipientLabel")}
        <span className="create-kudos-dialog__required" aria-hidden="true">
          *
        </span>
      </label>

      <div className="create-kudos-dialog__recipient-wrap" ref={containerRef}>
        {value ? (
          /* Selected member chip */
          <div className="create-kudos-dialog__recipient-chip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.avatarUrl}
              alt=""
              width={24}
              height={24}
              className="create-kudos-dialog__recipient-chip-avatar"
            />
            <span className="create-kudos-dialog__recipient-chip-name">
              {value.name}
            </span>
            <button
              type="button"
              className="create-kudos-dialog__recipient-chip-clear"
              onClick={handleClear}
              aria-label={`Xóa ${value.name}`}
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div
            className="create-kudos-dialog__input-row"
            onClick={handleOpen}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls="recipient-listbox"
          >
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={handleOpen}
              placeholder={t("recipientPlaceholder")}
              className="create-kudos-dialog__input"
              aria-autocomplete="list"
              aria-controls="recipient-listbox"
              autoComplete="off"
            />
            <ChevronDown
              size={24}
              className="create-kudos-dialog__input-icon"
              aria-hidden="true"
            />
          </div>
        )}

        {open && !value && (
          <ul
            id="recipient-listbox"
            role="listbox"
            aria-label={t("recipientLabel")}
            className="create-kudos-dialog__dropdown"
          >
            {loading ? (
              <li className="create-kudos-dialog__dropdown-empty">…</li>
            ) : results.length === 0 ? (
              <li className="create-kudos-dialog__dropdown-empty">
                {t("recipientEmpty")}
              </li>
            ) : (
              results.map((m) => (
                <li
                  key={m.id}
                  role="option"
                  aria-selected={false}
                  className="create-kudos-dialog__dropdown-item"
                  onMouseDown={() => handleSelect(m)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.avatarUrl}
                    alt=""
                    width={24}
                    height={24}
                    className="create-kudos-dialog__dropdown-avatar"
                  />
                  <span>{m.name}</span>
                </li>
              ))
            )}
          </ul>
        )}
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
