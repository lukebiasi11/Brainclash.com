# Tester exclusion for the public board (not applied)

This plan is not enabled. Nothing in this repository applies the SQL to the hosted project (xhgrcbsshhpvmfwzjtmp), deploys the Edge function, hides existing rows, or rewrites `private.board_agg` / `private.day_agg`. Those steps need Luke's OK.

The client in this PR already keeps future tester runs off the board and off field-compare: `?preview`, `?dgtest`, practice, admin, a sticky `?tester=1` device flag (cleared by `?tester=0`), and `navigator.webdriver` / HeadlessChrome. Official testers should open `https://dailydosetrivia.com/?tester=1` once on the device they use to play.

## Edge function (in this PR, not deployed)

`supabase/functions/leaderboard/handler.js` returns `{ ok: true, ignored: true, reason: "tester" }` and does not call `board_post` when the body has `tester: true` or the request has the header `x-board-tester: 1`. The official client still does not post at all for tester runs; this is only defense in depth if a later client sends the flag. It has no effect on the live function until the function is deployed. Deploy needs Luke's OK. There is no live deploy from this PR.

## Migration (do not apply)

Add a hide flag. Do not delete rows, and do not purge `private.attempts`, `private.runs`, `private.dedup`, or `private.day_agg`.

```sql
alter table private.board_post
  add column if not exists tester boolean not null default false,
  add column if not exists hidden_at timestamptz;

-- Filter tester/hidden rows out of the public board and ranks.
-- Apply the same predicate wherever board_public, board_me, and
-- board_admin_list currently use:
--   and removed_at is null and name_hidden_at is null
-- so those queries also require:
--   and hidden_at is null and tester is not true
```

`private.board_post()` should reject a tester-flagged insert (`p_tester is true`) with `{ ok: true, ignored: true, reason: "tester" }` and insert nothing, so the same anonymous uid can still post a real score later that day after the device flag is cleared. Do not treat a tester post as a hidden row that occupies `unique (day_key, auth_uid)`.

Do not use `board_remove` / `removed_at` for this: that nulls `display_name` and is meant for moderation, not a reversible tester hide.

## Hiding existing tester rows (needs Luke's OK, do not run now)

No user-agent or tester flag is stored today, so existing rows cannot be confirmed from the database alone. After Luke confirms which rows to hide, mark them without deleting:

```sql
-- Example only. Swap in the day_key and player_tag (or id) values Luke approved.
update private.board_post
  set tester = true, hidden_at = now()
  where removed_at is null
    and hidden_at is null
    and day_key = :day
    and player_tag = :tag;
```

`board_agg.n` and `board_agg.sum_*` already include those rows. Subtracting them would change public totals and needs a separate OK. Until then, hiding a row removes it from `board_public` / `board_me` ranks and counts, but leaves aggregates as they are.

## Field compare / daily averages

The client in this PR also skips field `start` / `finish` posts for the same tester cases, so new tester runs will not enter `private.runs` or `private.day_agg`. Client-side exclusion cannot rewrite rows that are already in `private.runs` or `private.day_agg`.

A later server change, only with Luke's OK and without deleting those tables, could add a `tester` flag on `private.runs` and ignore flagged runs in the compare functions. Do not backfill or rescore `private.day_agg` unless Luke explicitly OKs that change. Existing averages stay as they are until then.

The field-compare Edge function has no tester reject in this PR. Once testers use `?tester=1`, the client will not call it.
