/**
 * Backend integration tests — run against the REAL Supabase project.
 *
 * Exercises the SECURITY DEFINER RPCs, RLS, and the data-access layer
 * (queries.ts) as a real authenticated user. The server client used by
 * queries.ts is mocked to return a supabase-js client signed in as the test
 * user (so getClaims/getUser + RLS behave exactly as in production).
 *
 * The whole suite skips cleanly when NEXT_PUBLIC_SUPABASE_URL /
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / SUPABASE_SERVICE_ROLE_KEY are absent,
 * so CI without secrets stays green.
 */

import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ready = Boolean(URL && ANON && SERVICE);

if (!ready) {
  console.warn("[kudos-backend.integration] skipped — Supabase env vars not set");
}

// Mock the SSR server client so queries.ts talks through our authed user client.
const holder = vi.hoisted(() => ({ client: null as SupabaseClient | null }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => holder.client }));

import * as queries from "./queries";

const admin = ready
  ? createClient(URL!, SERVICE!, { auth: { persistSession: false, autoRefreshToken: false } })
  : (null as unknown as SupabaseClient);

interface TestUser {
  id: string;
  email: string;
  password: string;
  client: SupabaseClient;
}

const stamp = Date.now();
let nextUser = 0;

async function makeUser(meta: Record<string, string>): Promise<TestUser> {
  const email = `itest_${stamp}_${nextUser++}@example.com`;
  const password = `Pw!${stamp}${nextUser}`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: meta,
  });
  if (error) throw error;
  const client = createClient(URL!, ANON!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signin = await client.auth.signInWithPassword({ email, password });
  if (signin.error) throw signin.error;
  return { id: data.user!.id, email, password, client };
}

async function insertMember(u: TestUser, extra: Record<string, unknown> = {}) {
  const { error } = await admin.from("members").insert({
    id: u.id,
    email: u.email,
    name: extra.name ?? "Itest User",
    avatar_url: "/kudos/avatar-1.png",
    department: extra.department ?? "CEVC10",
    ...extra,
  });
  if (error) throw error;
}

const d = ready ? describe : describe.skip;

