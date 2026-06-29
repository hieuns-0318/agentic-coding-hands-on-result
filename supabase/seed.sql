-- ============================================================================
-- Seed data (idempotent). Re-runnable: lookup tables use ON CONFLICT DO NOTHING;
-- the kudos volume block is guarded by a "kudos is empty" check.
--
-- Seeded members use FIXED uuids (NOT auth.users ids) with placeholder local
-- avatars. The real signed-in viewer's row is provisioned at runtime by the
-- sync_member_profile RPC, not here.
-- ============================================================================

-- DEPARTMENTS ---------------------------------------------------------------
insert into public.departments (code) values
  ('CEVC1'), ('CEVC2'), ('CEVC3'), ('CEVC4'), ('OPD'), ('Infra')
on conflict (code) do nothing;

-- HASHTAGS ------------------------------------------------------------------
-- Fixed default list (screen p9zO-c4a4x). Users pick from these only — the
-- create_kudos RPC rejects any label not present here. First = '#Toàn diện'.
insert into public.hashtags (label) values
  ('#Toàn diện'), ('#Giỏi chuyên môn'), ('#Hiệu suất cao'), ('#Truyền cảm hứng'),
  ('#Cống hiến'), ('#Aim High'), ('#Be Agile'), ('#Wasshoi'), ('#Hướng mục tiêu'),
  ('#Hướng khách hàng'), ('#Chuẩn quy trình'), ('#Giải pháp sáng tạo'), ('#Quản lý xuất sắc')
on conflict (label) do nothing;

-- SPECIAL DAYS --------------------------------------------------------------
insert into public.special_days (day, multiplier) values
  ('2025-12-31', 2)
on conflict (day) do nothing;

-- MEMBERS (fixed uuids, placeholder avatars, counters drive stars) ----------
insert into public.members
  (id, email, name, avatar_url, department,
   kudos_received_count, kudos_sent_count, hearts_received_count,
   secret_box_opened_count, secret_box_unopened_count)
values
  ('00000000-0000-0000-0000-000000000001','nguyen.sy.hieu+aidd01@sun-asterisk.com','Nguyễn Sỹ Hiếu 01','/kudos/avatar-1.png','CEVC1',55,40,210, 3,1),
  ('00000000-0000-0000-0000-000000000002','nguyen.sy.hieu+aidd02@sun-asterisk.com','Nguyễn Sỹ Hiếu 02','/kudos/avatar-2.png','CEVC1',22,15,88, 2,2),
  ('00000000-0000-0000-0000-000000000003','nguyen.sy.hieu+aidd03@sun-asterisk.com','Nguyễn Sỹ Hiếu 03','/kudos/avatar-2.png','CEVC2',12,9,40, 1,1),
  ('00000000-0000-0000-0000-000000000004','nguyen.sy.hieu+aidd04@sun-asterisk.com','Nguyễn Sỹ Hiếu 04','/kudos/avatar-1.png','CEVC2',20,12,72, 2,0),
  ('00000000-0000-0000-0000-000000000005','nguyen.sy.hieu+aidd05@sun-asterisk.com','Nguyễn Sỹ Hiếu 05','/kudos/avatar-2.png','CEVC3',51,30,190, 4,1),
  ('00000000-0000-0000-0000-000000000006','nguyen.sy.hieu+aidd06@sun-asterisk.com','Nguyễn Sỹ Hiếu 06','/kudos/avatar-1.png','CEVC3',6,4,18, 0,3),
  ('00000000-0000-0000-0000-000000000007','nguyen.sy.hieu+aidd07@sun-asterisk.com','Nguyễn Sỹ Hiếu 07','/kudos/avatar-2.png','CEVC4',24,14,90, 2,1),
  ('00000000-0000-0000-0000-000000000008','nguyen.sy.hieu+aidd08@sun-asterisk.com','Nguyễn Sỹ Hiếu 08','/kudos/avatar-1.png','CEVC4',11,7,33, 1,2),
  ('00000000-0000-0000-0000-000000000009','nguyen.sy.hieu+aidd09@sun-asterisk.com','Nguyễn Sỹ Hiếu 09','/kudos/avatar-2.png','OPD',60,45,240, 5,0),
  ('00000000-0000-0000-0000-000000000010','nguyen.sy.hieu+aidd10@sun-asterisk.com','Nguyễn Sỹ Hiếu 10','/kudos/avatar-1.png','OPD',9,6,27, 1,1),
  ('00000000-0000-0000-0000-000000000011','nguyen.sy.hieu+aidd11@sun-asterisk.com','Nguyễn Sỹ Hiếu 11','/kudos/avatar-2.png','Infra',21,13,80, 2,2),
  ('00000000-0000-0000-0000-000000000012','nguyen.sy.hieu+aidd12@sun-asterisk.com','Nguyễn Sỹ Hiếu 12','/kudos/avatar-1.png','Infra',14,8,52, 1,0),
  ('00000000-0000-0000-0000-000000000013','nguyen.sy.hieu+aidd13@sun-asterisk.com','Nguyễn Sỹ Hiếu 13','/kudos/avatar-2.png','CEVC1',7,5,21, 0,2),
  ('00000000-0000-0000-0000-000000000014','nguyen.sy.hieu+aidd14@sun-asterisk.com','Nguyễn Sỹ Hiếu 14','/kudos/avatar-1.png','CEVC2',26,17,98, 3,1),
  ('00000000-0000-0000-0000-000000000015','nguyen.sy.hieu+aidd15@sun-asterisk.com','Nguyễn Sỹ Hiếu 15','/kudos/avatar-2.png','CEVC3',13,10,49, 1,1)
