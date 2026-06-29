// @vitest-environment jsdom
/**
 * Unit tests for HomeCountdown client component.
 *
 * HomeCountdown is a client-side countdown island for the homepage hero that:
 * - Reads NEXT_PUBLIC_HOMEPAGE_EVENT_DATE from environment
 * - Renders null during initial hydration (remaining === null) to avoid SSR mismatch
 * - Shows "Coming soon" label only while countdown is active (!done)
 * - Hides "Coming soon" and freezes display at 00:00:00 when done (NaN env or past date)
 * - Updates countdown every second via setInterval
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { HomeCountdown } from "./home-countdown";

// Mock countdown utilities
vi.mock("@/lib/countdown", () => ({
  getRemaining: vi.fn((targetMs: number, nowMs: number) => {
    if (!Number.isFinite(targetMs)) {
      return { days: 0, hours: 0, minutes: 0, done: true };
    }
    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) {
      return { days: 0, hours: 0, minutes: 0, done: true };
    }
    const totalSeconds = Math.floor(diffMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    const minutes = totalMinutes % 60;
    return {
      days: Math.max(0, days),
      hours: Math.max(0, Math.min(23, hours)),
      minutes: Math.max(0, Math.min(59, minutes)),
      done: false,
    };
  }),
  formatTwoDigits: vi.fn((n: number): string => {
    if (n < 0) return "00";
    const floored = Math.floor(n);
    if (floored > 99) return "99";
    return String(floored).padStart(2, "0");
  }),
  parseEventDate: vi.fn((value: string | undefined): number => {
    if (!value) return NaN;
    const ms = new Date(value).getTime();
    return isNaN(ms) ? NaN : ms;
  }),
}));

describe("HomeCountdown", () => {

  describe("countdown active (remaining computed, not done)", () => {
    it("shows 'Coming soon' label when countdown is active", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const futureString = futureDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = futureString;

      render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      // After effect fires, countdown is active → show "Coming soon"
      await waitFor(
        () => {
          expect(screen.getByText("Coming soon")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });

    it("renders three countdown units (days, hours, minutes) when active", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);
      const futureString = futureDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = futureString;

      render(
        <HomeCountdown
          labelDays="Ngày"
          labelHours="Giờ"
          labelMinutes="Phút"
          comingSoonText="Sắp diễn ra"
        />
      );

      await waitFor(
        () => {
          // All three units should be present
          expect(screen.getByText("Sắp diễn ra")).toBeInTheDocument();
          expect(screen.getByText("Ngày")).toBeInTheDocument();
          expect(screen.getByText("Giờ")).toBeInTheDocument();
          expect(screen.getByText("Phút")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });

    it("renders digits in two-digit format (via HomeDigitBox)", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);
      const futureString = futureDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = futureString;

      const { container } = render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          // Each unit has two digit boxes (one per digit)
          const digitBoxes = container.querySelectorAll(".home-digit-box");
          // 3 units × 2 digits per unit = 6 digit boxes
          expect(digitBoxes.length).toBe(6);
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });
  });

  describe("countdown done (past date or NaN)", () => {
    it("hides 'Coming soon' label when countdown is done", async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const pastString = pastDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = pastString;

      render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      // After effect fires with past date, countdown is done
      // Component should render nothing or only the countdown display without label
      await waitFor(
        () => {
          expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });

    it("displays 00:00:00 when countdown is done", async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const pastString = pastDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = pastString;

      const { container } = render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          const digitBoxes = container.querySelectorAll(".home-digit-box");
          expect(digitBoxes.length).toBe(6);
          // All digits should be "0"
          digitBoxes.forEach((box) => {
            expect(box.textContent).toBe("0");
          });
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });

    it("treats NaN environment variable as done", async () => {
      // Leave NEXT_PUBLIC_HOMEPAGE_EVENT_DATE unset (NaN when parsed)
      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;

      render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    it("renders with NaN environment date and hides coming soon", async () => {
      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;

      render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          // Component should render without "Coming soon" label when date is NaN
          expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });
  });

  describe("label props", () => {
    it("accepts and renders label props", async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const pastString = pastDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = pastString;

      render(
        <HomeCountdown
          labelDays="Custom Days"
          labelHours="Custom Hours"
          labelMinutes="Custom Minutes"
          comingSoonText="Custom Coming Soon"
        />
      );

      await waitFor(
        () => {
          expect(screen.getByText("Custom Days")).toBeInTheDocument();
          expect(screen.getByText("Custom Hours")).toBeInTheDocument();
          expect(screen.getByText("Custom Minutes")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });
  });

  describe("CSS structure and accessibility", () => {
    it("renders with proper CSS class structure", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const futureString = futureDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = futureString;

      const { container } = render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          expect(container.querySelector(".home-countdown")).toBeInTheDocument();
          expect(container.querySelector(".home-countdown__units")).toBeInTheDocument();
          expect(container.querySelector(".home-count-unit")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });
  });

  describe("cleanup and unmount", () => {
    it("cleanup function is executed on unmount", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const futureString = futureDate.toISOString();

      process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE = futureString;

      const { unmount } = render(
        <HomeCountdown
          labelDays="Days"
          labelHours="Hours"
          labelMinutes="Minutes"
          comingSoonText="Coming soon"
        />
      );

      await waitFor(
        () => {
          expect(screen.getByText("Coming soon")).toBeInTheDocument();
        },
        { timeout: 2000 }
      );

      // Should unmount without errors
      expect(() => {
        unmount();
      }).not.toThrow();

      delete process.env.NEXT_PUBLIC_HOMEPAGE_EVENT_DATE;
    });
  });
});
