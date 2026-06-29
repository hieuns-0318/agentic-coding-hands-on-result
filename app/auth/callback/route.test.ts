/**
 * Unit tests for the OAuth callback route handler.
 * Focus: member provisioning on login + redirect branching.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

const exchangeCodeForSession = vi.fn();
const ensureCurrentMember = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    auth: { exchangeCodeForSession },
  })),
}));

vi.mock("@/lib/kudos/queries", () => ({
  ensureCurrentMember: () => ensureCurrentMember(),
}));

import { GET } from "./route";

const ORIGIN = "http://localhost:3000";
const req = (url: string) => ({ url }) as unknown as NextRequest;
const location = (res: Response) => res.headers.get("location");

beforeEach(() => {
  vi.clearAllMocks();
  exchangeCodeForSession.mockResolvedValue({ error: null });
  ensureCurrentMember.mockResolvedValue({ id: "u1" });
});

describe("GET /auth/callback", () => {
  it("redirects to error when the OAuth code is missing", async () => {
    const res = await GET(req(`${ORIGIN}/auth/callback`));
    expect(location(res)).toContain("/auth/error");
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("redirects to error when the code exchange fails", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: { message: "bad code" } });
    const res = await GET(req(`${ORIGIN}/auth/callback?code=abc`));
    expect(location(res)).toContain("/auth/error");
    expect(location(res)).toContain("bad%20code");
    expect(ensureCurrentMember).not.toHaveBeenCalled();
  });

  it("provisions the member and redirects home on success", async () => {
    const res = await GET(req(`${ORIGIN}/auth/callback?code=abc`));
    expect(ensureCurrentMember).toHaveBeenCalledTimes(1);
    expect(location(res)).toBe(`${ORIGIN}/`);
  });

  it("redirects to error (fatal) when member provisioning throws", async () => {
    ensureCurrentMember.mockRejectedValue(new Error("db down"));
    const res = await GET(req(`${ORIGIN}/auth/callback?code=abc`));
    expect(location(res)).toContain("/auth/error");
    expect(location(res)).toContain("provision%20member%20profile");
  });
});
