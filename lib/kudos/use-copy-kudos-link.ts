"use client";

/**
 * useCopyKudosLink — shared "Copy Link" behavior for kudos cards.
 *
 * Copies the kudos permalink (`<origin>/kudos#<id>`) to the clipboard and fires
 * the confirmation toast. Used by BOTH the feed and the highlight carousel so
 * the two variants can't drift (the highlight variant previously had no copy
 * handler, making its button a no-op).
 */

import { useCallback } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useClipboard } from "./use-clipboard";

export function useCopyKudosLink(): (kudosId: string) => void {
  const t = useTranslations("Kudos");
  const copy = useClipboard();

  return useCallback(
    (kudosId: string) => {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = `${origin}/kudos#${kudosId}`;
      copy(url).then(() => {
        toast(t("copyToast"));
      });
    },
    [copy, t],
  );
}
