// @vitest-environment jsdom
/**
 * Unit tests for PrelaunchCountdown — the prelaunch-phase countdown island at `/`.
 *
 * Behavior:
 * - null initial (pre-hydration) → neutral div, no CountdownTimer (SSR-safe).
 * - active (future targetMs) → renders CountdownTimer; does NOT refresh.
 * - done (past targetMs) → calls router.refresh() once; no CountdownTimer.
 * - NaN targetMs → treated as done → calls router.refresh().
 *
 * Mirrors the lightweight pattern in components/home/home-countdown.test.tsx
 * (mock deps + render + waitFor) to stay memory-cheap under jsdom/React 19.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

// IMPORTANT: useRouter must return a STABLE object reference. The component's
// effect deps include `router`; a fresh object per render would re-run the
// effect every render → setRemainingre-render loop → OOM. Mirror Next's real
// stable-reference behavior.
const { mockRefresh, mockRouter } = vi.hoisted(() => {
  const refresh = vi.fn();
  return { mockRefresh: refresh, mockRouter: { refresh } };
});
vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

// Marker for the (otherwise CSS/font-heavy) CountdownTimer — keeps the test light.
vi.mock("./countdown-timer", () => ({
  CountdownTimer: ({
    days,
    hours,
    minutes,
  }: {
    days: number;
    hours: number;
    minutes: number;
  }) => (
    <div data-testid="countdown-timer">{`${days}:${hours}:${minutes}`}</div>
  ),
}));

// Mirror the real lib/countdown.getRemaining behavior (done when NaN or past).
vi.mock("@/lib/countdown", () => ({
  getRemaining: vi.fn((targetMs: number, nowMs: number) => {
    if (!Number.isFinite(targetMs)) {
      return { days: 0, hours: 0, minutes: 0, done: true };
    }
    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) return { days: 0, hours: 0, minutes: 0, done: true };
    const totalMinutes = Math.floor(diffMs / 60000);
    return {
      days: Math.floor(totalMinutes / 1440),
      hours: Math.floor(totalMinutes / 60) % 24,
      minutes: totalMinutes % 60,
      done: false,
    };
  }),
}));

import { PrelaunchCountdown } from "./prelaunch-countdown";

describe("PrelaunchCountdown", () => {
  beforeEach(() => {
    mockRefresh.mockClear();
  });

  it("renders the CountdownTimer when active (future target) and does not refresh", async () => {
    const future = Date.now() + 2 * 24 * 60 * 60 * 1000; // +2 days
    render(<PrelaunchCountdown targetMs={future} />);

    await waitFor(
      () => expect(screen.getByTestId("countdown-timer")).toBeInTheDocument(),
      { timeout: 2000 },
    );
    expect(mockRefresh).not.toHaveBeenCalled();
  });

  it("calls router.refresh() and shows no timer when done (past target)", async () => {
    const past = Date.now() - 1000;
    render(<PrelaunchCountdown targetMs={past} />);

    await waitFor(() => expect(mockRefresh).toHaveBeenCalled(), {
      timeout: 2000,
    });
    expect(screen.queryByTestId("countdown-timer")).not.toBeInTheDocument();
  });

  it("treats NaN target as done → calls router.refresh(), no timer", async () => {
    render(<PrelaunchCountdown targetMs={NaN} />);

    await waitFor(() => expect(mockRefresh).toHaveBeenCalled(), {
      timeout: 2000,
    });
    expect(screen.queryByTestId("countdown-timer")).not.toBeInTheDocument();
  });
});
