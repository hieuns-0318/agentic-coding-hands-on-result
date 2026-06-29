-- ============================================================================
-- Kudos core schema (idempotent / re-runnable)
-- Screen: MoMorph MaZUn5xHXZ — Sun* Kudos Live Board
--
-- members.id is the authenticated user's auth.uid() for real users, and a
-- random/fixed uuid for seeded fictional members. There is NO hard FK to
-- auth.users — this lets us seed fictional members AND key the real viewer's
-- row by auth.uid() (the viewer row is provisioned at runtime by the
-- sync_member_profile RPC, not by seed).
-- ============================================================================

-- MEMBERS -------------------------------------------------------------------
create table if not exists public.members (
  id                        uuid primary key,
  email                     text unique not null,
  name                      text not null,
  avatar_url                text,
  department                text,                       -- e.g. "CEVC10"
  -- No `title` column: the hero title/badge is derived from kudos_received_count
  -- in the app layer (lib/kudos/mappers.ts deriveTitle).
  kudos_received_count      int  not null default 0,
  kudos_sent_count          int  not null default 0,
  hearts_received_count     int  not null default 0,
  secret_box_opened_count   int  not null default 0,
  secret_box_unopened_count int  not null default 0,
  -- Derived star tier, stored for leaderboard/sort performance.
  stars int generated always as (
    case
      when kudos_received_count >= 50 then 3
      when kudos_received_count >= 20 then 2
      when kudos_received_count >= 10 then 1
      else 0
    end
  ) stored,
  created_at                timestamptz not null default now()
);
create index if not exists members_department_idx on public.members(department);
create index if not exists members_stars_idx       on public.members(stars desc);

-- KUDOS ---------------------------------------------------------------------
create table if not exists public.kudos (
  id          uuid primary key default gen_random_uuid(),
  sender_id   uuid not null references public.members(id) on delete cascade,
  receiver_id uuid not null references public.members(id) on delete cascade,
  content     text not null,
  images      text[] not null default '{}',
  heart_count int  not null default 0,
  created_at  timestamptz not null default now(),
  constraint kudos_no_self check (sender_id <> receiver_id)
);
create index if not exists kudos_created_idx  on public.kudos(created_at desc);
create index if not exists kudos_receiver_idx on public.kudos(receiver_id);
create index if not exists kudos_sender_idx   on public.kudos(sender_id);

-- HEARTS (one per user per kudos; delta stores multiplier for accurate revert)
create table if not exists public.hearts (
  kudos_id   uuid not null references public.kudos(id)   on delete cascade,
  member_id  uuid not null references public.members(id) on delete cascade,
  delta      int  not null default 1,                    -- 1 normally, 2 on special day
  created_at timestamptz not null default now(),
  primary key (kudos_id, member_id)
);

-- HASHTAGS + join -----------------------------------------------------------
create table if not exists public.hashtags (
  id    serial primary key,
  label text unique not null                             -- includes any leading "#"
);

create table if not exists public.kudos_hashtags (
  kudos_id   uuid not null references public.kudos(id)    on delete cascade,
  hashtag_id int  not null references public.hashtags(id) on delete cascade,
  primary key (kudos_id, hashtag_id)
);
create index if not exists kudos_hashtags_hashtag_idx on public.kudos_hashtags(hashtag_id);

-- DEPARTMENTS (filter lookup) ----------------------------------------------
create table if not exists public.departments (
  id   serial primary key,
  code text unique not null                              -- e.g. "CEVC10"
);

-- SPECIAL_DAYS (heart multiplier days; admin-seeded, no UI) -----------------
create table if not exists public.special_days (
  day        date primary key,
  multiplier int not null default 2
);

-- GIFT_RECIPIENTS (sidebar leaderboard — placeholder-seeded) ----------------
create table if not exists public.gift_recipients (
  id          serial primary key,
  member_id   uuid not null references public.members(id) on delete cascade,
  description text not null,                             -- e.g. "Nhận được 1 áo phông SAA"
  created_at  timestamptz not null default now()
);
create index if not exists gift_recipients_created_idx on public.gift_recipients(created_at desc);
