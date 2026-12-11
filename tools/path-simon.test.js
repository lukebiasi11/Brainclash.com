/* Simon-style Path Recall (2026-12-11): 5x4 grid, squares need not connect, rounds start at 4 squares (17 rounds).
   Round growth, judging taps, and scoring.  node tools/path-simon.test.js */
const EE = require("../eagle-eye.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };
const D = "2026-12-11";
const play = EE.playFor(D), P = play.path;
t("12/11 Path Recall is Simon mode, 5 columns x 4 rows, 20 squares, starts at 4, 17 rounds, 281 pts",
  P.mode === "simon" && P.grid === 5 && P.rows === 4 && P.len === 20 && P.start === 4 && P.rounds === 17 && P.total === 281, P);
t("earlier days keep the normal rounds (12/06 is not Simon)", !EE.playFor("2026-12-06").path.mode && EE.playFor("2026-12-06").path.steps.join() === "8,10");
const CELLS = P.grid * P.rows;
const path = EE.planSimon("eagleeye|" + D, P.grid, P.len, P.rows)[0];
t("the grid has 20 squares and the path uses every one of them, each once", CELLS === 20 && path.length === 20 && new Set(path).size === 20 && path.every(c => c >= 0 && c < 20), path);
t("the same day always gives the same path", JSON.stringify(path) === JSON.stringify(EE.planSimon("eagleeye|" + D, P.grid, P.len, P.rows)[0]));
t("no square twice in a row", path.every((c, i) => i === 0 || c !== path[i - 1]));
let jumps = 0;
for (let i = 1; i < path.length; i++) {
  const a = path[i - 1], c = path[i];
  if (Math.abs(Math.floor(c / 5) - Math.floor(a / 5)) + Math.abs(c % 5 - a % 5) !== 1) jumps++;
}
t("the squares do NOT have to connect: the real-day path jumps between squares that do not touch", jumps > 0, jumps);
// Round growth: round k shows the first (k + 3) squares, i.e. 4, 5, ... 20
for (let k = 1; k <= 17; k++) {
  const shown = EE.simonShow(path, k, P.start);
  t("round " + k + " shows the first " + (k + 3) + " squares", shown.length === k + 3 && shown.every((c, i) => c === path[i]));
}
t("the last round (17) shows all 20", EE.simonShow(path, 17, P.start).length === 20);
t("each round extends the previous one by exactly one square", (() => {
  for (let k = 2; k <= 17; k++) {
    const a = EE.simonShow(path, k - 1, P.start), b = EE.simonShow(path, k, P.start);
    if (b.length !== a.length + 1 || !a.every((c, i) => c === b[i])) return false;
  }
  return true;
})());
// Judging taps
const j = (round, taps) => EE.simonJudge(path, round, taps, P.start);
t("round 1 needs 4 squares: 3 right taps = more", j(1, path.slice(0, 3)).state === "more");
t("round 1 done after 4 right taps", j(1, path.slice(0, 4)).state === "done");
t("round 2 is the same path plus one: done after 5 right taps", j(2, path.slice(0, 5)).state === "done" && j(2, path.slice(0, 4)).state === "more");
t("round 17 done after all 20 right taps", j(17, path.slice()).state === "done");
const other = Array.from({ length: 20 }, (_, i) => i).find(c => c !== path[2]);
t("a wrong tap ends it on the spot", j(1, [path[0], path[1], other]).state === "wrong" && j(1, [path[0], path[1], other]).correct === 2);
t("tapping square 2 first in round 1 is wrong", j(1, [path[1]]).state === "wrong");
t("a later square of the path is wrong too (order matters)", j(1, [path[0], path[2]]).state === "wrong");
// Scoring: 281 over 17 rounds = rounds 1-9 worth 17, rounds 10-17 worth 16
const sum = (n) => EE.scoreSimon(P.vals, n);
t("0 rounds done = 0 pts", sum(0) === 0);
t("rounds 1-9 are worth 17 each", P.vals[0].slice(0, 9).every(v => v === 17));
t("rounds 10-17 are worth 16 each", P.vals[0].slice(9).every(v => v === 16) && P.vals[0].length === 17);
t("1 round = 17, 5 rounds = 85, 9 rounds = 153, 10 rounds = 169", sum(1) === 17 && sum(5) === 85 && sum(9) === 153 && sum(10) === 169, [sum(1), sum(5), sum(9), sum(10)]);
t("all 17 rounds = 281 (the part's full value)", sum(17) === 281);
t("never above 281 even if asked for more rounds", sum(25) === 281);
let prev = 0, mono = true;
for (let n = 1; n <= 17; n++) { const v = sum(n); if (v <= prev) mono = false; prev = v; }
t("each finished round adds points", mono);
t("Path Recall 281 + Track the Dot 188 + 281 = 750", P.total + play.track[0].pts + play.track[1].pts === 750);
// Simulated play: a player who repeats the first `knows` squares correctly, then taps a wrong square
function play_(knows) {
  let done = 0;
  for (let round = 1; round <= 17; round++) {
    const want = P.start + round - 1;
    const taps = [];
    for (let i = 0; i < want; i++) taps.push(i < knows ? path[i] : (path[i] + 1) % CELLS === path[i] ? (path[i] + 2) % CELLS : (path[i] + 1) % CELLS);
    const r = EE.simonJudge(path, round, taps, P.start);
    if (r.state === "wrong") break;
    done = round;
  }
  return done;
}
t("a player who knows only 3 squares finishes 0 rounds", play_(3) === 0);
t("a player who knows 4 squares finishes round 1", play_(4) === 1);
t("a player who knows 10 squares finishes 7 rounds", play_(10) === 7);
t("a player who knows all 20 finishes all 17 rounds", play_(17 + 3) === 17);
// Copy: EN/ES how-to lines come from the day plan
t("how-to lines for 12/11 are the Simon ones (EN + ES)", EE.firstHow(D).join(" ") === EE.PATH_HOW_SIMON.join(" ") && EE.firstHow(D, true).join(" ") === EE.PATH_HOW_SIMON_ES.join(" "));
const ES = require("../i18n.js").ES;
t("Simon how-to lines have Spanish", EE.PATH_HOW_SIMON.every((x, i) => ES[x] === EE.PATH_HOW_SIMON_ES[i]));
t("how-to says round 1 starts with 4 squares", /4 squares/.test(EE.PATH_HOW_SIMON.join(" ")));
console.log(fail ? `path-simon.test.js: ${fail} failed, ${pass} passed` : `path-simon.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;
