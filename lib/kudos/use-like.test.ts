/**
 * Unit tests for useLike — optimistic heart toggle.
 *
 * Regression: clicking the heart must settle on the authoritative count once
 * (no +1 → −1 → +1 flicker). The bug was the prop-resync effect re-firing when
 * `pending` flipped and clobbering the reconciled count with the stale prop.
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

const { mockToggle } = vi.hoisted(() => ({ mockToggle: vi.fn() }));
vi.mock("@/lib/kudos/actions", () => ({ toggleHeartAction: mockToggle }));

import { useLike } from "@/lib/kudos/use-like";

beforeEach(() => {
  mockToggle.mockReset();
});

describe("useLike", () => {
  it("settles on the authoritative count once — no +1 → −1 → +1 flicker", async () => {
    // Deferred RPC so the optimistic commit (pending=true) and the resolve
    // commit (pending=false) are SEPARATE render cycles — this is what surfaces
    // the clobber where the resync effect re-fires on the pending flip and
    // overwrites the reconciled count with the stale prop (10).
    let resolveRpc!: (v: unknown) => void;
    mockToggle.mockReturnValue(new Promise((r) => { resolveRpc = r; }));

    const { result } = renderHook(() =>
      useLike({ kudosId: "k1", heartCount: 10, likedByMe: false, isMine: false }),
    );

    // Phase 1 — optimistic (+1), RPC still pending.
    await act(async () => {
      result.current.toggle();
    });
    expect(result.current.heartCount).toBe(11);

    // Phase 2 — RPC resolves; count must stay at the authoritative 11.
    await act(async () => {
      resolveRpc({ ok: true, heartCount: 11, liked: true });
      await Promise.resolve();
    });
    expect(result.current.heartCount).toBe(11);
    expect(result.current.liked).toBe(true);
  });

  it("reverts to the previous count when the RPC fails", async () => {
    mockToggle.mockResolvedValue({ ok: false, error: "unknown" });
    const { result } = renderHook(() =>
      useLike({ kudosId: "k1", heartCount: 10, likedByMe: false, isMine: false }),
    );

    await act(async () => {
      await result.current.toggle();
    });

    expect(result.current.heartCount).toBe(10);
    expect(result.current.liked).toBe(false);
  });

  it("applies an external (realtime/parent) count update when idle", async () => {
    const { result, rerender } = renderHook((props) => useLike(props), {
      initialProps: { kudosId: "k1", heartCount: 10, likedByMe: false, isMine: false },
    });

    rerender({ kudosId: "k1", heartCount: 25, likedByMe: false, isMine: false });

    expect(result.current.heartCount).toBe(25);
  });

  it("does nothing for the sender's own kudos (self-like inert)", async () => {
    const { result } = renderHook(() =>
      useLike({ kudosId: "k1", heartCount: 10, likedByMe: false, isMine: true }),
    );

    await act(async () => {
      await result.current.toggle();
    });

    expect(mockToggle).not.toHaveBeenCalled();
    expect(result.current.heartCount).toBe(10);
  });
});
