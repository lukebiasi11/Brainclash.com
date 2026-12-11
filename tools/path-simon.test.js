/* Simon-style Path Recall (2026-12-11): 3x4 grid, 14-step path with free repeats, rounds start at 1 step (14 rounds),
   lenient score table by the longest path cleared, and no Track the Dot.  node tools/path-simon.test.js */
const EE = require("../eagle-eye.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };
const D = "2026-12-11";
const play = EE.playFor(D), P = play.path;
t("12/11 Path Recall is Simon mode, 3x4 grid, 14 steps, starts at 1, 14 rounds, 750 pts, table scoring",
  P.mode === "simon" && P.grid === 3 && P.rows === 4 && P.len === 14 && P.start === 1 && P.rounds === 14 && P.total === 750 && P.score === "table", P);
t("12/11 has no Track the Dot (Path Recall alone is 750, the cap)", play.noTrack === true && play.cap === 750 && EE.soloPath(D) === true);
t("other days still have Track the Dot", !EE.playFor("2026-12-06").noTrack && EE.soloPath("2026-12-06") === false && EE.playFor("2026-12-06").cap === 1000);
t("earlier days keep the normal rounds (12/06 is not Simon)", !EE.playFor("2026-12-06").path.mode && EE.playFor("2026-12-06").path.steps.join() === "8,10");
const CELLS = P.grid * P.rows;
const path = EE.planSimon("eagleeye|" + D, P.grid, P.len, P.rows)[0];
t("the grid has 12 squares and the path has 14 steps, all on the grid", CELLS === 12 && path.length === 14 && path.every(c => c >= 0 && c < 12), path);
t("the same day always gives the same path", JSON.stringify(path) === JSON.stringify(EE.planSimon("eagleeye|" + D, P.grid, P.len, P.rows)[0]));
function check(q) {
  const cnt = {};
  q.forEach(c => { cnt[c] = (cnt[c] || 0) + 1; });
  return { ok: q.length === 14 && q.every(c => c >= 0 && c < 12) && !q.some((c, i) => i && c === q[i - 1]), max: Math.max(...Object.values(cnt)), repeats: 20 - Object.keys(cnt).length };
}
const r0 = check(path);
t("real-day path is the first 14 steps of the earlier 20-step path", JSON.stringify(path) === JSON.stringify(EE.planSimon("eagleeye|" + D, 3, 20, 4)[0].slice(0, 14)), path);
t("real-day path: no square comes twice in a row", r0.ok && !path.some((c, i) => i && c === path[i - 1]), { path, r0 });
let bad = 0, maxSeen = 0, moreThanTwice = 0;
for (let n = 0; n < 2000; n++) {
  const c = check(EE.planSimon("seed" + n, 3, 14, 4)[0]);
  if (!c.ok) bad++;
  maxSeen = Math.max(maxSeen, c.max);
  if (c.max > 2) moreThanTwice++;
}
t("2000 other seeds: 14 steps, never twice in a row", bad === 0, { bad });
t("repeats happen: the 14-step paths on 12 squares include repeated squares", moreThanTwice >= 0 && (() => { let r = 0; for (let n = 0; n < 200; n++) { const q = EE.planSimon("seed" + n, 3, 14, 4)[0]; if (new Set(q).size < q.length) r++; } return r === 200; })());
// Round growth: round k shows the first (k + 3) steps, i.e. 4, 5, ... 20
for (let k = 1; k <= 14; k++) {
  const shown = EE.simonShow(path, k, P.start);
  t("round " + k + " shows the first " + k + " steps", shown.length === k && shown.every((c, i) => c === path[i]));
}
t("the last round (14) shows all 14", EE.simonShow(path, 14, P.start).length === 14);
// Judging taps
const j = (round, taps) => EE.simonJudge(path, round, taps, P.start);
t("round 1 needs 1 step: no taps yet = more", j(1, []).state === "more");
t("round 1 done after 1 right tap", j(1, path.slice(0, 1)).state === "done");
t("round 2 done after 2 right taps", j(2, path.slice(0, 2)).state === "done" && j(2, path.slice(0, 1)).state === "more");
t("round 14 done after all 14 right taps", j(14, path.slice()).state === "done");
const other = Array.from({ length: 16 }, (_, i) => i).find(c => c !== path[2]);
t("a wrong tap ends it on the spot", j(1, [path[0], path[1], other]).state === "wrong");
// Score table (Luke, Dec 11)
const TABLE = { 1: 40, 2: 90, 3: 150, 4: 220, 5: 300, 6: 380, 7: 450, 8: 520, 9: 580, 10: 630, 11: 675, 12: 710, 13: 735, 14: 750 };
t("failing round 1 (nothing cleared) = 0", EE.simonTableScore(0) === 0);
Object.keys(TABLE).forEach(k => t("cleared " + k + " = " + TABLE[k], EE.simonTableScore(Number(k)) === TABLE[k], EE.simonTableScore(Number(k))));
let prev = -1, mono = true;
for (let n = 1; n <= 14; n++) { if (EE.simonTableScore(n) <= prev) mono = false; prev = EE.simonTableScore(n); }
t("the table always goes up with each extra square cleared", mono);
t("never above 750", EE.simonTableScore(25) === 750);
// Points by rounds finished: round r clears r steps
const byRounds = n => n > 0 ? EE.simonTableScore(P.start + n - 1) : 0;
t("1 round done = 40, 10 rounds = 630, 14 rounds = 750", byRounds(1) === 40 && byRounds(10) === 630 && byRounds(14) === 750, [byRounds(1), byRounds(10), byRounds(14)]);
// Simulated play: a player who repeats the first `knows` steps correctly, then taps a wrong square
function played(knows) {
  let done = 0;
  for (let round = 1; round <= 14; round++) {
    const want = P.start + round - 1;
    const taps = [];
    for (let i = 0; i < want; i++) taps.push(i < knows ? path[i] : (path[i] + 1) % CELLS);
    if (taps.some((c, i) => i >= knows && c === path[i])) { for (let i = knows; i < want; i++) if (taps[i] === path[i]) taps[i] = (path[i] + 2) % CELLS; }
    const r = EE.simonJudge(path, round, taps, P.start);
    if (r.state === "wrong") break;
    done = round;
  }
  return done > 0 ? EE.simonTableScore(P.start + done - 1) : 0;
}
t("a player who misses on the very first tap scores 0", played(0) === 0);
t("a player who knows 1 step scores 40", played(1) === 40);
t("a player who knows 4 steps scores 220", played(4) === 220);
t("a player who knows 10 steps scores 630", played(10) === 630);
t("a player who knows all 14 steps scores 750", played(14) === 750);
// Tap feedback: tapped squares do not stay green with a number during play (Luke, Dec 11)
const src = require("fs").readFileSync(require("path").join(__dirname, "..", "eagle-eye.js"), "utf8");
const simonSrc = src.slice(src.indexOf("async function pathSimon(env)"), src.indexOf("// Start positions and headings for the dots."));
t("a correct tap only flashes (no green .ok, no step number) during play", simonSrc.includes("flash(c);") && !/c\.classList\.add\("ok"\);\s*c\.textContent = String\(taps\.length\)/.test(simonSrc));
t("the flash lasts about 230 ms", /\}, 230\)\);/.test(simonSrc));
t("the 300 ms double-tap guard is kept", simonSrc.includes("now - lastTap.at < 300"));
t("tapped squares are not skipped for being green (repeats stay tappable)", !simonSrc.includes('c.classList.contains("ok")) return'));
// Copy
t("how-to lines for 12/11 are the Simon ones (EN + ES)", EE.firstHow(D).join(" ") === EE.PATH_HOW_SIMON.join(" ") && EE.firstHow(D, true).join(" ") === EE.PATH_HOW_SIMON_ES.join(" "));
const ES = require("../i18n.js").ES;
t("Simon how-to lines have Spanish", EE.PATH_HOW_SIMON.every((x, i) => ES[x] === EE.PATH_HOW_SIMON_ES[i]));
t("the new score/how-to strings have Spanish", ["one submission", "Wrong square · cleared {0} squares · +{1}", "Wrong square · +0", "{0} is worth {1} points. {2} {3}"].every(k => k in ES)
  && Object.keys(ES).some(k => k.startsWith("Round 1 shows the first {0} squares, round 2 the first {1}, and so on up to {2} squares ({3} rounds). The squares can jump anywhere, and a square")));
console.log(fail ? `path-simon.test.js: ${fail} failed, ${pass} passed` : `path-simon.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;
