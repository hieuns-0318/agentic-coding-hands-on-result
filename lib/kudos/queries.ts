/**
 * Server-side read layer for the Kudos board.
 *
 * Reads run with the authenticated user's JWT (anon key + cookie session via
 * lib/supabase/server.ts) so RLS applies. Pure reads — mutations live in
 * actions.ts. Rows are mapped to the lib/kudos/types.ts contract in mappers.ts.
 */

import { createClient } from "@/lib/supabase/server";
import type {
  Member,
  Hashtag,
  Department,
  HighlightKudos,
  UserStats,
  Leaderboards,
  SpotlightNode,
  SpotlightRecent,
  FeedPage,
  CreateKudosInput,
} from "./types";
import {
  mapMember,
  mapKudos,
  mapSpotlightNode,
  type MemberRow,
  type KudosRow,
} from "./mappers";

const FEED_PAGE_SIZE = 10;
const HIGHLIGHT_LIMIT = 5;

const MEMBER_COLS =
  "id,email,name,avatar_url,department,kudos_received_count,kudos_sent_count," +
  "hearts_received_count,secret_box_opened_count,secret_box_unopened_count,stars";

type SupabaseServer = Awaited<ReturnType<typeof createClient>>;

/** Resolve the current user's id from JWT claims (null if unauthenticated). */
async function getCurrentUserId(supabase: SupabaseServer): Promise<string | null> {
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub as string | undefined;
  if (sub) return sub;
  // Fallback (e.g. client without a verifiable local JWT): ask the auth server.
  const { data: u } = await supabase.auth.getUser();
  return u?.user?.id ?? null;
}

/** Build the kudos select string; inner-join hashtags when filtering by tag. */
function kudosSelect(hashtagFilter: boolean): string {
  const tags = hashtagFilter
    ? "kudos_hashtags!inner(hashtag_id,hashtags(id,label))"
    : "kudos_hashtags(hashtags(id,label))";
  return (
    `id,sender_id,title,content,images,heart_count,created_at,is_anonymous,anonymous_name,` +
    `sender:members!kudos_sender_id_fkey(${MEMBER_COLS}),` +
    `receiver:members!kudos_receiver_id_fkey!inner(${MEMBER_COLS}),` +
    tags
  );
}

/** Set of kudos ids the current user has hearted (for likedByMe). */
async function likedSet(
  supabase: SupabaseServer,
  userId: string | null,
  kudosIds: string[],
): Promise<Set<string>> {
  if (!userId || kudosIds.length === 0) return new Set();
  const { data } = await supabase
    .from("hearts")
    .select("kudos_id")
    .eq("member_id", userId)
    .in("kudos_id", kudosIds);
  return new Set((data ?? []).map((r) => r.kudos_id as string));
}

interface FeedArgs {
  cursor?: string | null;
  hashtagId?: string | null;
  departmentId?: string | null;
}

/** Paginated, filterable kudos feed (keyset by created_at desc). */
export async function getFeed(args: FeedArgs = {}): Promise<FeedPage> {
  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);

  let query = supabase
    .from("kudos")
    .select(kudosSelect(Boolean(args.hashtagId)))
    .order("created_at", { ascending: false })
    .limit(FEED_PAGE_SIZE);

  if (args.cursor) query = query.lt("created_at", args.cursor);
  if (args.hashtagId) query = query.eq("kudos_hashtags.hashtag_id", Number(args.hashtagId));
  if (args.departmentId) query = query.eq("receiver.department", args.departmentId);

  const { data, error } = await query;
  if (error) throw new Error(`getFeed: ${error.message}`);

  const rows = (data ?? []) as unknown as KudosRow[];
  const liked = await likedSet(supabase, userId, rows.map((r) => r.id));
  const items = rows.map((r) => mapKudos(r, liked, userId));
  const nextCursor =
    items.length === FEED_PAGE_SIZE ? rows[rows.length - 1].created_at : null;
  return { items, nextCursor };
}

/** Top-N kudos by heart_count (same filters as the feed). */
export async function getHighlightKudos(
  args: Omit<FeedArgs, "cursor"> = {},
): Promise<HighlightKudos[]> {
  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);

  let query = supabase
    .from("kudos")
    .select(kudosSelect(Boolean(args.hashtagId)))
    .order("heart_count", { ascending: false })
    .limit(HIGHLIGHT_LIMIT);

  if (args.hashtagId) query = query.eq("kudos_hashtags.hashtag_id", Number(args.hashtagId));
  if (args.departmentId) query = query.eq("receiver.department", args.departmentId);

  const { data, error } = await query;
  if (error) throw new Error(`getHighlightKudos: ${error.message}`);

  const rows = (data ?? []) as unknown as KudosRow[];
  const liked = await likedSet(supabase, userId, rows.map((r) => r.id));
  return rows.map((r) => mapKudos(r, liked, userId));
}

/** Distinct hashtags for the filter dropdown. */
export async function getHashtagFilters(): Promise<Hashtag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("hashtags").select("id,label").order("id");
  if (error) throw new Error(`getHashtagFilters: ${error.message}`);
  return (data ?? []).map((r) => ({ id: String(r.id), label: r.label as string }));
}

