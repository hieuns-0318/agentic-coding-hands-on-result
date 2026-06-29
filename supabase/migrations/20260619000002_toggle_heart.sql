-- ============================================================================
-- toggle_heart RPC — SECURITY DEFINER (idempotent via create or replace)
-- Enforces: auth required, no self-like, one-heart-per-user (composite PK),
-- special-day multiplier at like-time, accurate revert on unlike (stored delta),
-- and maintenance of receiver's denormalized hearts_received_count.
-- Returns the authoritative heart_count + whether the caller now likes it.
-- ============================================================================

create or replace function public.toggle_heart(p_kudos_id uuid)
returns table(heart_count int, liked boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid      uuid := (select auth.uid());
  v_sender   uuid;
  v_receiver uuid;
  v_existing int;   -- stored delta of an existing heart (null if not liked)
  v_delta    int;
  v_count    int;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;

  select sender_id, receiver_id into v_sender, v_receiver
  from kudos where id = p_kudos_id;
  if not found then
    raise exception 'kudos_not_found' using errcode = 'P0002';
  end if;
  if v_sender = v_uid then
    raise exception 'self_like_forbidden' using errcode = 'P0003';
  end if;

  select h.delta into v_existing
  from hearts h where h.kudos_id = p_kudos_id and h.member_id = v_uid;

  if found then
    -- Unlike: remove the heart and revert by the exact delta applied at like-time.
    delete from hearts where kudos_id = p_kudos_id and member_id = v_uid;
    update kudos set heart_count = kudos.heart_count - v_existing
      where id = p_kudos_id
      returning kudos.heart_count into v_count;
    update members set hearts_received_count = greatest(members.hearts_received_count - v_existing, 0)
      where id = v_receiver;
    heart_count := v_count;
    liked := false;
    return next;
  else
    -- Like: apply special-day multiplier if today is a special day.
    select coalesce(max(multiplier), 1) into v_delta
      from special_days where day = current_date;
    insert into hearts (kudos_id, member_id, delta) values (p_kudos_id, v_uid, v_delta);
    update kudos set heart_count = kudos.heart_count + v_delta
      where id = p_kudos_id
      returning kudos.heart_count into v_count;
    update members set hearts_received_count = members.hearts_received_count + v_delta
      where id = v_receiver;
    heart_count := v_count;
    liked := true;
    return next;
  end if;
end;
$$;

revoke execute on function public.toggle_heart(uuid) from public;
grant  execute on function public.toggle_heart(uuid) to authenticated;
