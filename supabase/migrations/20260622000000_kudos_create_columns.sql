-- ============================================================================
-- Create-kudo dialog: new columns on public.kudos (idempotent)
-- Screen: MoMorph ihQ26W78P2 — "Viết Kudo"
--   title          — "Danh hiệu" badge shown as the kudos card category label
--   is_anonymous   — sender chose to hide their identity
--   anonymous_name — display name used when is_anonymous (else null)
-- ============================================================================

alter table public.kudos add column if not exists title          text;
alter table public.kudos add column if not exists is_anonymous   boolean not null default false;
alter table public.kudos add column if not exists anonymous_name  text;
