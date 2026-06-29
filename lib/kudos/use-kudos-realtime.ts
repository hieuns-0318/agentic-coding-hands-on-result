"use client";

/**
 * Subscribe to Supabase Realtime postgres_changes on `kudos` (INSERT + UPDATE).
 *
 * - Browser client is created at MODULE level (not in the effect) so a new
 *   WebSocket is not opened per render.
 * - Handlers are kept in a ref so the channel subscribes exactly once and is
 *   not torn down on every render (React 19 strict-mode double-invoke safe via
 *   the removeChannel cleanup).
 */

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

/** A realtime kudos row payload (snake_case DB columns). */
export interface RealtimeKudosRow {
  id: string;
  heart_count: number;
  [key: string]: unknown;
}

export interface KudosRealtimeHandlers {
  /** A new kudos was inserted. */
  onInsert?: (row: RealtimeKudosRow) => void;
  /** An existing kudos changed (e.g. heart_count). */
  onKudosUpdate?: (row: RealtimeKudosRow) => void;
}

export function useKudosRealtime(handlers: KudosRealtimeHandlers): void {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const channel = supabase
      .channel("kudos-board")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "kudos" },
        (payload) => handlersRef.current.onInsert?.(payload.new as RealtimeKudosRow),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "kudos" },
        (payload) => handlersRef.current.onKudosUpdate?.(payload.new as RealtimeKudosRow),
      )
      .subscribe();

    return () => {
      // CRITICAL: prevents channel leak on unmount + HMR / strict-mode re-run.
      supabase.removeChannel(channel);
    };
  }, []);
}
