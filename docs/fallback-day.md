# Current-format fallback (no old pool, ever)

Luke, Dec 13 and Dec 14, 2026: Brain Clash must never load the old question set, the rotation or the backup pool again. A day that is not
locked in ahead of time is drafted in the current format (see `docs/current-format.md` from the archive PR).

## What happens now

From **2026-12-16** (`FallbackDay.FROM`), every category of a date that `DAY_OVERRIDES` / `THINK_RIDDLES` / the part-2 game lists do not pin is
built by `fallback-day.js`. `baseDailySet()` in `app.js` still computes the old rotation first, then `FallbackDay.apply()` replaces the category, so the old
pools are never what a player sees. Dates before Dec 16 and every pinned category are untouched (proved by `tools/fallback-golden.json`: a hash of what each date
from Oct 23 to Dec 15 resolves to, taken from main before this change).

| Category | Fallback day |
|---|---|
| World Rush | 2 pins: one easy and one medium-hard famous sight, 300+ km from every used pin |
| Time Warp | one timeline of 5 huge, familiar events (1996 or later, years 2+ apart) |
| Spotlight | 3 questions (250 / 350 / 400) in 3 DIFFERENT clue styles (sports, film/TV, music) |
| Word Nerd | the fixed 5-game cycle (Unscramble, Word Bridge, Clusters, Imposter, Anagram Rush) |
| Think Fast | part 1 (250: riddle, number sequence or guesstimate) + part 2 (750: Memory Match, Reaction Tap, Track the Dot or Path Recall) |

## Where the content comes from

1. **The reserve bank** (`reserve.js`, source `tools/reserve-source.js`): new current-format items kept apart from the old pools, EN + ES, every item `"approved": false`.
   The item for a date is picked by date alone (days since Dec 16), so pinning one date never shifts another. Anything the archive says was used (`reserve-used.js`:
   pins, Time Warp events, Spotlight subjects, Word Nerd sets, Think Fast questions) is skipped, and a pin within 300 km of a used pin is skipped.
2. **When a category's reserve runs out**, the day reuses the OLDEST current-format archived days (Dec 9 on: `FallbackDay.REUSE_DAYS`), in order, then repeats. Word Nerd reuses the
   archived set for that game (`RESERVE_REUSE.word`). The old pool is never read, and a test enforces it with the reserve emptied.
3. **Think Fast recency**: part 1 never has the same type as yesterday, a number sequence never has another in the 4 days before it, and part 2 is the first game in a date-rotated
   order that did not run in the last 3 days (pinned days count). Part 1 is the date's reserve item, or the oldest archived riddle / sequence / guesstimate.

## Regenerate

```
node tools/reserve-build.js --archive archive --readable /workspace/trivia-drafts/reserve
```

Rebuilds `reserve.js` from `tools/reserve-source.js` and `reserve-used.js` from `archive/days/*.json` (needs the archive PR). Without an archive folder the used lists are left as they are.

## Tests

`node tools/fallback-day.test.js`: reserve content rules (including a brute-force proof that each Clusters set has exactly one solution in EN and ES, and the original content checker), every
date from Dec 16, 2026 to Dec 31, 2027, ES, the reserve-empty case, used-item skipping, the Rule Breaker interplay and the main-vs-branch hash check.
`node tools/schedule-dump.js --root DIR` prints what every date resolves to (used for the main-vs-branch diff).

## Approving reserve content

Nothing in the reserve is approved. Luke approves item by item on the review Page before an item is pinned into `content.js` / `DAY_OVERRIDES`; a pinned item is then skipped by the fallback.

## Cache tags

The new scripts load with `?v=fb1`. `app.js`, `think-riddle.js`, `memory-match.js`, `reaction-tap.js` and `eagle-eye.js` changed but keep their `dec15a` tags, because older tests pin those exact tags. Bump them
(and those tests) when this ships so returning browsers do not run a cached old `app.js`.
