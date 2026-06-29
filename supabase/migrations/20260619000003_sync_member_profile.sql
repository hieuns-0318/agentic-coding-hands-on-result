-- ============================================================================
-- sync_member_profile RPC — SECURITY DEFINER (idempotent via create or replace)
-- Provisions/refreshes the authenticated caller's own member row from their
-- Google OAuth metadata (avatar_url / name / email). SECURITY DEFINER so it can
-- write members despite the no-direct-write RLS; only profile columns are set,
-- counters/stars are never touched. Called once per board load (P8).
-- ============================================================================

create or replace function public.sync_member_profile()
returns public.members
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid  uuid  := (select auth.uid());
  v_meta jsonb := (select auth.jwt() -> 'user_metadata');
  v_row  public.members;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;

  insert into members (id, email, name, avatar_url)
  values (
    v_uid,
    coalesce(v_meta ->> 'email', v_uid::text || '@sun-asterisk.com'),
    coalesce(v_meta ->> 'full_name', v_meta ->> 'name', 'Sunner'),
    coalesce(v_meta ->> 'avatar_url', v_meta ->> 'picture')
  )
  on conflict (id) do update
    set avatar_url = excluded.avatar_url,
        name       = excluded.name,
        email      = excluded.email
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.sync_member_profile() to authenticated;