d("kudos backend integration", () => {
  let alice: TestUser; // sender
  let bob: TestUser; // receiver
  let carol: TestUser; // liker / current user for query tests
  let dave: TestUser; // sync_member_profile subject (no pre-inserted member)
  let kudosId: string;
  let hashtagId: number;
  const tempMemberIds: string[] = [];

  beforeAll(async () => {
    if (!ready) return;
    alice = await makeUser({ full_name: "Alice Test", avatar_url: "https://x/a.png" });
    bob = await makeUser({ full_name: "Bob Test", avatar_url: "https://x/b.png" });
    carol = await makeUser({ full_name: "Carol Test", avatar_url: "https://x/c.png" });
    dave = await makeUser({ full_name: "Dave Test", avatar_url: "https://x/d.png" });

    await insertMember(alice, { name: "Alice Test" });
    await insertMember(bob, { name: "Bob Test" });
    await insertMember(carol, { name: "Carol Test", kudos_received_count: 12, kudos_sent_count: 4 });

    const k = await admin
      .from("kudos")
      .insert({ sender_id: alice.id, receiver_id: bob.id, content: "Integration kudos" })
      .select("id")
      .single();
    if (k.error) throw k.error;
    kudosId = k.data.id;

    const ht = await admin.from("hashtags").select("id").order("id").limit(1).single();
    if (ht.error) throw ht.error;
    hashtagId = ht.data.id;
    await admin.from("kudos_hashtags").insert({ kudos_id: kudosId, hashtag_id: hashtagId });

    holder.client = carol.client; // queries.ts runs as Carol
  }, 60_000);

  afterAll(async () => {
    if (!ready) return;
    try {
      await admin.from("special_days").delete().eq("day", new Date().toISOString().slice(0, 10));
      await admin.from("kudos").delete().eq("id", kudosId);
      const ids = [alice, bob, carol, dave].filter(Boolean).map((u) => u.id).concat(tempMemberIds);
      await admin.from("members").delete().in("id", ids);
      for (const u of [alice, bob, carol, dave]) {
        if (u) await admin.auth.admin.deleteUser(u.id);
      }
    } catch (e) {
      console.warn("cleanup warning:", (e as Error).message);
    }
  }, 60_000);

  async function counts() {
    const k = await admin.from("kudos").select("heart_count").eq("id", kudosId).single();
    const m = await admin.from("members").select("hearts_received_count").eq("id", bob.id).single();
    return { heart: k.data!.heart_count as number, received: m.data!.hearts_received_count as number };
  }

  describe("toggle_heart RPC", () => {
    it("like increments kudos + receiver counters; unlike reverts", async () => {
      const before = await counts();
      const like = await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId });
      expect(like.error).toBeNull();
      expect(like.data![0].liked).toBe(true);
      const mid = await counts();
      expect(mid.heart).toBe(before.heart + 1);
      expect(mid.received).toBe(before.received + 1);

      const unlike = await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId });
      expect(unlike.data![0].liked).toBe(false);
      const after = await counts();
      expect(after.heart).toBe(before.heart);
      expect(after.received).toBe(before.received);
    });

    it("rejects self-like by the sender", async () => {
      const res = await alice.client.rpc("toggle_heart", { p_kudos_id: kudosId });
      expect(res.error).toBeTruthy();
      expect(res.error!.message).toContain("self_like_forbidden");
    });

    it("applies +2 on a special day and reverts -2", async () => {
      const today = new Date().toISOString().slice(0, 10);
      await admin.from("special_days").upsert({ day: today, multiplier: 2 });
      const before = await counts();
      const like = await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId });
      expect(like.data![0].liked).toBe(true);
      const mid = await counts();
      expect(mid.heart).toBe(before.heart + 2);
      expect(mid.received).toBe(before.received + 2);
      await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId }); // unlike
      const after = await counts();
      expect(after.heart).toBe(before.heart);
      expect(after.received).toBe(before.received);
      await admin.from("special_days").delete().eq("day", today);
    });
  });

  describe("RLS enforcement", () => {
    it("rejects a direct hearts INSERT by a user (only the RPC may write)", async () => {
      const res = await carol.client
        .from("hearts")
        .insert({ kudos_id: kudosId, member_id: carol.id, delta: 99 });
      expect(res.error).toBeTruthy();
    });

    it("a direct members UPDATE by a user changes nothing", async () => {
      await carol.client.from("members").update({ name: "HACKED" }).eq("id", carol.id);
      const check = await admin.from("members").select("name").eq("id", carol.id).single();
      expect(check.data!.name).toBe("Carol Test");
    });
  });

  describe("data-access layer (queries.ts as Carol)", () => {
    it("getFeed returns a page with a cursor and mapped cards", async () => {
      const page = await queries.getFeed();
      expect(page.items.length).toBeGreaterThan(0);
      expect(page.items.length).toBeLessThanOrEqual(10);
      const card = page.items[0];
      expect(card.sender).toBeDefined();
      expect(card.receiver).toBeDefined();
      expect(typeof card.heartCount).toBe("number");
      expect(page.nextCursor).toBeTypeOf("string"); // seed has > 10 kudos
    });

    it("getFeed cursor pagination returns disjoint pages", async () => {
      const p1 = await queries.getFeed();
      const p2 = await queries.getFeed({ cursor: p1.nextCursor });
      const ids1 = new Set(p1.items.map((k) => k.id));
      expect(p2.items.every((k) => !ids1.has(k.id))).toBe(true);
    });

    it("hashtag filter narrows the feed and tags the cards", async () => {
      const all = await queries.getFeed();
      const filtered = await queries.getFeed({ hashtagId: String(hashtagId) });
      expect(filtered.items.length).toBeLessThanOrEqual(all.items.length);
      expect(filtered.items.every((k) => k.hashtags.some((h) => h.id === String(hashtagId)))).toBe(true);
    });

    it("likedByMe + isMine reflect the current user", async () => {
      await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId });
      const hl = await queries.getHighlightKudos();
      const mine = hl.find((k) => k.id === kudosId);
      // kudos may not be in top-5 by hearts; assert via feed instead if absent
      const feedCard = (await queries.getFeed()).items.find((k) => k.id === kudosId) ?? mine;
      expect(feedCard?.likedByMe).toBe(true);
      expect(feedCard?.isMine).toBe(false);
      await carol.client.rpc("toggle_heart", { p_kudos_id: kudosId }); // cleanup unlike
    });

    it("getUserStats returns the current user's counters", async () => {
      const stats = await queries.getUserStats();
      expect(stats.kudosReceived).toBe(12);
      expect(stats.kudosSent).toBe(4);
    });

    it("filter dropdowns are populated", async () => {
      expect((await queries.getHashtagFilters()).length).toBeGreaterThan(0);
      expect((await queries.getDepartmentFilters()).length).toBeGreaterThan(0);
    });

    it("getLeaderboards + getSpotlightNodes return data", async () => {
      expect((await queries.getLeaderboards()).giftRecipients.length).toBeGreaterThan(0);
      expect((await queries.getSpotlightNodes()).length).toBeGreaterThan(0);
    });
  });

  describe("stars generated column", () => {
    it("derives 3/2/1/0 from kudos_received_count", async () => {
      const cases: [number, number][] = [
        [55, 3],
        [20, 2],
        [10, 1],
        [9, 0],
      ];
      for (const [count, expected] of cases) {
        const id = crypto.randomUUID();
        tempMemberIds.push(id);
        await admin.from("members").insert({
          id,
          email: `star_${id}@example.com`,
          name: "Star Test",
          kudos_received_count: count,
        });
        const row = await admin.from("members").select("stars").eq("id", id).single();
        expect(row.data!.stars).toBe(expected);
      }
    });
  });

  describe("sync_member_profile RPC", () => {
    it("inserts the caller's row from JWT metadata (counters untouched)", async () => {
      const res = await dave.client.rpc("sync_member_profile");
      expect(res.error).toBeNull();
      expect(res.data.id).toBe(dave.id);
      expect(res.data.name).toBe("Dave Test");
      expect(res.data.avatar_url).toBe("https://x/d.png");
      expect(res.data.kudos_received_count).toBe(0);
    });

    it("a direct members UPDATE by the caller is still rejected", async () => {
      await dave.client.from("members").update({ name: "HACKED" }).eq("id", dave.id);
      const check = await admin.from("members").select("name").eq("id", dave.id).single();
      expect(check.data!.name).toBe("Dave Test");
    });
  });
});
