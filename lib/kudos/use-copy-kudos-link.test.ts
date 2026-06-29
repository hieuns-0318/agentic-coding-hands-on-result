/**
 * Unit tests for useCopyKudosLink — shared "Copy Link" behavior.
 *
 * Regression: the highlight carousel previously passed no copy handler, so its
 * button was a no-op. Both variants now use this hook; this test pins the
 * copied URL shape + the confirmation toast.
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";

const mockToast = vi.fn();
vi.mock("sonner", () => ({ toast: (...a: unknown[]) => mockToast(...a) }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

import { useCopyKudosLink } from "@/lib/kudos/use-copy-kudos-link";

beforeEach(() => {
  mockToast.mockReset();
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    writable: true,
    configurable: true,
  });
});

describe("useCopyKudosLink", () => {
  it("copies the kudos permalink and fires the toast", async () => {
    const { result } = renderHook(() => useCopyKudosLink());

    await result.current("kudo-123");
    await Promise.resolve();

    expect(navigator.clipboard.writeText).toHaveBeenCalledOnce();
    const url = (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mock
      .calls[0][0] as string;
    expect(url).toMatch(/\/kudos#kudo-123$/);

    expect(mockToast).toHaveBeenCalledWith("copyToast");
  });
});
