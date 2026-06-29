"use client";

// Keeps the root <html lang> attribute in sync with the active locale.
// In cookie mode (no i18n routing) the root <html> is rendered statically as
// lang="vi"; this effect updates it client-side when the locale changes so the
// document language is correct for assistive tech (WCAG 3.1.1 Language of Page).

import { useEffect } from "react";
import { useLocale } from "next-intl";

export function HtmlLangSync() {
  const locale = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
