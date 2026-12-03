-- ROLLBACK for board_seed_migration.sql / board_seed_enable.sql. Needs Luke's OK.
-- Only seeded (filler) rows are deleted. Real board rows, private.runs, private.attempts,
-- private.dedup, private.day_agg and private.board_agg are not touched (seeded rows never entered them).
begin;
update private.board_seed_config set enabled = false where id;   -- hides seeded rows immediately
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'board-seed-tick';
  end if;
end $$;
CREATE OR REPLACE FUNCTION private.board_public(p_day date, p_section text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_section text := coalesce(p_section, '');
  v_rows jsonb;
  v_total int;
begin
  if v_section not in ('overall', 'world', 'history', 'sports', 'word', 'think') then
    return jsonb_build_object('ok', false, 'error', 'invalid_section', 'served', false, 'rows', '[]'::jsonb);
  end if;
  if p_day is null or p_day > v_today or p_day < v_today - 30 then
    return jsonb_build_object('ok', true, 'served', false, 'day', p_day, 'section', v_section, 'rows', '[]'::jsonb, 'total', 0);
  end if;
  with ranked as (
    select id, display_name, player_tag,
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
  ),
  top as (
    select * from ranked
    order by place, id
    limit 100
  )
  select coalesce(jsonb_agg(jsonb_build_object('rank', place, 'name', display_name, 'tag', player_tag, 'score', score, 'token', id) order by place, id), '[]'::jsonb),
         (select count(*)::int from ranked)
    into v_rows, v_total
  from top;
  return jsonb_build_object('ok', true, 'served', true, 'day', p_day, 'section', v_section, 'rows', v_rows, 'total', coalesce(v_total, 0));
end;
$function$
;
CREATE OR REPLACE FUNCTION private.board_me(p_day date, p_section text, p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_today date := (timezone('America/New_York', now()))::date;
  v_section text := coalesce(p_section, '');
  v_row record;
begin
  if v_section not in ('overall', 'world', 'history', 'sports', 'word', 'think') or p_token is null then
    return jsonb_build_object('ok', false, 'found', false);
  end if;
  if p_day is null or p_day > v_today or p_day < v_today - 30 then
    return jsonb_build_object('ok', true, 'found', false, 'total', 0);
  end if;
  with ranked as (
    select id, display_name, player_tag,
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
  )
  select place, display_name, player_tag, score, id, (select count(*)::int from ranked) as total
    into v_row
  from ranked
  where id = p_token;
  if v_row.place is null then
    return jsonb_build_object('ok', true, 'found', false, 'total', coalesce(v_row.total, 0));
  end if;
  return jsonb_build_object('ok', true, 'found', true, 'rank', v_row.place, 'total', v_row.total, 'name', v_row.display_name, 'tag', v_row.player_tag, 'score', v_row.score, 'token', v_row.id);
end;
$function$
;
CREATE OR REPLACE FUNCTION private.board_admin_list(p_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_rows jsonb;
begin
  if p_day is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_input', 'rows', '[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'name', display_name, 'tag', player_tag, 'score', total, 'scores', scores
  ) order by total desc, display_name asc), '[]'::jsonb)
    into v_rows
  from private.board_post
  where day_key = p_day and removed_at is null and name_hidden_at is null and hidden_at is null;
  return jsonb_build_object('ok', true, 'day', p_day, 'rows', v_rows);
end;
$function$
;
delete from private.board_post where seeded is true;
drop function if exists private.board_seed_tick();
drop function if exists private.board_seed_plan(date, timestamptz);
drop function if exists private.board_seed_split(integer);
drop function if exists private.board_seed_quantile(float8, jsonb, integer, integer);
drop table if exists private.board_seed_day;
drop table if exists private.board_seed_name;
drop table if exists private.board_seed_config;
drop index if exists private.board_post_seeded_day_idx;
alter table private.board_post drop column if exists seeded;
commit;
-- pg_cron itself is left installed; drop it separately only if nothing else uses it:
-- drop extension if exists pg_cron;
