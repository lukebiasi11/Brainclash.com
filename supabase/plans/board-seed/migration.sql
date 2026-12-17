-- Board filler ("seeded") rows for the public daily leaderboard.
-- Luke, Dec 3 2026: "put like 20 fake names and scores every day. Keep the scores varied below 4000."
-- TG-28: real-sounding names, excluded from every rank/stat, preview first.
--
-- NOT APPLIED. Applying this file is safe on its own: it ships with enabled = false,
-- so nothing is generated and no seeded row is shown until the separate enable step.
-- Never touches private.runs, private.attempts, private.dedup, private.day_agg or private.board_agg.

begin;

-- 1. Marker on the board table. Real rows keep seeded = false.
alter table private.board_post
  add column if not exists seeded boolean not null default false;
create index if not exists board_post_seeded_day_idx
  on private.board_post (day_key) where seeded;

-- 2. Kill switch and knobs (single row).
create table if not exists private.board_seed_config (
  id boolean primary key default true check (id),
  enabled boolean not null default false,          -- false: no new plans AND every seeded row is hidden at once
  start_day date,                                  -- first New York day to seed (null = none)
  per_day integer not null default 20 check (per_day between 0 and 40),
  min_total integer not null default 300 check (min_total between 0 and 3950),
  max_total integer not null default 3950 check (max_total between 0 and 3950),  -- hard cap 3,950: nothing at or above 4,000, and the config cannot accept more
  -- Shape of the day's totals: [share of players, fraction of the min..max range]. Linear between points.
  -- Defaults: ~8% under 600, ~73% under 3,000, the rest 3,000..3,950.
  shape jsonb not null default '[[0,0],[0.08,0.082],[0.3,0.33],[0.5,0.507],[0.72,0.726],[0.9,0.877],[1,1]]'::jsonb,
  start_hour integer not null default 7 check (start_hour between 0 and 22),   -- ET
  end_hour integer not null default 23 check (end_hour between 1 and 23),     -- ET, last row by end_hour:45
  updated_at timestamptz not null default now(),
  check (min_total <= max_total and start_hour < end_hour)
);
insert into private.board_seed_config (id) values (true) on conflict (id) do nothing;

-- 3. Name pool (checked against private.board_name_status and the auto-name word lists).
create table if not exists private.board_seed_name (
  name text primary key check (char_length(name) between 3 and 20)
);

-- 4. One row per planned New York day (idempotency).
create table if not exists private.board_seed_day (
  day_key date primary key,
  planned integer not null,
  created_at timestamptz not null default now()
);

alter table private.board_seed_config enable row level security;
alter table private.board_seed_name enable row level security;
alter table private.board_seed_day enable row level security;
revoke all on private.board_seed_config, private.board_seed_name, private.board_seed_day from public, anon, authenticated;