/** Department options for the filter dropdown (id == code). */
export async function getDepartmentFilters(): Promise<Department[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("departments").select("code").order("code");
  if (error) throw new Error(`getDepartmentFilters: ${error.message}`);
  return (data ?? []).map((r) => ({ id: r.code as string, code: r.code as string }));
}

const ZERO_STATS: UserStats = {
  kudosReceived: 0,
  kudosSent: 0,
  heartsReceived: 0,
  secretBoxOpened: 0,
  secretBoxUnopened: 0,
};

/** The current user's aggregate sidebar stats. */
export async function getUserStats(): Promise<UserStats> {
  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) return ZERO_STATS;
  const { data } = await supabase
    .from("members")
    .select(
      "kudos_received_count,kudos_sent_count,hearts_received_count," +
        "secret_box_opened_count,secret_box_unopened_count",
    )
    .eq("id", userId)
    .maybeSingle();
  const row = data as unknown as MemberRow | null;
  if (!row) return ZERO_STATS;
  return {
    kudosReceived: row.kudos_received_count,
    kudosSent: row.kudos_sent_count,
    heartsReceived: row.hearts_received_count,
    secretBoxOpened: row.secret_box_opened_count,
    secretBoxUnopened: row.secret_box_unopened_count,
  };
}

/** Sidebar leaderboard (gift recipients, placeholder-seeded). */
export async function getLeaderboards(): Promise<Leaderboards> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gift_recipients")
    .select(`description,member:members!gift_recipients_member_id_fkey(${MEMBER_COLS})`)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw new Error(`getLeaderboards: ${error.message}`);
  const giftRecipients = (data ?? [])
    .filter((r) => r.member)
    .map((r) => ({
      member: mapMember(r.member as unknown as MemberRow),
      description: r.description as string,
    }));
  return { giftRecipients };
}

/** Total number of kudos on the board (the "388 KUDOS" spotlight figure). */
export async function getKudosCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("kudos")
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(`getKudosCount: ${error.message}`);
  return count ?? 0;
}

/** Format an ISO timestamp as "hh:mm AM/PM" for the spotlight recent list. */
function formatRecentTime(iso: string): string {
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${ampm}`;
}

/** Most recent kudos as {time, name} for the spotlight bottom-left overlay. */
export async function getSpotlightRecent(limit = 6): Promise<SpotlightRecent[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("kudos")
    .select(`created_at,receiver:members!kudos_receiver_id_fkey(name)`)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`getSpotlightRecent: ${error.message}`);
  return (data ?? []).map((r) => ({
    time: formatRecentTime(r.created_at as string),
    name: (r.receiver as unknown as { name: string } | null)?.name ?? "",
  }));
}

/** Spotlight word-cloud nodes (placeholder positions; derived from members). */
export async function getSpotlightNodes(): Promise<SpotlightNode[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .select("id,name,kudos_received_count")
    .order("kudos_received_count", { ascending: false })
    .limit(40);
  if (error) throw new Error(`getSpotlightNodes: ${error.message}`);
  return (data ?? []).map((r, i) =>
    mapSpotlightNode(r as Pick<MemberRow, "id" | "name" | "kudos_received_count">, i),
  );
}

/**
 * Provision/refresh the signed-in user's member row from their Google OAuth
 * metadata. Call once on board load BEFORE other reads so the viewer's row
 * exists and their avatar is fresh.
 */
export async function ensureCurrentMember(): Promise<Member | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("sync_member_profile");
  if (error) throw new Error(`ensureCurrentMember: ${error.message}`);
  if (!data) return null;
  return mapMember(data as unknown as MemberRow);
}

/**
 * Search members by name (case-insensitive substring), excluding the current
 * user. Returns up to `limit` results sorted by name. Returns [] for empty/
 * whitespace queries.
 */
export async function searchMembers(q: string, limit = 8): Promise<Member[]> {
  const trimmed = q.trim();
  if (!trimmed) return [];

  const supabase = await createClient();
  const userId = await getCurrentUserId(supabase);

  let query = supabase
    .from("members")
    .select(MEMBER_COLS)
    .ilike("name", `%${trimmed}%`)
    .order("name")
    .limit(limit);

  if (userId) query = query.neq("id", userId);

  const { data, error } = await query;
  if (error) throw new Error(`searchMembers: ${error.message}`);
  return (data ?? []).map((r) => mapMember(r as unknown as MemberRow));
}

/**
 * Create a kudos via the `create_kudos` SECURITY DEFINER RPC.
 * Returns the new kudos UUID. Throws on RPC error.
 */
export async function createKudos(input: CreateKudosInput): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_kudos", {
    p_receiver_id: input.receiverId,
    p_title: input.title,
    p_content: input.content,
    p_hashtags: input.hashtags,
    p_images: input.images,
    p_is_anonymous: input.isAnonymous,
    p_anonymous_name: input.anonymousName,
  });
  if (error) throw new Error(`createKudos: ${error.message}`);
  return data as string;
}
