/**
 * Sun* Kudos Live Board — Figma-extracted mock fixtures.
 *
 * All sample values come from the MoMorph design (screen MaZUn5xHXZ).
 * Track A (UI phases P2–P6) renders from these until P11 wires real data.
 * Do NOT invent data that is not present in the design.
 */

import type {
  Member,
  Hashtag,
  Department,
  KudosCard,
  HighlightKudos,
  UserStats,
  LeaderboardEntry,
  Leaderboards,
  SpotlightNode,
  SpotlightRecent,
  FeedPage,
} from "./types";
import { deriveTitle } from "./mappers";

// ---------------------------------------------------------------------------
// Hashtags
// ---------------------------------------------------------------------------

export const HASHTAGS: Hashtag[] = [
  { id: "ht-1", label: "IDOL GIỚI TRẺ" },
  { id: "ht-2", label: "#Dedicated" },
  { id: "ht-3", label: "#Inspiring" },
  { id: "ht-4", label: "#TeamPlayer" },
  { id: "ht-5", label: "#Creative" },
];

// ---------------------------------------------------------------------------
// Departments
// ---------------------------------------------------------------------------

export const DEPARTMENTS: Department[] = [
  { id: "dept-1", code: "CEVC10" },
  { id: "dept-2", code: "CEVC11" },
  { id: "dept-3", code: "BSDC01" },
];

// ---------------------------------------------------------------------------
// Members (Figma card names, department "CEVC10", titles from design)
// ---------------------------------------------------------------------------

function makeMember(
  id: string,
  name: string,
  stars: 0 | 1 | 2 | 3,
  avatarSuffix: string,
  received: number,
  sent: number,
): Member {
  return {
    id,
    name,
    email: `${id}@sun-asterisk.com`,
    avatarUrl: `/kudos/${avatarSuffix}`,
    department: "CEVC10",
    title: deriveTitle(received), // derived from kudos received (no stored title)
    stars,
    kudosReceived: received,
    kudosSent: sent,
    heartsReceived: received * 4,
    secretBoxOpened: 2,
    secretBoxUnopened: 1,
  };
}

export const MEMBERS: Member[] = [
  makeMember("m1", "Huỳnh Dương Xuân Nhật", 3, "avatar-1.png", 25, 18),
  makeMember("m2", "Huỳnh Dương Xuân",      2, "avatar-2.png", 14, 10),
  makeMember("m3", "Nguyễn Minh Khoa",      1, "avatar-2.png",  8,  5),
  makeMember("m4", "Trần Thị Bảo Ngọc",     2, "avatar-1.png", 20, 12),
  makeMember("m5", "Lê Văn Tùng",           3, "avatar-2.png", 30, 22),
  makeMember("m6", "Phạm Thị Lan Anh",      1, "avatar-1.png",  6,  4),
];

// Convenience alias — the signed-in user shown in the sidebar
export const CURRENT_USER: Member = MEMBERS[0];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeCard(
  id: string,
  sender: Member,
  receiver: Member,
  content: string,
  hashtags: Hashtag[],
  heartCount: number,
  likedByMe: boolean,
  isMine: boolean,
  images: string[] = [],
): KudosCard {
  return {
    id,
    sender,
    receiver,
    title: hashtags[0]?.label ?? null,
    content,
    createdAt: "2025-11-15T09:00:00+07:00",
    hashtags,
    images,
    heartCount,
    likedByMe,
    isMine,
    isAnonymous: false,
    anonymousName: null,
  };
}

const SAMPLE_CONTENT =
  "Cảm ơn người em bình thường nhưng phi thường :D Cảm ơn sự chăm chỉ, cẩn mẫn và luôn cố gắng hoàn thành tốt mọi công việc được giao. Mong em luôn giữ vững tinh thần đó!";

const GALLERY = ["/kudos/gallery-sample.png"];

// ---------------------------------------------------------------------------
// Highlight Kudos (top-5 by hearts)
// ---------------------------------------------------------------------------