insert into private.board_seed_name (name) values
  ('Megan Ross'),
  ('Kevin Duffy'),
  ('Sarah K'),
  ('mattyp'),
  ('Jenna Lopez'),
  ('tbrennan'),
  ('Carlos M'),
  ('ashleyr'),
  ('Nate Fischer'),
  ('kellyo'),
  ('Brian Walsh'),
  ('Hannah G'),
  ('jmorales'),
  ('Steph C'),
  ('Lauren Price'),
  ('Kristen'),
  ('Marcus Hill'),
  ('emily w'),
  ('Tony Russo'),
  ('bethany'),
  ('Jake Sullivan'),
  ('Priya S'),
  ('Olivia Grant'),
  ('Maddie'),
  ('Derek L'),
  ('Alyssa Kim'),
  ('jpk'),
  ('Tara Quinn'),
  ('Sam Patel'),
  ('nicole b'),
  ('Andrew Cole'),
  ('Becca'),
  ('Luis R'),
  ('katiemac'),
  ('Josh Turner'),
  ('Gabby'),
  ('Rich Moran'),
  ('Erin Walsh'),
  ('dmoney'),
  ('Natalie V'),
  ('Pete Ramos'),
  ('Caroline'),
  ('Will Barrett'),
  ('shannon'),
  ('Mario'),
  ('Jess T'),
  ('Kyle Benson'),
  ('Monica'),
  ('Ben Lafferty'),
  ('Allie J'),
  ('tkelly'),
  ('Vanessa R'),
  ('Joe Pagano'),
  ('Courtney'),
  ('Rob DiNapoli'),
  ('mel g'),
  ('Zach H'),
  ('Amanda Stone'),
  ('Diana'),
  ('Frank C'),
  ('Kara Lynch'),
  ('stevo'),
  ('Melissa Ortiz'),
  ('Brendan'),
  ('Jill Murphy'),
  ('Marcy'),
  ('Tyler N'),
  ('Rosa Delgado'),
  ('billyb'),
  ('Heather'),
  ('Nick Costa'),
  ('Lindsey'),
  ('Paulie'),
  ('Kim Nguyen'),
  ('Jordan W'),
  ('Dom'),
  ('Tess'),
  ('Lexi'),
  ('Mo Hassan'),
  ('Colleen'),
  ('Big Al'),
  ('Shawn R'),
  ('Carly'),
  ('Ethan Brooks'),
  ('Nina'),
  ('Vince'),
  ('Amy Chen'),
  ('Sully'),
  ('Jackie Dunn'),
  ('Marissa'),
  ('Ian'),
  ('Paige'),
  ('DJ Reed'),
  ('Lucy'),
  ('Owen'),
  ('Bridget'),
  ('Trevor'),
  ('Kat Morales'),
  ('Joey'),
  ('Mandy'),
  ('Cory'),
  ('Leah Stein'),
  ('Fran'),
  ('Raj'),
  ('Teddy'),
  ('Gina M'),
  ('Mac'),
  ('Abby'),
  ('Sean O'),
  ('Tina'),
  ('Javi'),
  ('Kris'),
  ('Dee'),
  ('Hector'),
  ('Mia'),
  ('Jo Jo'),
  ('Lenny'),
  ('Cass'),
  ('Phil'),
  ('Renee'),
  ('nana b'),
  ('Coach K'),
  ('grandpa joe'),
  ('Aunt Linda'),
  ('Mrs D'),
  ('quizqueen'),
  ('jmac22'),
  ('bigsal'),
  ('mjones'),
  ('lizzy'),
  ('anna b'),
  ('cal'),
  ('sammy'),
  ('gio'),
  ('rocco'),
  ('vinnie'),
  ('beth s'),
  ('rick'),
  ('marty'),
  ('ellie'),
  ('juju'),
  ('nonna'),
  ('pops'),
  ('bubba'),
  ('skip'),
  ('duke'),
  ('Coop')
on conflict (name) do nothing;

-- 5. Score split: five category scores (World, Time Warp, MVP, Word Nerd, Slot 5) that sum to p_total.
create or replace function private.board_seed_split(p_total integer)
 returns integer[]
 language plpgsql
 volatile
 set search_path to ''
as $function$
declare
  v_mvp int[] := array[0,133,250,320,350,400,437,483,517,570,600,617,650,670,733,750,767,803,867,920,1000];
  w float8[];
  s int[];
  v_sum float8;
  v_res int;
  v_room int;
  i int;
  v_try int;
  v_order int[] := array[4,1,5,3,2];
  v_wr_cap constant int := 965;   -- Luke, Dec 17 2026: filler bots never score 1,000 on World Rush
begin
  if p_total is null or p_total < 0 or p_total > 5000 then
    return null;
  end if;
  for v_try in 1..40 loop
    w := array[0.6 + random()*0.8, 0.5 + random()*1.0, 0.4 + random()*1.2, 0.3 + random()*1.4, 0.3 + random()*1.4];
    v_sum := w[1]+w[2]+w[3]+w[4]+w[5];
    s := array[0,0,0,0,0];
    for i in 1..5 loop
      s[i] := least(case when i = 1 then v_wr_cap else 1000 end, greatest(0, round(p_total * w[i] / v_sum)::int));
    end loop;
    s[2] := least(1000, (round(s[2] / 100.0) * 100)::int);                 -- Time Warp moves in 100s
    s[3] := (select m from unnest(v_mvp) m order by abs(m - s[3]), random() limit 1);  -- MVP clue values
    v_res := p_total - (s[1]+s[2]+s[3]+s[4]+s[5]);
    -- Absorb the remainder in Word Nerd, World Rush, then Slot 5 (free-form scores).
    foreach i in array array[4,1,5] loop
      exit when v_res = 0;
      if v_res > 0 then
        v_room := least(v_res, (case when i = 1 then v_wr_cap else 1000 end) - s[i]);
      else
        v_room := greatest(v_res, -s[i]);
      end if;
      s[i] := s[i] + v_room;
      v_res := v_res - v_room;
    end loop;
    if v_res = 0 then
      return s;
    end if;
  end loop;
  return null;
