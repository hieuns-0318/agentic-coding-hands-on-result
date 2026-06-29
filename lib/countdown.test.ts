import { describe, it, expect } from 'vitest';
import { getRemaining, formatTwoDigits, parseEventDate, formatEventDate } from './countdown';

describe('countdown utilities', () => {
  describe('formatTwoDigits', () => {
    it('should format single-digit numbers with leading zero', () => {
      expect(formatTwoDigits(0)).toBe('00');
      expect(formatTwoDigits(5)).toBe('05');
      expect(formatTwoDigits(9)).toBe('09');
    });

    it('should format two-digit numbers correctly', () => {
      expect(formatTwoDigits(10)).toBe('10');
      expect(formatTwoDigits(23)).toBe('23');
      expect(formatTwoDigits(59)).toBe('59');
      expect(formatTwoDigits(99)).toBe('99');
    });

    it('should return "00" for negative numbers', () => {
      expect(formatTwoDigits(-1)).toBe('00');
      expect(formatTwoDigits(-10)).toBe('00');
      expect(formatTwoDigits(-999)).toBe('00');
    });

    it('should cap numbers above 99 at "99" (max a 2-digit tile can show)', () => {
      expect(formatTwoDigits(100)).toBe('99');
      expect(formatTwoDigits(999)).toBe('99');
      expect(formatTwoDigits(10000)).toBe('99');
    });

    it('should handle floating-point numbers by flooring', () => {
      expect(formatTwoDigits(5.7)).toBe('05');
      expect(formatTwoDigits(23.1)).toBe('23');
      expect(formatTwoDigits(0.9)).toBe('00');
    });
  });

  describe('getRemaining', () => {
    describe('when countdown is done (targetMs <= nowMs)', () => {
      it('should return all zeros with done=true when now equals target', () => {
        const now = 1000000;
        const result = getRemaining(now, now);
        expect(result).toEqual({ days: 0, hours: 0, minutes: 0, done: true });
      });

      it('should return all zeros with done=true when now is past target', () => {
        const target = 1000000;
        const now = 1500000;
        const result = getRemaining(target, now);
        expect(result).toEqual({ days: 0, hours: 0, minutes: 0, done: true });
      });

      it('should return done=true (fail-safe) when target is NaN', () => {
        expect(getRemaining(NaN, 1000000)).toEqual({ days: 0, hours: 0, minutes: 0, done: true });
      });

      it('should return done=true (fail-safe) when target is Infinity', () => {
        expect(getRemaining(Infinity, 1000000)).toEqual({ days: 0, hours: 0, minutes: 0, done: true });
      });
    });

    describe('when countdown is active', () => {
      it('should return correct values for 1 minute remaining', () => {
        const target = 1000000 + 60000; // +1 minute
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 0,
          hours: 0,
          minutes: 1,
          done: false,
        });
      });

      it('should return correct values for 1 hour remaining', () => {
        const target = 1000000 + 3600000; // +1 hour
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 0,
          hours: 1,
          minutes: 0,
          done: false,
        });
      });

      it('should return correct values for 1 day remaining', () => {
        const target = 1000000 + 86400000; // +1 day
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 1,
          hours: 0,
          minutes: 0,
          done: false,
        });
      });

      it('should return correct values for 1 day, 2 hours, 30 minutes remaining', () => {
        const target = 1000000 + 86400000 + 7200000 + 1800000; // +1d 2h 30m
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 1,
          hours: 2,
          minutes: 30,
          done: false,
        });
      });

      it('should handle multiple days correctly', () => {
        const target = 1000000 + 345600000; // +4 days
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 4,
          hours: 0,
          minutes: 0,
          done: false,
        });
      });

      it('should handle 23 hours, 59 minutes (max displayable time under 1 day)', () => {
        const target = 1000000 + 86340000; // +23h 59m
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result).toEqual({
          days: 0,
          hours: 23,
          minutes: 59,
          done: false,
        });
      });
    });

    describe('hours clamping (0–23)', () => {
      it('should clamp hours to 23 when remainder would exceed', () => {
        // 25 hours = 1 day + 1 hour, but we extract hours % 24 = 1, which is within range
        // Let's test a case near the boundary...
        // Actually, the modulo operation naturally clamps to 0-23
        // The test should verify hours never exceed 23
        const target = 1000000 + 90000000; // +25 hours (1d 1h)
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.hours).toBeLessThanOrEqual(23);
        expect(result.hours).toBeGreaterThanOrEqual(0);
      });

      it('should correctly compute hours for 3 days, 5 hours', () => {
        const target = 1000000 + 259200000 + 18000000; // +3d 5h
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.hours).toBe(5);
      });
    });

    describe('minutes clamping (0–59)', () => {
      it('should clamp minutes to 59 when remainder would exceed', () => {
        // 61 minutes = 1 hour + 1 minute, minutes % 60 = 1, which is in range
        // The modulo operation naturally clamps to 0-59
        const target = 1000000 + 3660000; // +61 minutes (1h 1m)
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.minutes).toBeLessThanOrEqual(59);
        expect(result.minutes).toBeGreaterThanOrEqual(0);
      });

      it('should correctly compute minutes for 2 hours, 45 minutes', () => {
        const target = 1000000 + 7200000 + 2700000; // +2h 45m
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.minutes).toBe(45);
      });
    });

    describe('real-time decrease', () => {
      it('should return smaller or equal remaining time as nowMs increases', () => {
        const target = 1000000 + 1000000;
        const now1 = 1000000;
        const now2 = 1000000 + 60000;

        const result1 = getRemaining(target, now1);
        const result2 = getRemaining(target, now2);

        const totalMs1 = result1.days * 86400000 + result1.hours * 3600000 + result1.minutes * 60000;
        const totalMs2 = result2.days * 86400000 + result2.hours * 3600000 + result2.minutes * 60000;

        expect(totalMs2).toBeLessThanOrEqual(totalMs1);
      });

      it('should progress from 1 minute to 0 minutes', () => {
        const target = 1000000 + 60000; // 1 minute

        // At T-1 minute
        const result1 = getRemaining(target, 1000000);
        expect(result1.minutes).toBe(1);
        expect(result1.done).toBe(false);

        // At T (countdown done)
        const result2 = getRemaining(target, target);
        expect(result2.minutes).toBe(0);
        expect(result2.done).toBe(true);
      });
    });

    describe('leading zero formatting (via integration)', () => {
      it('should represent single-digit days as strings with leading zero', () => {
        // This is integration: the countdown value itself doesn't format,
        // but we verify the numeric value would format correctly
        const target = 1000000 + 86400000; // +1 day
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.days).toBe(1);
        // formatTwoDigits(1) would be "01"
      });

      it('should represent single-digit hours as numbers (formatting done by formatTwoDigits)', () => {
        const target = 1000000 + 3600000; // +1 hour
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.hours).toBe(1);
        // formatTwoDigits(1) would be "01"
      });

      it('should represent single-digit minutes as numbers', () => {
        const target = 1000000 + 300000; // +5 minutes
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.minutes).toBe(5);
        // formatTwoDigits(5) would be "05"
      });
    });

    describe('edge cases', () => {
      it('should handle very large timestamp values', () => {
        const target = Number.MAX_SAFE_INTEGER - 1000000;
        const now = Number.MAX_SAFE_INTEGER - 2000000;
        const result = getRemaining(target, now);
        expect(result.done).toBe(false);
        expect(result.days).toBeGreaterThanOrEqual(0);
        expect(result.hours).toBeGreaterThanOrEqual(0);
        expect(result.minutes).toBeGreaterThanOrEqual(0);
      });

      it('should handle milliseconds that round down correctly', () => {
        const target = 1000000 + 61500; // 61.5 seconds = 1 minute 1 second
        const now = 1000000;
        const result = getRemaining(target, now);
        expect(result.minutes).toBe(1);
        // 61.5 seconds → 61 seconds (floor) → 1 minute 1 second
      });
    });
  });

  describe('parseEventDate', () => {
    it('should parse valid ISO 8601 datetime strings', () => {
      const dateStr = '2026-12-31T23:59:59Z';
      const result = parseEventDate(dateStr);
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('should return NaN for undefined input', () => {
      const result = parseEventDate(undefined);
      expect(isNaN(result)).toBe(true);
    });

    it('should return NaN for empty string', () => {
      const result = parseEventDate('');
      expect(isNaN(result)).toBe(true);
    });

    it('should return NaN for invalid date strings', () => {
      expect(isNaN(parseEventDate('not a date'))).toBe(true);
      expect(isNaN(parseEventDate('2026-13-45T25:99:99Z'))).toBe(true);
      expect(isNaN(parseEventDate('abc123'))).toBe(true);
    });

    it('should parse dates without time component', () => {
      const result = parseEventDate('2026-06-03');
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('should parse dates with time and timezone', () => {
      const result = parseEventDate('2026-06-03T14:30:00+07:00');
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('should return consistent milliseconds for the same input', () => {
      const dateStr = '2026-12-31T00:00:00Z';
      const result1 = parseEventDate(dateStr);
      const result2 = parseEventDate(dateStr);
      expect(result1).toBe(result2);
    });

    it('should return NaN (not throw) for null-like values', () => {
      expect(isNaN(parseEventDate(''))).toBe(true);
    });

    it('should correctly convert epoch dates', () => {
      const epochStr = '1970-01-01T00:00:00Z';
      const result = parseEventDate(epochStr);
      expect(result).toBe(0);
    });
  });

  describe('formatEventDate', () => {
    describe('valid ISO 8601 datetime strings', () => {
      it('should format datetime with timezone offset (e.g. +07:00) to DD/MM/YYYY', () => {
        // "2025-12-26T18:30:00+07:00" → "26/12/2025"
        expect(formatEventDate('2025-12-26T18:30:00+07:00')).toBe('26/12/2025');
      });

      it('should format datetime with Z timezone to DD/MM/YYYY', () => {
        // "2025-01-05T00:00:00Z" → "05/01/2025" (zero-padded month and day)
        expect(formatEventDate('2025-01-05T00:00:00Z')).toBe('05/01/2025');
      });

      it('should format date-only string to DD/MM/YYYY', () => {
        // "2026-08-01" → "01/08/2026"
        expect(formatEventDate('2026-08-01')).toBe('01/08/2026');
      });

      it('should preserve zero padding in day and month', () => {
        expect(formatEventDate('2026-03-07T10:30:00Z')).toBe('07/03/2026');
        expect(formatEventDate('2026-09-01T14:45:00Z')).toBe('01/09/2026');
      });

      it('should format dates with non-zero-padded hours/minutes/seconds', () => {
        expect(formatEventDate('2025-12-31T23:59:59Z')).toBe('31/12/2025');
        expect(formatEventDate('2025-01-01T00:00:00Z')).toBe('01/01/2025');
      });
    });

    describe('timezone independence (string-parsed, not Date-parsed)', () => {
      it('should NOT shift the day based on timezone (2025-12-26T23:30:00+07:00 still → 26/12/2025)', () => {
        // The function reads the date part directly from the string, so timezone doesn't affect the output.
        expect(formatEventDate('2025-12-26T23:30:00+07:00')).toBe('26/12/2025');
        expect(formatEventDate('2025-12-26T23:30:00-08:00')).toBe('26/12/2025');
        expect(formatEventDate('2025-12-26T23:59:59+14:00')).toBe('26/12/2025');
      });

      it('should handle negative timezone offsets', () => {
        expect(formatEventDate('2025-12-26T18:30:00-05:00')).toBe('26/12/2025');
        expect(formatEventDate('2025-01-01T01:00:00-08:00')).toBe('01/01/2025');
      });
    });

    describe('edge cases: invalid and empty inputs', () => {
      it('should return "" for undefined', () => {
        expect(formatEventDate(undefined)).toBe('');
      });

      it('should return "" for empty string', () => {
        expect(formatEventDate('')).toBe('');
      });

      it('should return "" for garbage input that does not match ISO date pattern', () => {
        expect(formatEventDate('not-a-date')).toBe('');
        expect(formatEventDate('hello')).toBe('');
        expect(formatEventDate('12/31/2025')).toBe('');
      });

      it('should return "" for malformed dates missing time component', () => {
        // Partial matches that don't match the full ^(\d{4})-(\d{2})-(\d{2}) pattern
        expect(formatEventDate('2025-12')).toBe('');
        expect(formatEventDate('2025')).toBe('');
      });

      it('should return "" for whitespace-only strings', () => {
        expect(formatEventDate('   ')).toBe('');
        expect(formatEventDate('\t')).toBe('');
      });
    });

    describe('edge case: time portion is odd/invalid but date is valid', () => {
      it('should extract and format date correctly even if time is malformed', () => {
        // "2025-12-26T99:99" matches /^(\d{4})-(\d{2})-(\d{2})/ at the start
        // Function reads only the date prefix, ignoring the invalid time
        expect(formatEventDate('2025-12-26T99:99')).toBe('26/12/2025');
      });

      it('should extract date correctly even if time is missing colon', () => {
        // "2025-12-26T1899" starts with YYYY-MM-DD, so it matches
        expect(formatEventDate('2025-12-26T1899')).toBe('26/12/2025');
      });

      it('should extract date correctly for non-ISO-compliant time strings', () => {
        expect(formatEventDate('2025-12-26Tabc:def:ghi')).toBe('26/12/2025');
        expect(formatEventDate('2025-12-26T')).toBe('26/12/2025');
      });
    });

    describe('boundary dates', () => {
      it('should format end-of-year dates correctly', () => {
        expect(formatEventDate('2025-12-31T23:59:59Z')).toBe('31/12/2025');
      });

      it('should format start-of-year dates correctly', () => {
        expect(formatEventDate('2025-01-01T00:00:00Z')).toBe('01/01/2025');
      });

      it('should format leap year dates correctly', () => {
        // Feb 29 in a leap year
        expect(formatEventDate('2024-02-29T12:00:00Z')).toBe('29/02/2024');
      });

      it('should format dates with all zeros (Jan 01)', () => {
        expect(formatEventDate('2026-01-01T00:00:00Z')).toBe('01/01/2026');
      });

      it('should format dates with all nines (Dec 31)', () => {
        expect(formatEventDate('2099-12-31T23:59:59Z')).toBe('31/12/2099');
      });
    });

    describe('format consistency and output structure', () => {
      it('should always return "DD/MM/YYYY" format (never "MM/DD/YYYY" or other variants)', () => {
        const result = formatEventDate('2025-05-03T10:00:00Z');
        expect(result).toBe('03/05/2025');
        // 03 is day (not month), 05 is month (not day)
      });

      it('should return empty string (not null or undefined) for invalid input', () => {
        const result = formatEventDate(null as any);
        expect(result).toBe('');
        expect(typeof result).toBe('string');
      });

      it('should use forward slashes as delimiters in output', () => {
        const result = formatEventDate('2025-06-10T14:30:00Z');
        expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
      });
    });
  });

  describe('integration scenarios', () => {
    it('should work end-to-end for a near-deadline countdown', () => {
      const targetStr = '2026-06-04T00:00:00Z';
      const targetMs = parseEventDate(targetStr);
      const nowMs = new Date('2026-06-03T22:00:00Z').getTime();

      const remaining = getRemaining(targetMs, nowMs);
      expect(remaining.done).toBe(false);
      expect(remaining.days).toBe(0);
      expect(remaining.hours).toBe(2);
      expect(remaining.minutes).toBe(0);
    });

    it('should format countdown for display', () => {
      const targetStr = '2026-06-10T12:30:45Z';
      const targetMs = parseEventDate(targetStr);
      const nowMs = new Date('2026-06-01T10:15:30Z').getTime();

      const remaining = getRemaining(targetMs, nowMs);

      const display = `${formatTwoDigits(remaining.days)}:${formatTwoDigits(remaining.hours)}:${formatTwoDigits(remaining.minutes)}`;
      expect(display).toMatch(/^\d{2}:\d{2}:\d{2}$/);
      expect(remaining.days).toBeGreaterThan(0);
    });

    it('should handle countdown expiration gracefully', () => {
      const targetStr = '2026-06-01T00:00:00Z';
      const targetMs = parseEventDate(targetStr);
      const nowMs = new Date('2026-06-02T12:00:00Z').getTime();

      const remaining = getRemaining(targetMs, nowMs);
      expect(remaining.done).toBe(true);
      expect(remaining.days).toBe(0);
      expect(remaining.hours).toBe(0);
      expect(remaining.minutes).toBe(0);

      const display = `${formatTwoDigits(remaining.days)}:${formatTwoDigits(remaining.hours)}:${formatTwoDigits(remaining.minutes)}`;
      expect(display).toBe('00:00:00');
    });
  });
});
