/**
 * Regression: next/image must allowlist the two real remote image hosts, else
 * rendering a real Google avatar or an uploaded kudos image throws
 * "Invalid src prop ... hostname not configured". (fix 260622)
 */

import { describe, it, expect, beforeAll } from "vitest";

describe("next.config images.remotePatterns", () => {
  let patterns: Array<{ hostname?: string; pathname?: string }>;

  beforeAll(async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://example-ref.supabase.co";
    const mod = await import("./next.config");
    const config = mod.default as { images?: { remotePatterns?: typeof patterns } };
    patterns = config.images?.remotePatterns ?? [];
  });

  it("allows Google OAuth profile avatars", () => {
    expect(patterns.some((p) => p.hostname === "**.googleusercontent.com")).toBe(true);
  });

  it("allows Supabase Storage public objects", () => {
    expect(
      patterns.some(
        (p) => p.hostname?.endsWith(".supabase.co") && p.pathname?.includes("/storage/v1/object/public/"),
      ),
    ).toBe(true);
  });
});
