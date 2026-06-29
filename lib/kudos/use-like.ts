"use client";

/**
 * Optimistic like/unlike hook for a single kudos card.
 *
 * Flow: toggle icon + count immediately → call toggleHeartAction → reconcile
 * with the authoritative count returned by the RPC → revert on failure. The
 * realtime UPDATE event (via useKudosRealtime → setHeartCount) later corrects
 * the count for concurrent hearts from other users. The sender's own kudos is
 * inert (no call) since self-like is forbidden.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { toggleHeartAction } from "./actions";

export interface UseLikeInit {
  kudosId: string;
  heartCount: number;
  likedByMe: boolean;
  isMine: boolean;
}

export function useLike(init: UseLikeInit) {
  const [heartCount, setHeartCount] = useState(init.heartCount);
  const [liked, setLiked] = useState(init.likedByMe);
  const [pending, setPending] = useState(false);
  // Tracked via ref (not effect deps) so the sync effect below does NOT re-fire
  // when `pending` flips — re-firing on the flip would overwrite the freshly
  // reconciled count with the stale prop (the +1 → −1 → +1 flicker).
  const pendingRef = useRef(false);

  // Apply EXTERNAL authoritative updates only (realtime / parent prop change).
  // Runs only when init.heartCount / init.likedByMe actually change, and never
  // while a toggle is in-flight.
  useEffect(() => {
    if (pendingRef.current) return;
    setHeartCount(init.heartCount);
    setLiked(init.likedByMe);
  }, [init.heartCount, init.likedByMe]);

  const toggle = useCallback(async () => {
    if (init.isMine || pendingRef.current) return;

    const prevLiked = liked;
    const prevCount = heartCount;
    const nextLiked = !prevLiked;

    // 1. optimistic
    setLiked(nextLiked);
    setHeartCount(prevCount + (nextLiked ? 1 : -1));
    pendingRef.current = true;
    setPending(true);

    // 2. persist
    const res = await toggleHeartAction(init.kudosId);
    pendingRef.current = false;
    setPending(false);

    // 3. revert on failure
    if (!res.ok) {
      setLiked(prevLiked);
      setHeartCount(prevCount);
      return;
    }
    // 4. reconcile with authoritative values
    if (typeof res.heartCount === "number") setHeartCount(res.heartCount);
    if (typeof res.liked === "boolean") setLiked(res.liked);
  }, [init.isMine, init.kudosId, liked, heartCount]);

  return { heartCount, liked, pending, toggle, setHeartCount };
}