end;
$function$;

-- Totals follow the config's shape: u in 0..1 -> min_total + fraction * (max_total - min_total).
create or replace function private.board_seed_quantile(p_u float8, p_shape jsonb, p_min int, p_max int)
 returns integer
 language plpgsql
 immutable
 set search_path to ''
as $function$
declare
  a float8; fa float8; b float8; fb float8; i int; n int := jsonb_array_length(p_shape);
begin
  for i in 1..n - 1 loop
    a := (p_shape -> (i - 1) ->> 0)::float8; fa := (p_shape -> (i - 1) ->> 1)::float8;
    b := (p_shape -> i ->> 0)::float8; fb := (p_shape -> i ->> 1)::float8;
    if p_u <= b or i = n - 1 then
      return least(p_max, greatest(p_min,
        round(p_min + (fa + (fb - fa) * least(1, greatest(0, (p_u - a) / nullif(b - a, 0)))) * (p_max - p_min))::int));
    end if;
  end loop;
  return p_min;
end;
$function$;

-- 6. Plan one New York day: insert ~per_day seeded rows with future posted_at times.
--    p_now is only for previews/tests; the tick always passes the real clock.
--    Rows stay hidden until posted_at <= now(). Idempotent: a planned day is never planned again.
create or replace function private.board_seed_plan(p_day date, p_now timestamptz default now())
 returns integer
 language plpgsql
 volatile
 security definer
 set search_path to ''
as $function$
declare
  c private.board_seed_config%rowtype;
  v_today date := (timezone('America/New_York', p_now))::date;
  v_start timestamptz;
  v_end timestamptz;
  v_from timestamptz;
  v_span float8;
  v_n int;
  v_catch int := 0;
  v_name text;
  v_total int;
  v_scores int[];
  v_at timestamptz;
  v_u float8;
  v_done int := 0;
  v_totals int[];
  i int;
begin
  select * into c from private.board_seed_config where id;
  if not found or not c.enabled or c.start_day is null or p_day is null
     or p_day < c.start_day or p_day <> v_today then
    return 0;
  end if;
  perform pg_advisory_xact_lock(hashtext('board_seed:' || p_day::text));
  if exists (select 1 from private.board_seed_day where day_key = p_day) then
    return 0;
  end if;
  v_start := (p_day + make_interval(hours => c.start_hour)) at time zone 'America/New_York';
  v_end := (p_day + make_interval(hours => c.end_hour, mins => 45)) at time zone 'America/New_York';
  v_from := greatest(v_start, p_now + interval '1 minute');
  v_n := c.per_day;
  if v_from >= v_end - interval '20 minutes' then
    insert into private.board_seed_day (day_key, planned) values (p_day, 0);
    return 0;
  end if;
  v_span := extract(epoch from (v_end - v_from));
  -- Enabled mid-day: a share of the rows "already played" and appear within the next 30 minutes.
  if v_from > v_start then
    v_catch := greatest(1, round(v_n * extract(epoch from (v_from - v_start)) / extract(epoch from (v_end - v_start)))::int);
  end if;
  -- Totals: one draw per equal slice of the shape (stratified), so every day has a few very low scores,
  -- most below 3,000 and some in 3,000..3,950; never above max_total (<= 3,950 by check). Shuffled.
  select array_agg(private.board_seed_quantile(u, c.shape, c.min_total, c.max_total) order by random()) into v_totals
    from (select (k - 1 + (0.02 + random() * 0.96)) / v_n as u from generate_series(1, v_n) k) q;
  for i in 1..v_n loop
    -- Name: unused today (real or seeded, any case), never a real player's name on any day.
    select s.name into v_name
      from private.board_seed_name s
      where not exists (select 1 from private.board_post b
                          where b.day_key = p_day and lower(b.display_name) = lower(s.name))
        and not exists (select 1 from private.board_post b
                          where b.seeded is not true and lower(b.display_name) = lower(s.name))
      order by (exists (select 1 from private.board_post b
                          where b.seeded and b.day_key between p_day - 2 and p_day - 1
                            and b.display_name = s.name)), random()
      limit 1;
    exit when v_name is null;
    v_total := v_totals[i];
    v_scores := private.board_seed_split(v_total);
    continue when v_scores is null;
    -- Time: catch-up rows in the next 30 minutes, the rest spread over the day with an evening lean.
    if i <= v_catch then
      v_at := v_from + random() * least(interval '30 minutes', v_end - v_from);
    else
      v_u := random();
      if random() < 0.3 then v_u := sqrt(v_u); end if;
      v_at := v_from + make_interval(secs => v_span * v_u);
    end if;
    insert into private.board_post (day_key, auth_uid, display_name, player_tag, scores, total, posted_at, seeded)
      values (p_day, gen_random_uuid(), v_name, null, v_scores, v_total, v_at, true);
    v_done := v_done + 1;
  end loop;
  insert into private.board_seed_day (day_key, planned) values (p_day, v_done);
  return v_done;
