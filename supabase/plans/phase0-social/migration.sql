-- Phase 0 social: first-party usage counts and no-account challenge links (?c=).
-- DRAFT, NOT APPLIED. Needs Luke's OK, the privacy notice update, and Lawyer review first.
-- Conventions match the board/field migrations:
--   * every new table is in schema private, RLS enabled, no policies (deny-all for anon/authenticated);
--   * anon and authenticated get no table, sequence, or function privilege;
--   * one new login role, social_runtime (noinherit, no password in git), may execute only the
--     security-definer entry points the "social" Edge Function calls;
--   * security definer functions pin search_path = ''.
-- Usage counts are daily totals only: no device ID, IP, user agent, or per-player row is stored.
begin;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'social_runtime') then
    create role social_runtime login noinherit connection limit 10;
  end if;
end $$;

create schema if not exists private;
grant usage on schema private to social_runtime;

-- Daily counters. detail is a short fixed label such as 'copy' or 'd1', never free text from a player.
create table if not exists private.usage_daily (
  day_key date not null,
  event text not null check (event in ('finish', 'share', 'challenge_open', 'challenge_finish', 'return')),
  detail text not null default '' check (detail ~ '^[a-z0-9_]{0,16}$'),
  n bigint not null default 0 check (n >= 0),
  updated_at timestamptz not null default now(),
  primary key (day_key, event, detail)
);
alter table private.usage_daily enable row level security;

-- One challenge per browser per New York day. challenger is a random per-browser ID used only for
-- dedupe and rate limits; challenge_get never returns it.
create table if not exists private.challenges (
  code text primary key check (code ~ '^[0-9A-HJKMNP-TV-Z]{7}$'),
  day_key date not null,
  challenger text not null check (challenger ~ '^[0-9a-f]{32}$'),
  display_name text check (display_name is null or char_length(display_name) between 1 and 24),
  score int not null,
  scores int[] not null,
  created_at timestamptz not null default now(),
  constraint challenges_scores_shape check (
    array_length(scores, 1) = 5 and array_ndims(scores) = 1
    and scores[1] between 0 and 1000 and scores[2] between 0 and 1000 and scores[3] between 0 and 1000
    and scores[4] between 0 and 1000 and scores[5] between 0 and 1000
    and score = scores[1] + scores[2] + scores[3] + scores[4] + scores[5]),
  constraint challenges_one_per_day unique (challenger, day_key)
);
alter table private.challenges enable row level security;
create index if not exists challenges_created_at on private.challenges (created_at);

-- Fixed-window rate limits for the social function (global and per challenger).
create table if not exists private.social_rate (
  bucket text not null,
  window_start timestamptz not null,
  n int not null default 0,
  primary key (bucket, window_start)
);
alter table private.social_rate enable row level security;

revoke all on private.usage_daily, private.challenges, private.social_rate from public, anon, authenticated;

create or replace function private.social_bump(p_bucket text, p_window interval, p_max int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sec double precision := extract(epoch from p_window);
  v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / v_sec) * v_sec);
  v_n int;
begin
  insert into private.social_rate (bucket, window_start, n) values (p_bucket, v_start, 1)
  on conflict (bucket, window_start) do update set n = private.social_rate.n + 1
  returning n into v_n;
  return v_n <= p_max;
end;
$$;

