# New Year themes

Cosmetic only: no content, scoring, timer, saved-result, leaderboard or Supabase changes.

The live theme follows the America/New_York day key.

- **New Year's Eve:** live on 2026-12-31 ET. Preview any day with `?theme=nye`. Midnight party: countdown to midnight Eastern, fireworks, confetti, party hat, champagne, party horn. Greeting: Happy New Year's Eve / Feliz víspera de Año Nuevo.
- **New Year's Day:** live from 2027-01-01 ET onward, with no end date. Preview any day with `?theme=newyear`. Fresh-start morning: Happy New Year · 2027 / Feliz Año Nuevo · 2027, gold star on the logo, bunting, sun, confetti.
- **Christmas:** off by default. The Christmas code stays, and `?theme=xmas` still previews it. `?theme=off` turns every theme off. Either New Year theme fully replaces Christmas.
- **Coverage, matching the Christmas theme:** logo decoration, home decorations, intro trim, quiet game corners, results and category-card marks, leaderboard trim, share-card trim, themed score lines in English and Spanish, and effects that stop for `prefers-reduced-motion`. No sound.
- **Score lines:** `docs/nye-score-lines.md` and `docs/newyear-score-lines.md`.
- **Files:** `newyear.js`, `newyear-fx.js`, `newyear.css`, `assets/newyear/*.svg`.
- **Tests:** `node tools/newyear.test.js` and `node tools/newyear.browser.js`.
