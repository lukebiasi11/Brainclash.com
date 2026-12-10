-- Owner-only "bot / real" tags on the daily leaderboard (DRAFT, NOT APPLIED).
-- Luke, Dec 10 2026: "for the fake names can you have a way to show on lukeb screen the fake vs real ones?"
-- Addition: the same tags should show for "Craig".
--
-- What it adds:
--   1. private.board_seed_viewer: a small allowlist of device identities (anonymous Auth user ids)
--      that may see which board rows are filler (seeded). Easy to edit: insert a row to add someone,
--      delete a row to remove them. No code change or redeploy needed to edit it.
--   2. private.board_seed_view(p_uid, p_day, p_section): returns {"allowed": false} for anyone not on
--      the list, and {"allowed": true, "seeded": [row ids...]} for allowed viewers. Row ids are the
--      same "token" values the public board already sends for each row.
--
-- It does NOT change board_public, board_me or board_admin_list, does not touch results, and does not
-- touch private.board_allow / private.board_phrase.
-- Needs Luke's OK before it is applied. The edge function route that calls board_seed_view also needs
-- a deploy (also Luke's OK).

begin;

create table if not exists private.board_seed_viewer (
  auth_uid uuid primary key,
  label text not null check (char_length(label) between 1 and 40),
  added_at timestamptz not null default now()
);
alter table private.board_seed_viewer enable row level security;
revoke all on private.board_seed_viewer from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'board_runtime') then
    revoke all on private.board_seed_viewer from board_runtime;  -- read only through board_seed_view()
  end if;
end $$;

-- Allowlist. Left EMPTY in git on purpose (no device ids committed). After applying, add the devices with:
--   insert into private.board_seed_viewer (auth_uid, label)
--   select distinct auth_uid, display_name from private.board_post
--   where lower(display_name) in ('lukeb', 'craig') and seeded is not true
--   on conflict (auth_uid) do nothing;
-- Remove someone with:  delete from private.board_seed_viewer where label = 'Craig';

create or replace function private.board_seed_view(p_uid uuid, p_day date, p_section text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_section text := coalesce(p_section, '');
  v_seed_on boolean := coalesce((select c.enabled from private.board_seed_config c where c.id), false);
  v_ids jsonb;
begin
  if p_uid is null or not exists (select 1 from private.board_seed_viewer v where v.auth_uid = p_uid) then
    return jsonb_build_object('ok', true, 'allowed', false);
  end if;
  if v_section not in ('overall', 'world', 'history', 'sports', 'word', 'think') then
    return jsonb_build_object('ok', false, 'allowed', true, 'error', 'invalid_section');
  end if;
  if p_day is null or p_day > v_today or p_day < v_today - 30 then
    return jsonb_build_object('ok', true, 'allowed', true, 'day', p_day, 'section', v_section, 'seeded', '[]'::jsonb);
  end if;
  -- Same visibility rules as private.board_public, filler rows only.
  select coalesce(jsonb_agg(p.id order by p.id), '[]'::jsonb)
    into v_ids
  from private.board_post p
  where p.day_key = p_day
    and p.removed_at is null
    and p.name_hidden_at is null
    and p.hidden_at is null
    and p.seeded is true
    and v_seed_on
    and p.posted_at <= now();
  return jsonb_build_object('ok', true, 'allowed', true, 'day', p_day, 'section', v_section, 'seeded', v_ids);
end;
$function$;

revoke all on function private.board_seed_view(uuid, date, text) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'board_runtime') then
    grant execute on function private.board_seed_view(uuid, date, text) to board_runtime;
  end if;
end $$;

commit;