on conflict (id) do nothing;

-- VOLUME: kudos + join + hearts + gift recipients (only when kudos is empty) -
do $$
declare
  ids uuid[];
  ht  int[];
  g   int;
  kid uuid;
  sender uuid;
  receiver uuid;
  sample text := 'Cảm ơn người em bình thường nhưng phi thường :D Cảm ơn sự chăm chỉ, '
              || 'cẩn mẫn và luôn cố gắng hoàn thành tốt mọi công việc được giao.';
begin
  if (select count(*) from public.kudos) > 0 then
    return;
  end if;

  ids := array(select id from public.members order by id);          -- 15 fixed uuids
  ht  := array(select id from public.hashtags order by id);          -- hashtag ids (any count)

  -- 36 kudos spread over time; sender/receiver offset by 5 (never equal mod 15)
  for g in 0..35 loop
    sender   := ids[1 + (g % 15)];
    receiver := ids[1 + ((g + 5) % 15)];
    insert into public.kudos (sender_id, receiver_id, content, images, heart_count, created_at)
    values (
      sender, receiver, sample || ' (#' || g || ')',
      case when g % 2 = 0 then array['/kudos/gallery-sample.png'] else '{}'::text[] end,
      (g * 37) % 1000,
      now() - (g || ' hours')::interval
    )
    returning id into kid;

    -- 1–2 hashtags per kudos (modulo the actual hashtag count)
    insert into public.kudos_hashtags (kudos_id, hashtag_id)
    values (kid, ht[1 + (g % array_length(ht, 1))])
    on conflict do nothing;
    if g % 3 = 0 and array_length(ht, 1) > 1 then
      insert into public.kudos_hashtags (kudos_id, hashtag_id)
      values (kid, ht[1 + ((g + 2) % array_length(ht, 1))])
      on conflict do nothing;
    end if;
  end loop;

  -- a few hearts from one uninvolved member (placeholder; counters set on member rows)
  insert into public.hearts (kudos_id, member_id, delta)
  select k.id, ids[9], 1
  from public.kudos k
  where k.sender_id <> ids[9] and k.receiver_id <> ids[9]
  order by k.created_at desc
  limit 5
  on conflict do nothing;

  -- gift recipients leaderboard (10 placeholder rows)
  insert into public.gift_recipients (member_id, description, created_at)
  select ids[i], 'Nhận được 1 áo phông SAA', now() - (i || ' minutes')::interval
  from generate_series(1, 10) as i;
end $$;