export const HIGHLIGHT_KUDOS: HighlightKudos[] = [
  makeCard("hk1", MEMBERS[1], MEMBERS[0], SAMPLE_CONTENT, [HASHTAGS[0], HASHTAGS[1]], 1000, false, false, GALLERY),
  makeCard("hk2", MEMBERS[2], MEMBERS[1], SAMPLE_CONTENT, [HASHTAGS[2]],              980, true,  false, GALLERY),
  makeCard("hk3", MEMBERS[3], MEMBERS[2], SAMPLE_CONTENT, [HASHTAGS[0]],              870, false, false, GALLERY),
  makeCard("hk4", MEMBERS[4], MEMBERS[3], SAMPLE_CONTENT, [HASHTAGS[1], HASHTAGS[3]], 760, false, false, GALLERY),
  makeCard("hk5", MEMBERS[5], MEMBERS[4], SAMPLE_CONTENT, [HASHTAGS[4]],              640, false, false, GALLERY),
];

// ---------------------------------------------------------------------------
// Feed cards (~12 cards, first page)
// ---------------------------------------------------------------------------

const feedCards: KudosCard[] = Array.from({ length: 12 }, (_, i) => {
  const sender   = MEMBERS[i % MEMBERS.length];
  const receiver = MEMBERS[(i + 1) % MEMBERS.length];
  return makeCard(
    `fc${i + 1}`,
    sender,
    receiver,
    SAMPLE_CONTENT,
    [HASHTAGS[i % HASHTAGS.length]],
    100 + i * 10,
    i % 3 === 0,
    i % 5 === 0,
    i % 2 === 0 ? GALLERY : [],
  );
});

export const FEED_PAGE: FeedPage = {
  items: feedCards,
  nextCursor: "cursor-page-2",
};

// ---------------------------------------------------------------------------
// User stats (sidebar)
// ---------------------------------------------------------------------------

export const USER_STATS: UserStats = {
  kudosReceived: 25,
  kudosSent: 25,
  heartsReceived: 25,
  secretBoxOpened: 25,
  secretBoxUnopened: 25,
};

// ---------------------------------------------------------------------------
// Leaderboards (sidebar)
// ---------------------------------------------------------------------------

function makeLeaderEntry(member: Member): LeaderboardEntry {
  return { member: { ...member, avatarUrl: "/kudos/avatar-leader.png" }, description: "Nhận được 1 áo phông SAA" };
}

const LEADERBOARD_MEMBERS = [...MEMBERS, ...MEMBERS.slice(0, 4)]; // 10 entries

export const LEADERBOARDS: Leaderboards = {
  giftRecipients: LEADERBOARD_MEMBERS.map(makeLeaderEntry),
};

// ---------------------------------------------------------------------------
// Spotlight nodes (~40 nodes, positioned by d3-cloud at runtime)
// Concept total shown in design: 388 KUDOS
// ---------------------------------------------------------------------------

export const SPOTLIGHT_NAMES = [
  "Xuân Nhật", "Bảo Ngọc", "Minh Khoa", "Lan Anh", "Văn Tùng",
  "Thu Hà", "Quốc Bảo", "Thanh Tâm", "Hoài Nam", "Diệu Linh",
  "Phước An", "Khánh Vy", "Trung Hiếu", "Bích Ngọc", "Đức Huy",
  "Mai Anh", "Tuấn Kiệt", "Ngọc Hân", "Gia Huy", "Phương Linh",
];

/**
 * 40 placeholder Sunner entries for the Spotlight word cloud.
 * d3-cloud computes x/y at runtime — no positions stored here.
 * weight = 1 + (i * 7 % 5): deterministic size variety (1–5).
 * Index 7 is highlighted (one red name).
 */
export const SPOTLIGHT_NODES: SpotlightNode[] = Array.from(
  { length: 40 },
  (_, i) => ({
    id: `sn${i + 1}`,
    name: SPOTLIGHT_NAMES[i % SPOTLIGHT_NAMES.length],
    receivedAt: "2025-11-15T09:00:00+07:00",
    highlighted: i === 7,
    weight: 1 + ((i * 7) % 5),
  }),
);

/** Recent kudos-received events shown in the spotlight bottom-left overlay. */
export const SPOTLIGHT_RECENT: SpotlightRecent[] = [
  { time: "08:30 PM", name: "Nguyễn Bá Chức" },
  { time: "08:12 PM", name: "Trần Thị Lan" },
  { time: "07:55 PM", name: "Lê Minh Tuấn" },
  { time: "07:40 PM", name: "Phạm Hoàng Yến" },
  { time: "07:22 PM", name: "Vũ Thanh Hà" },
];

/** Total kudos count displayed in the spotlight section header ("388 KUDOS"). */
export const KUDOS_TOTAL_COUNT = 388;
