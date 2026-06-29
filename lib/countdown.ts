/**
 * Pure countdown utility functions — no framework dependencies.
 * All validation/clamping logic lives here; components stay thin.
 */

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  done: boolean;
}

/**
 * Compute remaining days / hours / minutes from now to targetMs.
 * - When targetMs is missing/invalid (NaN/Infinity): all zeros, done=true (fail-safe).
 * - When targetMs <= nowMs (countdown done / in the past): all zeros, done=true.
 * - hours clamps to 00–23, minutes clamps to 00–59.
 * - Negative values are treated as 0.
 */
export function getRemaining(targetMs: number, nowMs: number): Remaining {
  // Non-finite target (e.g. parseEventDate returned NaN) → treat as done/past.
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

  const hours = totalHours % 24; // 0–23
  const minutes = totalMinutes % 60; // 0–59

  return {
    days: Math.max(0, days),
    hours: Math.max(0, Math.min(23, hours)),
    minutes: Math.max(0, Math.min(59, minutes)),
    done: false,
  };
}

/**
 * Format a non-negative integer as a 2-digit string with leading zero.
 * Negative values clamp to "00"; values above 99 cap at "99" (the max a
 * 2-digit tile can show) rather than wrapping to "00" — a meaningful ceiling
 * instead of a misleading zero when e.g. a countdown is 100+ days out.
 * Examples: 0→"00", 5→"05", 23→"23", -1→"00", 100→"99"
 */
export function formatTwoDigits(n: number): string {
  if (n < 0) return "00";
  const floored = Math.floor(n);
  if (floored > 99) return "99";
  return String(floored).padStart(2, "0");
}

/**
 * Parse an ISO 8601 datetime string and return its epoch milliseconds.
 * Returns NaN if the string is missing or unparseable.
 */
export function parseEventDate(value: string | undefined): number {
  if (!value) return NaN;
  const ms = new Date(value).getTime();
  return isNaN(ms) ? NaN : ms;
}

/**
 * Format an ISO 8601 datetime's DATE part as "DD/MM/YYYY" for display.
 * Reads the calendar date directly from the string (not via `new Date`) so the
 * shown day matches the date as authored, regardless of the runtime timezone.
 * Returns "" if the value is missing or not a parseable ISO date.
 * Calendar validity is not enforced — out-of-range digits (e.g. "2025-13-45")
 * are passed through as authored rather than rejected.
 * Examples: "2025-12-26T18:30:00+07:00" → "26/12/2025"
 */
export function formatEventDate(value: string | undefined): string {
  if (!value) return "";
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "";
  const [, year, month, day] = m;
  return `${day}/${month}/${year}`;
}
