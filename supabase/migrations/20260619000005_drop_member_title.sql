-- ============================================================================
-- Drop the members.title column (idempotent).
-- The hero title/badge is now derived purely from kudos_received_count in the
-- app layer (lib/kudos/mappers.ts deriveTitle): 1–4 New, 5–9 Rising,
-- 10–20 Super, >20 Legend. This migration removes the now-unused stored column
-- from databases provisioned before the change (no-op on fresh DBs).
-- ============================================================================

alter table public.members drop column if exists title;
