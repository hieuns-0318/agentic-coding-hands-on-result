"use server";

/**
 * Server actions for the Kudos board.
 *
 * toggleHeartAction calls the SECURITY DEFINER `toggle_heart` RPC with the
 * user's JWT (server client). RPC business-rule errors are surfaced as typed
 * results, not thrown, so the client can react (e.g. ignore self-like).
 *
 * createKudosAction sanitizes HTML, validates input, and calls create_kudos RPC.
 * searchMembersAction proxies searchMembers for client-side typeahead.
 */

import { createClient } from "@/lib/supabase/server";
import { getFeed, getHighlightKudos, searchMembers, createKudos, getHashtagFilters } from "@/lib/kudos/queries";
import { sanitizeKudosContent } from "@/lib/kudos/sanitize-content";
import type { FeedPage, HighlightKudos, Member, CreateKudosInput, Hashtag } from "@/lib/kudos/types";

export interface KudosFilter {
  hashtagId?: string | null;
  departmentId?: string | null;
}

/** Fetch a feed page (filterable, keyset cursor) — used for infinite scroll +
 *  filter re-query from the client. Runs server-side with the user session. */
export async function fetchFeedAction(
  args: KudosFilter & { cursor?: string | null } = {},
): Promise<FeedPage> {
  return getFeed(args);
}

/** Fetch the (filtered) top-5 highlight kudos for client-side filter re-query. */
export async function fetchHighlightAction(
  args: KudosFilter = {},
): Promise<HighlightKudos[]> {
  return getHighlightKudos(args);
}

export type ToggleHeartError =
  | "not_authenticated"
  | "self_like_forbidden"
  | "kudos_not_found"
  | "unknown";

export interface ToggleHeartResult {
  ok: boolean;
  heartCount?: number;
  liked?: boolean;
  error?: ToggleHeartError;
}

function classifyError(message: string): ToggleHeartError {
  if (message.includes("self_like_forbidden")) return "self_like_forbidden";
  if (message.includes("not_authenticated")) return "not_authenticated";
  if (message.includes("kudos_not_found")) return "kudos_not_found";
  return "unknown";
}

export async function toggleHeartAction(kudosId: string): Promise<ToggleHeartResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("toggle_heart", { p_kudos_id: kudosId });

  if (error) {
    return { ok: false, error: classifyError(error.message ?? "") };
  }

  // RPC returns table(heart_count int, liked boolean) → array with one row.
  const row = (Array.isArray(data) ? data[0] : data) as
    | { heart_count: number; liked: boolean }
    | undefined;

  return { ok: true, heartCount: row?.heart_count, liked: row?.liked };
}

/** Search members by name for the receiver typeahead. */
export async function searchMembersAction(q: string): Promise<Member[]> {
  return searchMembers(q);
}

/** Fetch the full list of available hashtags (fixed DB list) for the create-kudos dropdown. */
export async function fetchHashtagsAction(): Promise<Hashtag[]> {
  return getHashtagFilters();
}

export type CreateKudosError =
  | "not_authenticated"
  | "invalid_input"
  | "self_kudos_forbidden"
  | "unknown";

export interface CreateKudosResult {
  ok: boolean;
  id?: string;
  error?: CreateKudosError;
}

function classifyCreateError(message: string): CreateKudosError {
  if (message.includes("self_kudos_forbidden")) return "self_kudos_forbidden";
  if (message.includes("not_authenticated")) return "not_authenticated";
  // Label outside the seeded default list (RPC P0008) — treat as invalid input.
  if (message.includes("hashtag_invalid")) return "invalid_input";
  return "unknown";
}

/** Strip all HTML tags from a string to check if any text content remains. */
function hasTextContent(html: string): boolean {
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

/**
 * Create a kudos post. Sanitizes HTML content, validates all fields server-side,
 * verifies image URLs belong to the kudos-images bucket, then calls the RPC.
 */
export async function createKudosAction(input: CreateKudosInput): Promise<CreateKudosResult> {
  // Sanitize rich-text HTML — shared allowlist (same as render side).
  const sanitizedContent = sanitizeKudosContent(input.content);

  // Normalize hashtags: trim, drop blanks, dedupe (prevents a blank-tag bypass
  // of the 1–5 rule, where ["", " "] would pass a naive length check).
  const cleanHashtags = Array.from(
    new Set(input.hashtags.map((h) => h.trim()).filter(Boolean)),
  );

  // Server-side validation
  if (
    !input.receiverId ||
    !input.title.trim() ||
    !hasTextContent(sanitizedContent) ||
    cleanHashtags.length < 1 ||
    cleanHashtags.length > 5 ||
    input.images.length > 5
  ) {
    return { ok: false, error: "invalid_input" };
  }

  // Validate image URLs are genuine public objects in OUR kudos-images bucket
  // (startsWith the configured Supabase URL — substring would allow foreign hosts).
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const bucketPrefix = `${base}/storage/v1/object/public/kudos-images/`;
  const allImagesValid =
    base !== "" && input.images.every((url) => url.startsWith(bucketPrefix));
  if (!allImagesValid && input.images.length > 0) {
    return { ok: false, error: "invalid_input" };
  }

  try {
    const id = await createKudos({
      ...input,
      content: sanitizedContent,
      hashtags: cleanHashtags,
    });
    return { ok: true, id };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: classifyCreateError(message) };
  }
}
