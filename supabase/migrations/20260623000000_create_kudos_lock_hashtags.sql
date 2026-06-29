-- ============================================================================
-- create_kudos RPC — lock hashtags to the seeded default list (idempotent).
-- Supersedes 20260622000001: the hashtag loop no longer CREATES unknown labels;
-- it looks up each label and raises `hashtag_invalid` (P0008) if not present.
-- Everything else (validation, insert, counters, grants) is unchanged.
-- ============================================================================

create or replace function public.create_kudos(
  p_receiver_id   uuid,
  p_title         text,
  p_content       text,
  p_hashtags      text[],
  p_images        text[] default '{}',
  p_is_anonymous  boolean default false,
  p_anonymous_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid       uuid := (select auth.uid());
  v_kudos_id  uuid;
  v_label     text;
  v_hashtag_id int;
  v_tag_count int;
  v_img_count int := coalesce(array_length(p_images, 1), 0);
begin
  -- Count only NON-BLANK distinct labels so ['', ' '] cannot bypass the 1–5 rule.
  select count(distinct btrim(t)) into v_tag_count
    from unnest(coalesce(p_hashtags, '{}'::text[])) as t
    where btrim(t) <> '';

  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;
  if p_receiver_id is null or not exists (select 1 from members where id = p_receiver_id) then
    raise exception 'receiver_not_found' using errcode = 'P0002';
  end if;
  if v_uid = p_receiver_id then
    raise exception 'self_kudos_forbidden' using errcode = 'P0003';
  end if;
  if p_title is null or btrim(p_title) = '' then
    raise exception 'title_required' using errcode = 'P0004';
  end if;
  if p_content is null or btrim(p_content) = '' then
    raise exception 'content_required' using errcode = 'P0005';
  end if;
  if v_tag_count < 1 or v_tag_count > 5 then
    raise exception 'hashtag_count_invalid' using errcode = 'P0006';
  end if;
  if v_img_count > 5 then
    raise exception 'image_count_invalid' using errcode = 'P0007';
  end if;

  insert into kudos (sender_id, receiver_id, title, content, images, is_anonymous, anonymous_name)
  values (
    v_uid,
    p_receiver_id,
    btrim(p_title),
    p_content,
    coalesce(p_images, '{}'),
    coalesce(p_is_anonymous, false),
    case when coalesce(p_is_anonymous, false) then nullif(btrim(coalesce(p_anonymous_name, '')), '') end
  )
  returning id into v_kudos_id;

  -- Link each hashtag — LOCKED to the seeded list: look up the id, reject unknown
  -- labels (no create-new). Skip blanks, dedupe within the call.
  foreach v_label in array p_hashtags loop
    v_label := btrim(v_label);
    if v_label = '' then
      continue;
    end if;
    select id into v_hashtag_id from hashtags where label = v_label;
    if v_hashtag_id is null then
      raise exception 'hashtag_invalid' using errcode = 'P0008';
    end if;
    insert into kudos_hashtags (kudos_id, hashtag_id)
      values (v_kudos_id, v_hashtag_id)
      on conflict (kudos_id, hashtag_id) do nothing;
  end loop;

  -- Maintain denormalized counters (mirror toggle_heart's pattern).
  update members set kudos_sent_count     = kudos_sent_count + 1     where id = v_uid;
  update members set kudos_received_count = kudos_received_count + 1 where id = p_receiver_id;

  return v_kudos_id;
end;
$$;

revoke execute on function public.create_kudos(uuid, text, text, text[], text[], boolean, text) from public;
grant  execute on function public.create_kudos(uuid, text, text, text[], text[], boolean, text) to authenticated;
