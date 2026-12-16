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
| World Rush | 2 pins: one easy and one medium-hard famous sight; never a used place (same name, or within 25 km of a used pin), and 300+ km from the pins of the day before and the day after |
| Time Warp | one timeline of 5 huge, familiar events (1996 or later, years 2+ apart) |
| Spotlight | 3 questions (250 / 350 / 400) in 3 DIFFERENT clue styles (sports, film/TV, music) |
| Word Nerd | the fixed 5-game cycle (Unscramble, Word Bridge, Clusters, Imposter, Anagram Rush) |
| Think Fast | part 1 (250: riddle, number sequence or guesstimate) + part 2 (750: Memory Match, Reaction Tap, Track the Dot or Path Recall) |

## Where the content comes from

1. **The reserve bank** (`reserve.js`, source `tools/reserve-source.js`): new current-format items kept apart from the old pools, EN + ES, every item `"approved": false`.
   The item for a date is picked by date alone (days since Dec 16), so pinning one date never shifts another. Anything the archive says was used (`reserve-used.js`:
   pins, Time Warp events, Spotlight subjects, Word Nerd sets, Think Fast questions) is skipped, and a pin that repeats a used place (same name, or within 25 km of a used pin) is skipped. The only distance rule is between back-to-back days: a day's pins are 300+ km from the pins of the day before and the day after (a test checks every date).
   The reserve is **7 complete days** (World Rush, Time Warp, Spotlight, Think Fast part 1). Reserve day 1 belongs to Dec 16, which PR #227 pins (riddle + Rule Breaker), so it is never dealt; Dec 17 to Dec 22 play reserve days 2 to 7 plus the first Word Nerd cycle and a second Imposter and Anagram Rush set (`RESERVE_BANK.word2`, played on Dec 21 and Dec 22), so a week passes before any archived day is reused. From Dec 17 the part 1 types run sequence, guesstimate, riddle, guesstimate, riddle, sequence, then the archive reuse (part 1 never has the same type as the day before, and Dec 16 is a riddle).
2. **When a category's reserve runs out**, the day reuses the OLDEST current-format archived days (Dec 9 on: `FallbackDay.REUSE_DAYS`), in order, then repeats. Word Nerd reuses the
   archived set for that game (`RESERVE_REUSE.word`). The old pool is never read, and a test enforces it with the reserve emptied.
3. **Think Fast recency**: part 1 never has the same type as yesterday, a number sequence never has another in the 4 days before it, and part 2 is the first game in a date-rotated
   order that did not run in the last 3 days (pinned days count). Part 1 is the date's reserve item, or the oldest archived riddle / sequence / guesstimate.

## Topics the reserve can never pick

`tools/reserve-blocklist.js` lists topics Luke has said are used, rejected or never to be used, plus everything already in the Dec 16 draft (PR #227). `tools/reserve-build.js` copies it into `reserve-used.js` (`RESERVE_USED.block`, plus the pin coordinates and the echo riddle). `FallbackDay.eligible()` rejects any reserve item whose EN or ES wording (or Spotlight subject list) hits one of those topics as a whole word, so such an item is skipped like a used one. To block something new, add a group there and rebuild.

- used: YouTube, the gadgets / tech Time Warp theme, Princess Diana, Facebook launch, first iPhone / iPod, Brexit, COVID, Katrina, bin Laden, ChatGPT, Cubs World Series, Pokémon GO, Deep Blue, Pope Francis, royal weddings, Obama inauguration, Y2K / the millennium, Florida recount, Beijing Olympics, Chilean miners, 2017 eclipse, Brady's seventh Super Bowl, Thai cave rescue
- rejected: Notre-Dame fire, Queen Elizabeth II's death, memes, Ever Given, Titan submersible, Concorde, Harry & Meghan, Sabrina Carpenter, Victoria Falls
- never: Berlin Wall, Lehman Brothers, Nelson Mandela
- Dec 16 draft: Yellowstone, Uluru, euro banknotes and coins, BP spill, Sandy, Ice Bucket Challenge, Biden 2020, Kendrick Lamar, Saquon Barkley, Daniel Radcliffe, Millie Bobby Brown, Hugh Jackman, Jason Momoa, the echo riddle, Louisville and Croatia (the Dec 16 pins, treated as used; a test also checks every reserve pin against every used and pool pin by name and within 25 km). Dec 16 is pinned (riddle + Rule Breaker 750, no Reaction Tap or Memory Match), so the fallback never builds it. With nothing pinned for Dec 17 the fallback deals Dec 17 a number sequence + Reaction Tap, Dec 18 a guesstimate + Track the Dot, Dec 19 a riddle + Path Recall and Dec 20 a guesstimate + Memory Match. Pin Dec 17 to override any of it.

The emergency reuse days (Dec 9 to Dec 15) are archived live days, so they replay whatever ran on them. Dec 10, Dec 11 and Dec 15 include already-used topics (COVID, bin Laden, Obama, Y2K, Cubs, Beijing, recount, Chilean miners, eclipse, Brady). That path only runs once the reserve is out, so keep the reserve topped up.

## Regenerate

```
node tools/reserve-build.js --archive archive --readable /workspace/trivia-drafts/reserve
```

Rebuilds `reserve.js` from `tools/reserve-source.js` and `reserve-used.js` from `archive/days/*.json` (needs the archive PR). Without an archive folder the used lists are left as they are.

## Tests

`node tools/fallback-day.test.js`: reserve content rules (including a brute-force proof that each Clusters set has exactly one solution in EN and ES, and the original content checker), every
date from Dec 17, 2026 (Dec 16 is pinned) to Dec 31, 2027, ES, the reserve-empty case, used-item skipping, the Rule Breaker interplay and the main-vs-branch hash check.
`node tools/schedule-dump.js --root DIR` prints what every date resolves to (used for the main-vs-branch diff).

## Approving reserve content

Nothing in the reserve is approved. Luke approves item by item on the review Page before an item is pinned into `content.js` / `DAY_OVERRIDES`; a pinned item is then skipped by the fallback.

## Cache tags

Every script this change touches or adds (app.js, content*.js, i18n.js, think-riddle.js, memory-match.js, reaction-tap.js, eagle-eye.js, reserve-used.js, reserve.js, fallback-day.js) loads with `?v=fb16a` (bumped from dec15a, dec11h and fb1 so browsers fetch the new JS).
(and those tests) when this ships so returning browsers do not run a cached old `app.js`.