end;
$function$;

-- 7. Tick (pg_cron every 15 minutes): plan today if needed, and rename any upcoming or visible
--    seeded row whose name a real player took today. No-op while disabled.
create or replace function private.board_seed_tick()
 returns jsonb
 language plpgsql
 volatile
 security definer
 set search_path to ''
as $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_planned int := 0;
  v_renamed int := 0;
  r record;
  v_name text;
begin
  if not coalesce((select c.enabled from private.board_seed_config c where c.id), false) then
    return jsonb_build_object('ok', true, 'enabled', false);
  end if;
  v_planned := private.board_seed_plan(v_today, now());
  for r in
    select s.id from private.board_post s
    where s.day_key = v_today and s.seeded
      and exists (select 1 from private.board_post b
                  where b.day_key = v_today and b.seeded is not true
                    and lower(b.display_name) = lower(s.display_name))
  loop
    select n.name into v_name from private.board_seed_name n
      where not exists (select 1 from private.board_post b
                          where b.day_key = v_today and lower(b.display_name) = lower(n.name))
        and not exists (select 1 from private.board_post b
                          where b.seeded is not true and lower(b.display_name) = lower(n.name))
      order by random() limit 1;
    exit when v_name is null;
    update private.board_post set display_name = v_name where id = r.id;
    v_renamed := v_renamed + 1;
  end loop;
  return jsonb_build_object('ok', true, 'enabled', true, 'day', v_today, 'planned', v_planned, 'renamed', v_renamed);
end;
$function$;

revoke all on function private.board_seed_split(integer) from public, anon, authenticated;
revoke all on function private.board_seed_quantile(float8, jsonb, integer, integer) from public, anon, authenticated;
revoke all on function private.board_seed_plan(date, timestamptz) from public, anon, authenticated;
revoke all on function private.board_seed_tick() from public, anon, authenticated;

