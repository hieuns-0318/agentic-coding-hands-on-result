-- ============================================================================
-- Row Level Security (idempotent)
-- Board is public-read to any authenticated user. All writes to hearts/members
-- go ONLY through SECURITY DEFINER RPCs (toggle_heart, sync_member_profile) —
-- no direct INSERT/UPDATE/DELETE policies on those tables.
-- ============================================================================

alter table public.members        enable row level security;
alter table public.kudos          enable row level security;
alter table public.hearts         enable row level security;
alter table public.hashtags       enable row level security;
alter table public.kudos_hashtags enable row level security;
alter table public.departments    enable row level security;
alter table public.special_days   enable row level security;
alter table public.gift_recipients enable row level security;

-- Helper: create a "select to authenticated using(true)" policy if absent.
do $$
declare
  t text;
  pol text;
  tbls text[] := array[
    'members','kudos','hearts','hashtags','kudos_hashtags',
    'departments','special_days','gift_recipients'
  ];
begin
  foreach t in array tbls loop
    pol := t || '_select';
    if not exists (
      select 1 from pg_policies where schemaname = 'public' and tablename = t and policyname = pol
    ) then
      execute format(
        'create policy %I on public.%I for select to authenticated using (true)', pol, t
      );
    end if;
  end loop;
end $$;

-- kudos INSERT: a user may only insert kudos as themselves (future create flow;
-- kudos are seeded in v1). hearts/members have NO write policies by design.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'kudos' and policyname = 'kudos_insert_self'
  ) then
    execute 'create policy kudos_insert_self on public.kudos
             for insert to authenticated with check ((select auth.uid()) = sender_id)';
  end if;
end $$;
