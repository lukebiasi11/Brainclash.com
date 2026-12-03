-- ENABLE board filler rows. Needs Luke's OK. Run only after board_seed_migration.sql is applied.
-- Step A: pg_cron (not installed on xhgrcbsshhpvmfwzjtmp today). On Supabase, enable it from
--         Database > Extensions, or:
create extension if not exists pg_cron;

-- Step B: tick every 15 minutes (plans the New York day once, fixes name clashes).
select cron.schedule('board-seed-tick', '*/15 * * * *', $$select private.board_seed_tick()$$);

-- Step C: turn it on, starting today (New York day), and plan today right away.
update private.board_seed_config
  set enabled = true,
      start_day = (timezone('America/New_York', now()))::date,
      updated_at = now()
  where id;
select private.board_seed_tick();

-- Check:
-- select day_key, display_name, total, scores, posted_at at time zone 'America/New_York' as appears_et
--   from private.board_post where seeded and day_key = (timezone('America/New_York', now()))::date
--   order by posted_at;

-- KILL SWITCH (instant; hides every seeded row from board_public, board_me and board_admin_list,
-- and stops new plans; nothing is deleted):
-- update private.board_seed_config set enabled = false, updated_at = now() where id;