-- The game day is New York time. Accept yesterday..tomorrow so a run that ends around midnight still counts.
create or replace function private.social_day_ok(p_day date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_day is not null
     and p_day between (timezone('America/New_York', now()))::date - 1 and (timezone('America/New_York', now()))::date + 1;
$$;

create or replace function private.usage_record(p_event text, p_day date, p_detail text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_detail text := coalesce(p_detail, '');
begin
  if p_event is null or p_event not in ('finish', 'share', 'challenge_open', 'challenge_finish', 'return') then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;
  if not private.social_day_ok(p_day) then return jsonb_build_object('ok', false, 'error', 'invalid_input'); end if;
  if v_detail !~ '^[a-z0-9_]{0,16}$' then v_detail := ''; end if;
  if not private.social_bump('usage', interval '1 minute', 3000) then return jsonb_build_object('ok', false, 'error', 'rate_limited'); end if;
  insert into private.usage_daily (day_key, event, detail, n) values (p_day, p_event, v_detail, 1)
  on conflict (day_key, event, detail) do update set n = private.usage_daily.n + 1, updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function private.challenge_new_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_alpha constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  v_bytes bytea := uuid_send(gen_random_uuid());
  v_out text := '';
  v_i int;
begin
  -- bytes 0-5 and 10 of a v4 UUID are fully random (bytes 6 and 8 carry version/variant bits).
  foreach v_i in array array[0, 1, 2, 3, 4, 5, 10] loop
    v_out := v_out || substr(v_alpha, (get_byte(v_bytes, v_i) % 32) + 1, 1);
  end loop;
  return v_out;
end;
$$;

create or replace function private.challenge_create(p_challenger text, p_day date, p_name text, p_scores int[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := null;
  v_check jsonb;
  v_code text;
  v_total int;
  v_try int := 0;
begin
  if p_challenger is null or p_challenger !~ '^[0-9a-f]{32}$' or not private.social_day_ok(p_day)
     or p_scores is null or array_length(p_scores, 1) is distinct from 5 or array_ndims(p_scores) <> 1
     or exists (select 1 from unnest(p_scores) s where s is null or s < 0 or s > 1000) then
    return jsonb_build_object('ok', false, 'error', 'invalid_input');
  end if;
  if not private.social_bump('challenge', interval '1 minute', 600) then return jsonb_build_object('ok', false, 'error', 'rate_limited'); end if;
  if not private.social_bump('challenger:' || p_challenger, interval '1 hour', 20) then return jsonb_build_object('ok', false, 'error', 'rate_limited'); end if;
  v_total := p_scores[1] + p_scores[2] + p_scores[3] + p_scores[4] + p_scores[5];
  -- Same name filter as the public leaderboard. A rejected or missing name is stored as null ("your friend").
  if p_name is not null and btrim(p_name) <> '' then
    begin
      v_check := private.board_check_name(p_name);
      if (v_check ->> 'ok') = 'true' and coalesce(v_check ->> 'skip', 'false') <> 'true' and char_length(v_check ->> 'name') between 1 and 24 then
        v_name := v_check ->> 'name';
      end if;
    exception when others then
      v_name := null;
    end;
  end if;
  select code into v_code from private.challenges where challenger = p_challenger and day_key = p_day;
  if v_code is not null then
    update private.challenges set scores = p_scores, score = v_total, display_name = v_name where code = v_code;
    return jsonb_build_object('ok', true, 'code', v_code);
  end if;
  loop
    v_try := v_try + 1;
    v_code := private.challenge_new_code();
    begin
      insert into private.challenges (code, day_key, challenger, display_name, score, scores)
      values (v_code, p_day, p_challenger, v_name, v_total, p_scores);
      return jsonb_build_object('ok', true, 'code', v_code);
    exception when unique_violation then
      -- A second tab may have created this browser's row first: hand back that code.
      select code into v_code from private.challenges where challenger = p_challenger and day_key = p_day;
      if v_code is not null then return jsonb_build_object('ok', true, 'code', v_code); end if;
      if v_try >= 5 then return jsonb_build_object('ok', false, 'error', 'db_error'); end if;
    end;
  end loop;
end;
$$;

-- Public read by code. Returns only what the challenge banner and head-to-head card need:
-- never the challenger ID, creation time, or any other day.
create or replace function private.challenge_get(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row private.challenges%rowtype;
begin
  if p_code is null or p_code !~ '^[0-9A-HJKMNP-TV-Z]{7}$' then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if not private.social_bump('challenge_get', interval '1 minute', 3000) then return jsonb_build_object('ok', false, 'error', 'rate_limited'); end if;
  select * into v_row from private.challenges where code = p_code and created_at > now() - interval '30 days';
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  return jsonb_build_object('ok', true, 'day', to_char(v_row.day_key, 'YYYY-MM-DD'), 'name', v_row.display_name, 'score', v_row.score, 'scores', to_jsonb(v_row.scores));
end;
$$;

-- Retention: challenge links expire after 30 days; rate windows after 1 day. Counters hold no personal data.
create or replace function private.retain_social()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n int;
begin
  delete from private.challenges where created_at < now() - interval '30 days';
  get diagnostics v_n = row_count;
  delete from private.social_rate where window_start < now() - interval '1 day';
  return v_n;
end;
$$;

revoke all on function private.social_bump(text, interval, int) from public, anon, authenticated;
revoke all on function private.social_day_ok(date) from public, anon, authenticated;
revoke all on function private.challenge_new_code() from public, anon, authenticated;
revoke all on function private.usage_record(text, date, text) from public, anon, authenticated;
revoke all on function private.challenge_create(text, date, text, int[]) from public, anon, authenticated;
revoke all on function private.challenge_get(text) from public, anon, authenticated;
revoke all on function private.retain_social() from public, anon, authenticated;

grant execute on function private.usage_record(text, date, text) to social_runtime;
grant execute on function private.challenge_create(text, date, text, int[]) to social_runtime;
grant execute on function private.challenge_get(text) to social_runtime;
grant execute on function private.retain_social() to social_runtime;

commit;
