/**
 * Unit tests for useClipboard hook.
 *
 * Verifies:
 *   - navigator.clipboard.writeText is called with the correct text
 *   - Falls back to document.execCommand when clipboard API is absent
 *   - Errors are swallowed (console.error, no throw)
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useClipboard } from "@/lib/kudos/use-clipboard";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function setupClipboardMock(writeText: () => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    writable: true,
    configurable: true,
  });
}

function removeClipboardAPI() {
  Object.defineProperty(navigator, "clipboard", {
    value: undefined,
    writable: true,
    configurable: true,
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("useClipboard", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a stable copy function", () => {
    const { result, rerender } = renderHook(() => useClipboard());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it("calls navigator.clipboard.writeText with the provided text", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setupClipboardMock(writeText);

    const { result } = renderHook(() => useClipboard());
    await act(async () => {
      await result.current("https://example.com/kudos#fc1");
    });

    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith("https://example.com/kudos#fc1");
  });

  it("falls back to execCommand when clipboard API is absent", async () => {
    removeClipboardAPI();

    // jsdom does not implement document.execCommand — define it before spying
    if (!("execCommand" in document)) {
      Object.defineProperty(document, "execCommand", {
        value: () => true,
        writable: true,
        configurable: true,
      });
    }

    const appendSpy = vi
      .spyOn(document.body, "appendChild")
      .mockImplementation((el) => el);
    const removeSpy = vi
      .spyOn(document.body, "removeChild")
      .mockImplementation((el) => el);
    const execSpy = vi
      .spyOn(document, "execCommand")
      .mockReturnValue(true);

    const { result } = renderHook(() => useClipboard());
    await act(async () => {
      await result.current("fallback-text");
    });

    expect(execSpy).toHaveBeenCalledWith("copy");
    appendSpy.mockRestore();
    removeSpy.mockRestore();
    execSpy.mockRestore();
  });

  it("swallows errors from clipboard.writeText without throwing", async () => {
    setupClipboardMock(vi.fn().mockRejectedValue(new Error("Permission denied")));

    const { result } = renderHook(() => useClipboard());
    // Should not throw
    await act(async () => {
      await expect(result.current("text")).resolves.toBeUndefined();
    });
    expect(console.error).toHaveBeenCalled();
  });
});
