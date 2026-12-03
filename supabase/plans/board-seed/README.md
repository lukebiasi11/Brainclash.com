# Board filler rows (NOT APPLIED, NOT ENABLED)

Luke, Dec 3 2026: "put like 20 fake names and scores every day. Keep the scores varied below 4000."
TG-28: real-sounding names, kept out of every rank and stat, preview first.

Nothing here touches the hosted project (xhgrcbsshhpvmfwzjtmp). Each step below needs Luke's OK.

| File | What it does |
|---|---|
| `migration.sql` | Adds `private.board_post.seeded`, a one-row kill switch `private.board_seed_config` (ships `enabled = false`), a 147-name pool, the planner/tick functions, and updates `board_public`, `board_me`, `board_admin_list`. Safe to apply alone: with `enabled = false` the board reads exactly as today. |
| `enable.sql` | Installs pg_cron, schedules `board-seed-tick` every 15 minutes, sets `enabled = true` and `start_day` = today (New York), plans today at once. |
| `rollback.sql` | Turns it off, unschedules the job, restores the three board functions byte-for-byte from live, deletes only `seeded` rows, drops the new objects and column. |

## How it works

- Once per New York day the tick inserts ~20 rows into `private.board_post` with `seeded = true`, a random `auth_uid`, a pool name and a future `posted_at` between 7:00 AM and 11:45 PM ET (30% lean to the evening). Board reads hide a seeded row until its `posted_at` has passed, so the board fills in through the day.
- Enabled mid-day: a share of rows (elapsed fraction of the day) lands in the next 30 minutes, the rest spread over what is left.
- Totals: one draw per equal slice of a configurable shape (`board_seed_config.shape`), 300 to 3,950: about 8% very low (under 600), roughly 73% under 3,000, the rest 3,000 to 3,950. Never 4,000 or more: `max_total` has a check of at most 3,950, so the config cannot accept a higher cap.
- Split: five category scores add up to the total. Time Warp in steps of 100, MVP on real clue values, World Rush / Word Nerd / Slot 5 free-form; each 0..1,000.
- Names: never repeated within a day, never any real player's name on any day (case-insensitive), no auto-name words (Cozy, Manta, Robin, Ruby...), all pass `private.board_name_status`. If a real player later posts a filler name, the next tick renames the filler row.
- Never written: `private.runs`, `private.attempts`, `private.dedup`, `private.day_agg`, `private.board_agg`. Field average, percentile, Top X% and the Competition card stay real-only.

## Rank behavior

- Public list and "Rank #N of M today": count visible filler rows, so the line matches the list the player sees.
- `board_me` also returns `real_rank` / `real_total` (filler left out). Top 5 finishes uses `real_rank`, so filler never pushes a real player out of the top 5 (client change in this PR; it reaches players with the next `app.js` cache key).
- Filler totals are capped below 4,000, so any real score of 4,000+ is always above every filler row.

## Kill switch

`update private.board_seed_config set enabled = false, updated_at = now() where id;` hides every filler row at once and stops new plans. Nothing is deleted.

Tests: `PGHOST=... PGPORT=... PGUSER=... node tools/board-seed.pg.test.js` (throwaway local database).
