"use client";

// ============================================================
// LanguageSwitcher — login page header (node I662:14391;186:1696)
// Design values sourced from MoMorph screen GzbNeVGJHz (fileKey 9ypp4enmFmdK3YAFJLIu6C)
// Button node I662:14391;186:1696;186:1821:
//   width:108px  height:56px  padding:16px  border-radius:4px
//   gap:2px between inner frame (53px) and chevron (24px)
// VN text node I662:14391;186:1696;186:1821;186:1439:
//   Montserrat 700 16px/24px #FFFFFF letter-spacing:0.15px
// ============================================================

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { setLocale } from "@/lib/i18n/locale-actions";
import type { Locale } from "@/lib/i18n/config";

const LANGUAGES = [
  { code: "vi" as Locale, short: "VN", flagSrc: "/login/flag-vn.svg" },
  { code: "en" as Locale, short: "EN", flagSrc: "/login/flag-en.svg" },
] as const;

interface LanguageSwitcherProps {
  currentLocale: string;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const t = useTranslations("Common");
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const switchingRef = useRef(false);

  // Return focus to the trigger after a locale switch completes (the button is
  // disabled during the transition, which drops focus to <body>).
  useEffect(() => {
    if (!isPending && switchingRef.current) {
      switchingRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isPending]);

  // Close on outside click or Escape
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const current = LANGUAGES.find((l) => l.code === currentLocale) ?? LANGUAGES[0];

  function handleSelect(code: Locale) {
    setOpen(false);
    switchingRef.current = true;
    startTransition(() => {
      setLocale(code);
    });
  }

  return (
    <div ref={containerRef} className="login-lang-switcher relative">
      {/* Trigger button — node I662:14391;186:1696;186:1821 */}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? "login-lang-listbox" : undefined}
        aria-label={t("selectLanguage")}
        disabled={isPending}
        onClick={() => setOpen((v) => !v)}
        className="login-lang-btn flex items-center justify-between gap-0.5 px-4 rounded-[4px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
        style={{ width: 108, height: 56 }}
      >
        {/* Flag + code row — node I662:14391;186:1696;186:1821;186:1937 (53×24px, gap:4px) */}
        <span className="flex items-center gap-1" style={{ width: 53, height: 24 }}>
          <Image
            src={current.flagSrc}
            alt={current.short}
            width={24}
            height={24}
            className="rounded-full shrink-0"
          />
          {/* Short code text — Montserrat 700 16px/24px #FFFFFF letter-spacing:0.15px */}
          <span
            className="font-montserrat font-bold text-white"
            style={{ fontSize: 16, lineHeight: "24px", letterSpacing: "0.15px" }}
          >
            {current.short}
          </span>
        </span>

        {/* Chevron — node I662:14391;186:1696;186:1821;186:1441 (24×24px) */}
        <Image
          src="/login/icon-chevron-down.svg"
          alt=""
          width={24}
          height={24}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown — options list */}
      {open && (
        <ul
          id="login-lang-listbox"
          role="listbox"
          aria-label={t("selectLanguage")}
          className="login-lang-dropdown absolute right-0 top-full mt-1 rounded-[4px] overflow-hidden z-50 min-w-full"
        >
          {LANGUAGES.map((lang) => (
            <li
              key={lang.code}
              role="option"
              aria-selected={lang.code === currentLocale}
              tabIndex={0}
              onClick={() => handleSelect(lang.code)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleSelect(lang.code);
                }
              }}
              className="login-lang-option flex items-center gap-2 px-4 py-2 cursor-pointer"
            >
              <Image
                src={lang.flagSrc}
                alt={lang.short}
                width={20}
                height={20}
                className="rounded-full"
              />
              <span
                className="font-montserrat font-bold text-white"
                style={{ fontSize: 14, lineHeight: "20px" }}
              >
                {lang.short}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
