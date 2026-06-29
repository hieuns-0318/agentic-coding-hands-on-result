/**
 * Sun* Kudos Live Board — integration contract.
 *
 * These types are the single source of truth shared by:
 *   - Track A (UI components — mock data props)
 *   - Track B (backend — DB query return types, RPC params)
 *   - P11 (integration — wires real queries into UI)
 *
 * Do NOT widen or change signatures without updating both tracks.
 */

// ---------------------------------------------------------------------------
// Core entities
// ---------------------------------------------------------------------------

/** Star tier displayed on a member card. 0 = no star. */
export type StarLevel = 0 | 1 | 2 | 3;

/**
 * A Sun* member / Sunner.
 * `id` maps to Supabase `auth.uid()` for the signed-in user;
 * seeded members use random UUIDs.
 */
export interface Member {
  id: string;
  name: string;
  email: string;
  /** Absolute URL (Google OAuth avatar or placeholder). */
  avatarUrl: string;
  /** e.g. "CEVC10" */
  department: string;
  /** Hero badge, derived from kudosReceived (not stored): New / Rising / Super / Legend Hero. */
  title: string;
  stars: StarLevel;
  kudosReceived: number;
  kudosSent: number;
  heartsReceived: number;
  secretBoxOpened: number;
  secretBoxUnopened: number;
}

/** A hashtag tag on a kudos card, e.g. "#Dedicated" or "IDOL GIỚI TRẺ". */
export interface Hashtag {
  id: string;
  /** Display label including any leading "#". */
  label: string;
}

/** A department filter option, e.g. { id: "dept-1", code: "CEVC10" }. */
export interface Department {
  id: string;
  /** Short department code shown in the filter dropdown. */
  code: string;
}

// ---------------------------------------------------------------------------
// Kudos card
// ---------------------------------------------------------------------------

/** A single kudos post. */
export interface KudosCard {
  id: string;
  sender: Member;
  receiver: Member;
  /** "Danh hiệu" badge — shown as the card category label. Null for legacy rows. */
  title: string | null;
  /** Main text body of the kudos. Sanitized HTML (rich-text editor output). */
  content: string;
  /** ISO 8601 string, e.g. "2025-11-15T09:00:00+07:00". */
  createdAt: string;
  hashtags: Hashtag[];
  /** Image URLs attached to the card (0–n). */
  images: string[];
  heartCount: number;
  /** Whether the current user has liked this card. */
  likedByMe: boolean;
  /** Whether the current user is the sender. */
  isMine: boolean;
  /** Sender chose to hide their identity. */
  isAnonymous: boolean;
  /** Display name shown in place of the sender when isAnonymous (else null). */
  anonymousName: string | null;
}

/**
 * Input for creating a kudos (dialog → createKudosAction → create_kudos RPC).
 * `content` is sanitized HTML; `hashtags` are raw labels (RPC upserts unknown);
 * `images` are public storage URLs already uploaded by the client.
 */
export interface CreateKudosInput {
  receiverId: string;
  title: string;
  content: string;
  hashtags: string[];
  images: string[];
  isAnonymous: boolean;
  anonymousName: string | null;
}

/** Top-5 kudos ranked by hearts — semantically identical to KudosCard. */
export type HighlightKudos = KudosCard;

// ---------------------------------------------------------------------------
// User stats (sidebar)
// ---------------------------------------------------------------------------

/** Aggregate stats shown in the current user's sidebar panel. */
export interface UserStats {
  kudosReceived: number;
  kudosSent: number;
  heartsReceived: number;
  secretBoxOpened: number;
  secretBoxUnopened: number;
}

// ---------------------------------------------------------------------------
// Leaderboards (sidebar)
// ---------------------------------------------------------------------------

/**
 * One entry in a leaderboard list.
 * `description` is a human-readable reward line,
 * e.g. "Nhận được 1 áo phông SAA".
 */
export interface LeaderboardEntry {
  member: Member;
  description: string;
}

/** Leaderboard list shown in the sidebar. */
export interface Leaderboards {
  /** 10 sunners who most recently received a gift. */
  giftRecipients: LeaderboardEntry[];
}

// ---------------------------------------------------------------------------
// Spotlight word cloud
// ---------------------------------------------------------------------------

/**
 * A single node in the Spotlight interactive word cloud.
 * Positioning is handled by d3-cloud at runtime; no x/y stored here.
 * `weight` (1–5) controls font-size variety in the layout.
 */
export interface SpotlightNode {
  id: string;
  name: string;
  /** ISO 8601 string: when this sunner was added to the spotlight. */
  receivedAt: string;
  /** When true, the node is rendered in red as the highlighted name. */
  highlighted?: boolean;
  /** Layout weight 1–5; higher = larger font in the word cloud. */
  weight?: number;
}

/** A recent kudos-received event shown in the spotlight recent list. */
export interface SpotlightRecent {
  time: string;
  name: string;
}

// ---------------------------------------------------------------------------
// Paginated feed
// ---------------------------------------------------------------------------

/** One page of the infinite-scroll kudos feed. */
export interface FeedPage {
  items: KudosCard[];
  /** Cursor for the next page; null when the feed is exhausted. */
  nextCursor: string | null;
}
