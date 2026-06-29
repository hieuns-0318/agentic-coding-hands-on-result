/**
 * useClipboard — copies text to clipboard using navigator.clipboard with
 * a document.execCommand fallback for non-HTTPS or legacy contexts.
 *
 * Returns a stable `copy(text)` function. The caller is responsible for
 * firing any toast notification after a successful copy.
 *
 * Client-only (accesses navigator / document).
 */

"use client";

import { useCallback } from "react";

/**
 * @returns copy function — async, resolves silently on success,
 *          logs error on failure. Does NOT throw.
 */
export function useClipboard(): (text: string) => Promise<void> {
  const copy = useCallback(async (text: string): Promise<void> => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        return;
      }

      // Legacy fallback — works in non-HTTPS contexts and older browsers.
      // document.execCommand('copy') is deprecated but still functional.
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "absolute";
      el.style.left = "-9999px";
      el.style.top = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    } catch (err) {
      // Non-fatal: user sees no toast, but the action is silent rather than crashing.
      console.error("[useClipboard] copy failed:", err);
    }
  }, []);

  return copy;
}
