# Owner-only "bot / real" tags on the daily leaderboard (DRAFT, NOT APPLIED, NOT DEPLOYED)

Luke, Dec 10 2026: "for the fake names can you have a way to show on lukeb screen the fake vs real ones?"
Addition: also for the user "Craig".

## How filler names work today
- About 20 filler rows per New York day are planned by `private.board_seed_tick` (pg_cron) and stored in
  `private.board_post` with `seeded = true`. The kill switch `private.board_seed_config.enabled` is on (live since Dec 3).
- `private.board_public` returns each row as `{rank, name, tag, score, token}` with no per-row filler flag.
  It does return `real_total` next to `total`, so anyone reading the network response can learn HOW MANY rows are filler,
  but not WHICH ones.
- `private.board_admin_list` (operator key, admin.html) already returns `seeded` per row, and admin-board.js shows a "Filler" badge.

## Proposed approach
- New allowlist table `private.board_seed_viewer (auth_uid, label)`, RLS on, not readable by anon/authenticated.
  It lists device identities (the anonymous Supabase Auth user id stored on the device), not nicknames, because
  nicknames are not unique and anyone could type "lukeb".
- New function `private.board_seed_view(uid, day, section)` returns `{allowed:false}` unless the uid is on the list;
  for listed viewers it returns the ids of the visible filler rows.
- Edge function: new read-only route `GET /functions/v1/leaderboard/seed-view`. It verifies the device's anonymous
  sign-in from the `x-board-viewer` header and calls `board_seed_view`. Until the migration exists it answers `allowed:false`.
- Client: after the board loads, if the device already has a board sign-in saved, it asks seed-view. If allowed, it
  puts a small "bot" or "real" tag after each name plus a one-line legend. The public `/board` response is unchanged.

## To go live (each needs Luke's OK)
1. Apply `migration.sql`, then add the lukeb and Craig devices to the allowlist (query in the file).
2. Deploy the `leaderboard` edge function.
3. Merge the client change.
