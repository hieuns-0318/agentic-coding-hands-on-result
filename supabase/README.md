# Supabase — Kudos Live Board data layer

First real backend in this project. Raw SQL migrations + seed, applied with a
small Node `pg` runner (the Supabase CLI / `psql` are **not** required).

## Layout

```
supabase/
├── migrations/
│   ├── 20260619000000_kudos_core.sql        # tables, indexes, generated stars
│   ├── 20260619000001_kudos_rls.sql         # RLS enable + select/insert policies
│   ├── 20260619000002_toggle_heart.sql      # SECURITY DEFINER like/unlike RPC
│   ├── 20260619000003_sync_member_profile.sql # SECURITY DEFINER profile upsert RPC
│   └── 20260619000004_realtime.sql          # add kudos + hearts to realtime publication
└── seed.sql                                 # idempotent demo data
```

## Apply

```bash
yarn db:migrate          # all migrations (in filename order) + seed
yarn db:migrate:schema   # migrations only, skip seed
```

All SQL is **idempotent / re-runnable**: tables use `if not exists`, policies
are guarded by `pg_policies` checks, RPCs use `create or replace`, and the seed's
volume block is skipped once `kudos` has rows.

## Required env (`.env.local`, never committed)

- `DATABASE_URL` — Postgres connection string. **Use the Session pooler URI**
  (`postgresql://postgres.<ref>:<pw>@aws-<n>-<region>.pooler.supabase.com:5432/postgres`).
  The direct host `db.<ref>.supabase.co` is IPv6-only and unreachable from many
  networks (incl. WSL2). The runner connects over SSL.
- `SUPABASE_SERVICE_ROLE_KEY` — used by integration tests for fixture setup
  (bypasses RLS). Server-only; never prefix with `NEXT_PUBLIC_`.

## Design notes

- **`members` has no FK to `auth.users`.** Seeded fictional members use fixed
  UUIDs with placeholder local avatars. The signed-in viewer's row is provisioned
  /refreshed at runtime by `sync_member_profile()` (reads the Google OAuth
  `user_metadata` → `avatar_url`/`name`/`email`), called once per board load.
  This keeps migrations off the `auth` schema and the logic app-testable.
- **All writes to `hearts` and `members` go through SECURITY DEFINER RPCs.**
  There are no direct INSERT/UPDATE/DELETE policies on those tables; `toggle_heart`
  and `sync_member_profile` are the only writers. `toggle_heart` enforces
  no-self-like, one-heart-per-user (composite PK), special-day multiplier, and
  accurate revert (the applied delta is stored on each `hearts` row).
- **`stars`** is a generated/stored column derived from `kudos_received_count`
  (≥50→3, ≥20→2, ≥10→1, else 0).
- **Realtime**: `kudos` + `hearts` are added to the `supabase_realtime`
  publication so the board receives `postgres_changes` (new kudos + count updates).
