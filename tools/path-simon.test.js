/* Simon-style Path Recall (2026-12-11): round growth, judging taps, and scoring.  node tools/path-simon.test.js */
const EE = require("../eagle-eye.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };
const D = "2026-12-11";
const play = EE.playFor(D), P = play.path;
t("12/11 Path Recall is Simon mode, 20 rounds, 5x5, 281 pts", P.mode === "simon" && P.rounds === 20 && P.grid === 5 && P.total === 281, P);
t("earlier days keep the normal rounds (12/06 is not Simon)", !EE.playFor("2026-12-06").path.mode && EE.playFor("2026-12-06").path.steps.join() === "8,10");
const path = EE.planPath("eagleeye|" + D, P.grid, P.steps)[0];
t("one fixed path of 20 distinct, side-by-side squares", path.length === 20 && new Set(path).size === 20 && path.every((c, i) => i === 0 || Math.abs(c - path[i - 1]) === 1 || Math.abs(c - path[i - 1]) === 5 && true));
t("the same day always gives the same path", JSON.stringify(path) === JSON.stringify(EE.planPath("eagleeye|" + D, P.grid, P.steps)[0]));
t("adjacent squares really touch (no wrap across a row end)", path.every((c, i) => { if (!i) return true; const a = path[i - 1]; const dr = Math.abs(Math.floor(c / 5) - Math.floor(a / 5)), dc = Math.abs(c % 5 - a % 5); return dr + dc === 1; }));
// Round growth: round k shows squares 1..k
for (let k = 1; k <= 20; k++) {
  const shown = EE.simonShow(path, k);
  t("round " + k + " shows the first " + k + " squares", shown.length === k && shown.every((c, i) => c === path[i]));
}
// Judging taps
const j = (round, taps) => EE.simonJudge(path, round, taps);
t("no taps yet = more", j(3, []).state === "more");
t("right first taps = more", j(3, path.slice(0, 2)).state === "more" && j(3, path.slice(0, 2)).correct === 2);
t("whole prefix tapped = done", j(3, path.slice(0, 3)).state === "done");
t("round 1 is just square 1", j(1, [path[0]]).state === "done");
const other = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].find(c => c !== path[1]);
t("a wrong tap ends it on the spot", j(3, [path[0], other]).state === "wrong" && j(3, [path[0], other]).correct === 1);
t("tapping square 2 first in round 2 is wrong", j(2, [path[1]]).state === "wrong");
t("a later square of the path is wrong too (round 2 only wants 1-2)", j(2, [path[0], path[2]]).state === "wrong");
// Scoring
const sum = (n) => EE.scoreSimon(P.vals, n);
t("0 rounds done = 0 pts", sum(0) === 0);
t("round 1 = 15, then 14 per round", sum(1) === 15 && sum(2) === 29 && sum(3) === 43, [sum(1), sum(2), sum(3)]);
t("all 20 rounds = 281 (the part's full value)", sum(20) === 281);
t("never above 281 even if asked for more rounds", sum(25) === 281);
let prev = 0, mono = true;
for (let n = 1; n <= 20; n++) { const v = sum(n); if (v <= prev) mono = false; prev = v; }
t("each finished round adds points", mono);
// Total of the whole Brain Teaser stays 750
t("Path Recall 281 + Track the Dot 188 + 281 = 750", P.total + play.track[0].pts + play.track[1].pts === 750);
// Simulated play loop: a player who knows the first `n` squares then slips
function play_(knows) {
  let done = 0;
  for (let round = 1; round <= 20; round++) {
    const taps = [];
    for (let i = 0; i < round; i++) taps.push(i < knows ? path[i] : (path[i] + 1) % 25);
    const r = EE.simonJudge(path, round, taps);
    if (r.state === "wrong") break;
    done = round;
  }
  return done;
}
t("a player who knows 7 squares finishes 7 rounds", play_(7) === 7);
t("a player who knows all 20 finishes 20 rounds", play_(20) === 20);
t("a player who knows none finishes 0 rounds", play_(0) === 0);
// Copy: EN/ES how-to lines come from the day plan
t("how-to lines for 12/11 are the Simon ones (EN + ES)", EE.firstHow(D).join(" ") === EE.PATH_HOW_SIMON.join(" ") && EE.firstHow(D, true).join(" ") === EE.PATH_HOW_SIMON_ES.join(" "));
const ES = require("../i18n.js").ES;
t("Simon how-to lines have Spanish", EE.PATH_HOW_SIMON.every((x, i) => ES[x] === EE.PATH_HOW_SIMON_ES[i]));
console.log(fail ? `path-simon.test.js: ${fail} failed, ${pass} passed` : `path-simon.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;
