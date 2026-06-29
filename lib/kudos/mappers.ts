/**
 * Row → domain mappers for the Kudos data layer.
 *
 * DB rows (snake_case) → `lib/kudos/types.ts` (camelCase). The integration
 * contract in types.ts is authoritative — these mappers must not widen it.
 */

import type {
  Member,
  StarLevel,
  Hashtag,
  KudosCard,
  SpotlightNode,
} from "./types";

/** Placeholder avatar for members with no stored avatar_url (e.g. seeded rows). */
const PLACEHOLDER_AVATAR = "/kudos/avatar-leader.png";

/** Shape of a `members` row as selected from the DB. */
export interface MemberRow {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  department: string | null;
  kudos_received_count: number;
  kudos_sent_count: number;
  hearts_received_count: number;
  secret_box_opened_count: number;
  secret_box_unopened_count: number;
  stars: number;
}

/**
 * Derive the Sun* hero title (badge) purely from the number of kudos received.
 * There is no stored `title` column — this is the single source of truth.
 *   1–4 → New Hero · 5–9 → Rising Hero · 10–20 → Super Hero · >20 → Legend Hero
 *   (0 received → New Hero)
 */
export function deriveTitle(kudosReceived: number): string {
  if (kudosReceived > 20) return "Legend Hero";
  if (kudosReceived >= 10) return "Super Hero";
  if (kudosReceived >= 5) return "Rising Hero";
  return "New Hero";
}

function clampStar(n: number): StarLevel {
  if (n >= 3) return 3;
  if (n === 2) return 2;
  if (n === 1) return 1;
  return 0;
}

export function mapMember(row: MemberRow): Member {
  const stars = clampStar(row.stars ?? 0);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url ?? PLACEHOLDER_AVATAR,
    department: row.department ?? "",
    title: deriveTitle(row.kudos_received_count),
    stars,
    kudosReceived: row.kudos_received_count,
    kudosSent: row.kudos_sent_count,
    heartsReceived: row.hearts_received_count,
    secretBoxOpened: row.secret_box_opened_count,
    secretBoxUnopened: row.secret_box_unopened_count,
  };
}

/** A `hashtags` row (possibly nested under kudos_hashtags). */
export interface HashtagRow {
  id: number;
  label: string;
}

export function mapHashtag(row: HashtagRow): Hashtag {
  return { id: String(row.id), label: row.label };
}

/** A `kudos` row with embedded sender/receiver members + hashtags. */
export interface KudosRow {
  id: string;
  sender_id: string;
  title: string | null;
  content: string;
  images: string[] | null;
  heart_count: number;
  created_at: string;
  is_anonymous: boolean | null;
  anonymous_name: string | null;
  sender: MemberRow;
  receiver: MemberRow;
  kudos_hashtags?: { hashtags: HashtagRow | null }[] | null;
}

/**
 * Map a kudos row to a KudosCard.
 * `likedKudosIds` = set of kudos ids the current user has hearted;
 * `currentUserId` = the viewer's member id (for isMine).
 */
export function mapKudos(
  row: KudosRow,
  likedKudosIds: Set<string>,
  currentUserId: string | null,
): KudosCard {
  const hashtags = (row.kudos_hashtags ?? [])
    .map((kh) => kh.hashtags)
    .filter((h): h is HashtagRow => h != null)
    .map(mapHashtag);

  return {
    id: row.id,
    sender: mapMember(row.sender),
    receiver: mapMember(row.receiver),
    title: row.title ?? null,
    content: row.content,
    createdAt: row.created_at,
    hashtags,
    images: row.images ?? [],
    heartCount: row.heart_count,
    likedByMe: likedKudosIds.has(row.id),
    isMine: currentUserId != null && row.sender_id === currentUserId,
    isAnonymous: row.is_anonymous ?? false,
    anonymousName: row.anonymous_name ?? null,
  };
}

/** Map a member row to a Spotlight word-cloud node (placeholder positions). */
export function mapSpotlightNode(
  row: Pick<MemberRow, "id" | "name" | "kudos_received_count">,
  index: number,
): SpotlightNode {
  const count = row.kudos_received_count ?? 0;
  // Bucket received-count into a 1–5 font weight for layout variety.
  const weight = Math.max(1, Math.min(5, Math.ceil(count / 12)));
  return {
    id: row.id,
    name: row.name,
    receivedAt: new Date().toISOString(),
    highlighted: index === 0,
    weight,
  };
}
