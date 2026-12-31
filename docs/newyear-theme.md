# New Year themes (preview)

Cosmetic only: no content, scoring, timer, saved-result, leaderboard or Supabase changes.

Two distinct previews, both off by default. Christmas stays the live theme.

- **New Year's Eve:** `?theme=nye`. Midnight party: countdown to midnight Eastern, fireworks, confetti, party hat, champagne, party horn. Greeting: Happy New Year's Eve / Feliz víspera de Año Nuevo. Home shows the hat, clock, countdown, balloons, champagne, and horn.
- **New Year's Day:** `?theme=newyear`. Fresh-start morning: Happy New Year · 2027 / Feliz Año Nuevo · 2027, gold star on the logo, bunting, sun, confetti.
- **Live switches:** `LIVE_NYE` and `LIVE_DAY` in `newyear.js` stay `false`. Set one to `true` to make that variant live. There is no automatic start or end date. If both were ever true, New Year's Day wins.
- **Christmas:** stays on through its own `ON` switch in `xmas.js`. `?theme=xmas` still forces Christmas. `?theme=off` turns themes off. Either New Year preview fully replaces Christmas.
- **Coverage, matching the Christmas theme:** logo decoration, home decorations, intro trim, quiet game corners, results and category-card marks, leaderboard trim, share-card trim, themed score lines in English and Spanish, and effects that stop for `prefers-reduced-motion`. No sound.
- **Score lines:** `docs/nye-score-lines.md` and `docs/newyear-score-lines.md`.
- **Files:** `newyear.js`, `newyear-fx.js`, `newyear.css`, `assets/newyear/*.svg`.
- **Tests:** `node tools/newyear.test.js` and `node tools/newyear.browser.js`.