-- 8. Board reads: seeded rows show only while enabled and once their time has come.
--    board_public adds real_total; board_me adds real_rank / real_total (seeded rows excluded);
--    board_admin_list marks seeded and upcoming rows.
CREATE OR REPLACE FUNCTION private.board_public(p_day date, p_section text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_section text := coalesce(p_section, '');
  v_seed_on boolean := coalesce((select c.enabled from private.board_seed_config c where c.id), false);
  v_rows jsonb;
  v_total int;
  v_real int;
begin
  if v_section not in ('overall', 'world', 'history', 'sports', 'word', 'think') then
    return jsonb_build_object('ok', false, 'error', 'invalid_section', 'served', false, 'rows', '[]'::jsonb);
  end if;
  if p_day is null or p_day > v_today or p_day < v_today - 30 then
    return jsonb_build_object('ok', true, 'served', false, 'day', p_day, 'section', v_section, 'rows', '[]'::jsonb, 'total', 0);
  end if;
  with ranked as (
    select id, display_name, player_tag, seeded,
      case v_section
        when 'world' then scores[1]
        when 'history' then scores[2]
        when 'sports' then scores[3]
        when 'word' then scores[4]
        when 'think' then scores[5]
        else total
      end as score,
      rank() over (
        order by
          case v_section
            when 'world' then scores[1]
            when 'history' then scores[2]
            when 'sports' then scores[3]
            when 'word' then scores[4]
            when 'think' then scores[5]
            else total
          end desc,
          display_name asc,
          id asc
      ) as place
    from private.board_post
    where day_key = p_day
      and removed_at is null
      and name_hidden_at is null
      and hidden_at is null
      and (seeded is not true or (v_seed_on and posted_at <= now()))
  ),
  top as (
    select * from ranked
    order by place, id
    limit 100
  )
  select coalesce(jsonb_agg(jsonb_build_object('rank', place, 'name', display_name, 'tag', player_tag, 'score', score, 'token', id) order by place, id), '[]'::jsonb),
         (select count(*)::int from ranked),
         (select count(*)::int from ranked where seeded is not true)
    into v_rows, v_total, v_real
  from top;
  return jsonb_build_object('ok', true, 'served', true, 'day', p_day, 'section', v_section, 'rows', v_rows, 'total', coalesce(v_total, 0), 'real_total', coalesce(v_real, 0));
end;
$function$;

CREATE OR REPLACE FUNCTION private.board_me(p_day date, p_section text, p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_section text := coalesce(p_section, '');
  v_seed_on boolean := coalesce((select c.enabled from private.board_seed_config c where c.id), false);
  v_row record;
begin
  if v_section not in ('overall', 'world', 'history', 'sports', 'word', 'think') or p_token is null then
    return jsonb_build_object('ok', false, 'found', false);
  end if;
  if p_day is null or p_day > v_today or p_day < v_today - 30 then
    return jsonb_build_object('ok', true, 'found', false, 'total', 0);
  end if;
  with ranked as (
    select id, display_name, player_tag, seeded,
      case v_section
        when 'world' then scores[1]
        when 'history' then scores[2]
        when 'sports' then scores[3]
        when 'word' then scores[4]
        when 'think' then scores[5]
        else total
      end as score,
      rank() over (
        order by
          case v_section
            when 'world' then scores[1]
            when 'history' then scores[2]
            when 'sports' then scores[3]
            when 'word' then scores[4]
            when 'think' then scores[5]
            else total
          end desc,
          display_name asc,
          id asc
      ) as place
    from private.board_post
    where day_key = p_day
      and removed_at is null
      and name_hidden_at is null
      and hidden_at is null
      and (seeded is not true or (v_seed_on and posted_at <= now()))
  ),
  real_ranked as (
    select r.id, rank() over (order by r.score desc, r.display_name asc, r.id asc) as real_place
    from ranked r where r.seeded is not true
  )
  select r.place, r.display_name, r.player_tag, r.score, r.id, r.seeded,
         (select count(*)::int from ranked) as total,
         (select count(*)::int from real_ranked) as real_total,
         (select rr.real_place from real_ranked rr where rr.id = r.id) as real_place
    into v_row
  from ranked r
  where r.id = p_token and r.seeded is not true;
  if v_row.place is null then
    return jsonb_build_object('ok', true, 'found', false, 'total', coalesce(v_row.total, 0));
  end if;
  return jsonb_build_object('ok', true, 'found', true, 'rank', v_row.place, 'total', v_row.total, 'name', v_row.display_name, 'tag', v_row.player_tag, 'score', v_row.score, 'token', v_row.id, 'real_rank', v_row.real_place, 'real_total', v_row.real_total);
end;
$function$;

CREATE OR REPLACE FUNCTION private.board_admin_list(p_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_rows jsonb;
  v_seed_on boolean := coalesce((select c.enabled from private.board_seed_config c where c.id), false);
begin
  if p_day is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_input', 'rows', '[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'name', display_name, 'tag', player_tag, 'score', total, 'scores', scores,
    'seeded', seeded, 'upcoming', (seeded and posted_at > now()), 'at', posted_at
  ) order by total desc, display_name asc), '[]'::jsonb)
    into v_rows
  from private.board_post
  where day_key = p_day and removed_at is null and name_hidden_at is null and hidden_at is null
    and (seeded is not true or v_seed_on);
  return jsonb_build_object('ok', true, 'day', p_day, 'rows', v_rows);
end;
$function$;

commit;
