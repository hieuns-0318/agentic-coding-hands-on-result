/**
 * Integration tests for create_kudos RPC and searchMembers query.
 *
 * Runs against the REAL Supabase project. Mirrors the setup/teardown
 * pattern from kudos-backend.integration.test.ts exactly:
 * - service-role admin client for fixtures
 * - per-user anon client signed in via signInWithPassword
 * - holder mock so queries.ts uses the acting user's session
 * - afterEach / afterAll cleanup of all created rows
 *
 * Skips cleanly when Supabase env vars are absent so CI without secrets
 * stays green.
 */

import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ready = Boolean(URL && ANON && SERVICE);

if (!ready) {
  console.warn("[create-kudos.integration] skipped — Supabase env vars not set");
}

// Mock the SSR server client so queries.ts uses our authed test client.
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
  const email = `ck_itest_${stamp}_${nextUser++}@example.com`;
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
    name: extra.name ?? "CK Itest User",
    avatar_url: "/kudos/avatar-1.png",
    department: extra.department ?? "CEVC10",
    ...extra,
  });
  if (error) throw error;
}

const d = ready ? describe : describe.skip;

d("create_kudos integration", () => {
  let alice: TestUser; // sender
  let bob: TestUser;   // receiver
  let carol: TestUser; // receiver for search tests

  // Track all kudos created during tests for cleanup.
  const createdKudosIds: string[] = [];
  // Track hashtag ids we create (to distinguish from pre-existing ones).
  const createdHashtagIds: number[] = [];

  beforeAll(async () => {
    if (!ready) return;
    alice = await makeUser({ full_name: "Alice CK", avatar_url: "https://x/a.png" });
    bob = await makeUser({ full_name: "Bob CK", avatar_url: "https://x/b.png" });
    carol = await makeUser({ full_name: "Carol CK", avatar_url: "https://x/c.png" });

    await insertMember(alice, { name: "Alice CK" });
    await insertMember(bob, { name: "Bob CK" });
    await insertMember(carol, { name: "Carol CK" });

    holder.client = alice.client; // queries.ts runs as Alice by default
  }, 60_000);

  afterEach(async () => {
    // Remove kudos created within each test so counters don't bleed.
    if (createdKudosIds.length > 0) {
      await admin.from("kudos").delete().in("id", createdKudosIds);
      createdKudosIds.length = 0;
    }
  });

  afterAll(async () => {
    if (!ready) return;
    try {
      if (createdHashtagIds.length > 0) {
        await admin.from("hashtags").delete().in("id", createdHashtagIds);
      }
      const ids = [alice, bob, carol].filter(Boolean).map((u) => u.id);
      await admin.from("members").delete().in("id", ids);
      for (const u of [alice, bob, carol]) {
        if (u) await admin.auth.admin.deleteUser(u.id);
      }
    } catch (e) {
      console.warn("cleanup warning:", (e as Error).message);
    }
  }, 60_000);

  /** Helper: call create_kudos via Alice's client directly (bypasses queries.ts). */
  async function rpcCreateKudos(
    client: SupabaseClient,
    overrides: Partial<{
      p_receiver_id: string;
      p_title: string;
      p_content: string;
      p_hashtags: string[];
      p_images: string[];
      p_is_anonymous: boolean;
      p_anonymous_name: string | null;
    }> = {},
  ) {
    return client.rpc("create_kudos", {
      p_receiver_id: bob.id,
      p_title: "Great work!",
      p_content: "<p>Thanks for the help.</p>",
      p_hashtags: ["#Toàn diện"],
      p_images: [],
      p_is_anonymous: false,
      p_anonymous_name: null,
      ...overrides,
    });
  }

  // -------------------------------------------------------------------------
  // Core persistence
  // -------------------------------------------------------------------------

  describe("core persistence", () => {
    it("inserts a row with sender_id = caller and persists all fields", async () => {
      const images = [
        `${URL}/storage/v1/object/public/kudos-images/test/img1.png`,
      ];
      const res = await rpcCreateKudos(alice.client, {
        p_title: "Awesome job",
        p_content: "<p>Well done!</p>",
        p_hashtags: ["#Toàn diện"],
        p_images: images,
        p_is_anonymous: false,
      });
      expect(res.error).toBeNull();
      const id = res.data as string;
      createdKudosIds.push(id);

      const row = await admin
        .from("kudos")
        .select("sender_id,receiver_id,title,content,images,is_anonymous,anonymous_name")
        .eq("id", id)
        .single();
      expect(row.error).toBeNull();
      expect(row.data!.sender_id).toBe(alice.id);
      expect(row.data!.receiver_id).toBe(bob.id);
      expect(row.data!.title).toBe("Awesome job");
      expect(row.data!.content).toBe("<p>Well done!</p>");
      expect(row.data!.images).toEqual(images);
      expect(row.data!.is_anonymous).toBe(false);
      expect(row.data!.anonymous_name).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // Hashtag upsert behaviour
  // -------------------------------------------------------------------------

  describe("hashtag upsert", () => {
    it("links existing seeded hashtag labels (lookup, no duplicate rows)", async () => {
      // Pre-insert a known hashtag.
      const label = `#CKReuse_${stamp}`;
      const ht = await admin.from("hashtags").insert({ label }).select("id").single();
      expect(ht.error).toBeNull();
      const existingId = ht.data!.id as number;
      createdHashtagIds.push(existingId);

      const res = await rpcCreateKudos(alice.client, { p_hashtags: [label] });
      expect(res.error).toBeNull();
      createdKudosIds.push(res.data as string);

      // Label count should still be 1.
      const count = await admin.from("hashtags").select("id", { count: "exact", head: true }).eq("label", label);
      expect(count.count).toBe(1);
    });

    it("rejects unknown hashtag labels (not in the seeded list)", async () => {
      const unknownLabel = `#CKUnknown_${stamp}`;
      const res = await rpcCreateKudos(alice.client, { p_hashtags: [unknownLabel] });
      expect(res.error).toBeTruthy();
      expect(res.error!.message).toContain("hashtag_invalid");
      expect(res.error!.code).toBe("P0008");
    });
  });

  // -------------------------------------------------------------------------
  // Hashtag count validation (P0006)
  // -------------------------------------------------------------------------

  describe("hashtag count validation", () => {
    it("rejects 0 hashtags", async () => {
      const res = await rpcCreateKudos(alice.client, { p_hashtags: [] });
      expect(res.error).toBeTruthy();
      expect(res.error!.message).toContain("hashtag_count_invalid");
    });

    it("rejects 6 hashtags", async () => {
      const res = await rpcCreateKudos(alice.client, {
        p_hashtags: ["#A", "#B", "#C", "#D", "#E", "#F"],
      });
      expect(res.error).toBeTruthy();
      expect(res.error!.message).toContain("hashtag_count_invalid");
    });

    it("accepts exactly 1 hashtag", async () => {
      const res = await rpcCreateKudos(alice.client, { p_hashtags: ["#Toàn diện"] });
      expect(res.error).toBeNull();
      createdKudosIds.push(res.data as string);
    });

    it("accepts exactly 5 hashtags", async () => {
      const res = await rpcCreateKudos(alice.client, {
        p_hashtags: [
          "#Toàn diện",
          "#Giỏi chuyên môn",
          "#Hiệu suất cao",
          "#Truyền cảm hứng",
          "#Cống hiến",
        ],
      });
      expect(res.error).toBeNull();
      createdKudosIds.push(res.data as string);
    });
  });

  // -------------------------------------------------------------------------
  // Counter increments
  // -------------------------------------------------------------------------

  describe("counter increments", () => {
    it("increments sender kudos_sent_count and receiver kudos_received_count by 1", async () => {
      const before = await admin
        .from("members")
        .select("id,kudos_sent_count,kudos_received_count")
        .in("id", [alice.id, bob.id]);
      const aliceBefore = before.data!.find((r) => r.id === alice.id) ?? { kudos_sent_count: 0 };
      const bobBefore = before.data!.find((r) => r.id === bob.id) ?? { kudos_received_count: 0 };

      const res = await rpcCreateKudos(alice.client);
      expect(res.error).toBeNull();
      createdKudosIds.push(res.data as string);

      const after = await admin
        .from("members")
        .select("id,kudos_sent_count,kudos_received_count")
        .in("id", [alice.id, bob.id]);
      const aliceAfter = after.data!.find((r) => r.id === alice.id)!;
      const bobAfter = after.data!.find((r) => r.id === bob.id)!;

      expect(aliceAfter.kudos_sent_count).toBe((aliceBefore as { kudos_sent_count: number }).kudos_sent_count + 1);
      expect(bobAfter.kudos_received_count).toBe((bobBefore as { kudos_received_count: number }).kudos_received_count + 1);
    });
  });

  // -------------------------------------------------------------------------
  // Anonymous behaviour
  // -------------------------------------------------------------------------

  describe("anonymous kudos", () => {
    it("stores anonymous_name when is_anonymous=true", async () => {
      const res = await rpcCreateKudos(alice.client, {
        p_is_anonymous: true,
        p_anonymous_name: "Mystery Sunner",
      });
      expect(res.error).toBeNull();
      const id = res.data as string;
      createdKudosIds.push(id);

      const row = await admin.from("kudos").select("is_anonymous,anonymous_name").eq("id", id).single();
      expect(row.data!.is_anonymous).toBe(true);
      expect(row.data!.anonymous_name).toBe("Mystery Sunner");
    });

    it("stores null anonymous_name when is_anonymous=false", async () => {
      const res = await rpcCreateKudos(alice.client, {
        p_is_anonymous: false,
        p_anonymous_name: null,
      });
      expect(res.error).toBeNull();
      const id = res.data as string;
      createdKudosIds.push(id);

      const row = await admin.from("kudos").select("is_anonymous,anonymous_name").eq("id", id).single();
      expect(row.data!.is_anonymous).toBe(false);
      expect(row.data!.anonymous_name).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  // Self-kudos rejection (P0003)
  // -------------------------------------------------------------------------

  describe("self-kudos rejection", () => {
    it("rejects kudos where receiver = caller (alice → alice)", async () => {
      const res = await rpcCreateKudos(alice.client, { p_receiver_id: alice.id });
      expect(res.error).toBeTruthy();
      expect(res.error!.message).toContain("self_kudos_forbidden");
    });
  });

  // -------------------------------------------------------------------------
  // searchMembers (queries.ts as Alice)
  // -------------------------------------------------------------------------

  describe("searchMembers (queries.ts)", () => {
    beforeAll(() => {
      holder.client = alice.client;
    });

    it("filters members by name ilike and excludes the caller (Alice)", async () => {
      // All three have "CK" in name; Alice should be excluded as current user.
      const results = await queries.searchMembers("CK");
      const ids = results.map((m) => m.id);
      expect(ids).not.toContain(alice.id);
      expect(ids).toContain(bob.id);
      expect(ids).toContain(carol.id);
    });

    it("returns empty array for empty/whitespace query", async () => {
      expect(await queries.searchMembers("")).toHaveLength(0);
      expect(await queries.searchMembers("   ")).toHaveLength(0);
    });

    it("respects the limit parameter", async () => {
      const results = await queries.searchMembers("CK", 1);
      expect(results.length).toBeLessThanOrEqual(1);
    });

    it("returns empty array when query matches nothing", async () => {
      const results = await queries.searchMembers("zzz_no_match_xyz_999");
      expect(results).toHaveLength(0);
    });
  });
});
