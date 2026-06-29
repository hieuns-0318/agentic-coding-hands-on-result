-- ============================================================================
-- Realtime publication (idempotent)
-- Add kudos + hearts to the supabase_realtime publication so the client island
-- receives postgres_changes (new kudos + heart_count updates). RLS still applies
-- to delivered rows; both tables are public-read to authenticated users.
-- ============================================================================

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kudos'
    ) then
      alter publication supabase_realtime add table public.kudos;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'hearts'
    ) then
      alter publication supabase_realtime add table public.hearts;
    end if;
  end if;
end $$;
