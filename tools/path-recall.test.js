/* Path Recall (slot 5 Brain Teaser puzzle 1 from 2026-12-06): scoring, seeding, schedule and strings.
   Path Recall 375 (8 steps for 150, then 10 steps for 225; Luke asked for 8 then 10 after the shorter rounds felt too easy) + Track the Dot 250 + 375 = 1,000. Cup Shuffle never runs on or after 12/06,
   and earlier days keep their saved plans (never rescored). node tools/path-recall.test.js */
const fs = require("fs");
const path = require("path");
const EE = require("../eagle-eye.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) { pass++; console.log("ok", why); } else { fail++; console.log("FAIL", why); } };

// Points
const d6 = EE.dayPlan("2026-12-06");
t(d6 && d6.first === "path" && d6.cap === 1000 && d6.path === 375 && d6.cups === 0, "12/06 puzzle 1 is Path Recall and slot 5 caps at exactly 1,000");
const p6 = EE.playFor("2026-12-06");
t(p6.path && p6.path.grid === 4 && p6.path.steps.join(",") === "8,10" && p6.path.pts.join(",") === "150,225", "4x4 grid, an 8-step then a 10-step round: 150 + 225");
t(p6.path.vals[0].join(",") === "19,19,19,19,19,19,18,18" && p6.path.vals[1].join(",") === "23,23,23,23,23,22,22,22,22,22", "step values: 6 x 19 + 2 x 18, then 5 x 23 + 5 x 22");
t(p6.path.vals.every((v, i) => v.length === p6.path.steps[i] && v.reduce((a, b) => a + b, 0) === p6.path.pts[i]), "each round's step values add up to its cap exactly");
t(p6.path.steps.length === 2 && p6.path.steps[0] === 8 && p6.path.steps[1] === 10, "the short 4/5/6/7-step rounds are gone");
t(p6.track[0].pts === 250 && p6.track[1].pts === 375 && p6.cups === null, "Track the Dot keeps 250 + 375 and there is no cup round");
const rp = EE.roundPoints("2026-12-06");
t(rp[0] + rp[3] + rp[4] === 1000 && rp[0] === 375, "roundPoints totals 1,000 (375 + 250 + 375)");
t(p6.path.pts.reduce((a, b) => a + b, 0) + p6.track[0].pts + p6.track[1].pts === 1000, "every round cap adds up to 1,000");
let threw = false;
try { EE.pathSpec({ grid: 4, steps: [8, 10], pts: [150, 200] }, 375); } catch (e) { threw = true; }
t(threw, "round caps that do not add up to the Path Recall total are refused");

// Past days unchanged (saved results are never rescored)
const past = {
  "2026-11-26": { n: null, moves: null }, "2026-11-27": { n: 3, moves: 16 }, "2026-11-28": { n: 3, moves: 18 }, "2026-12-02": { n: 3, moves: 20 }
};
Object.keys(past).forEach(k => {
  const p = EE.dayPlan(k);
  t(p.first === "cups" && p.cups === 375 && p.track.join(",") === "250,375" && p.cap === 1000 && p.n === past[k].n && p.moves === past[k].moves && EE.roundPoints(k)[0] === 375, k + " keeps Cup Shuffle 375 + Track 250/375 exactly as saved");
  t(EE.playFor(k).cups && EE.playFor(k).path === null, k + " has no Path Recall");
});

// Cup Shuffle can never be scheduled on/after 12/06
EE.DAY_SCORE["2026-12-20"] = { cups: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2 };
const later = EE.dayPlan("2026-12-20");
t(later.first === "path" && later.cups === 0 && later.cap === 1000 && EE.firstName("2026-12-20") === "Path Recall", "a later day written the old cups way still runs Path Recall, not Cup Shuffle");
delete EE.DAY_SCORE["2026-12-20"];
const scheduled = Object.keys(EE.DAY_SCORE).filter(k => k >= "2026-12-06");
t(scheduled.length >= 1 && scheduled.every(k => (EE.dayPlan(k).first === "path" || EE.dayPlan(k).dotsOnly === true) && EE.playFor(k).cups === null), "no scheduled day on or after 12/06 plays Cup Shuffle");
t(EE.firstName("2026-12-06") === "Path Recall" && EE.firstName("2026-12-02") === "Cup Shuffle", "puzzle names by day");
t(EE.firstHow("2026-12-06").join(" ") === EE.PATH_HOW.join(" ") && EE.firstHow("2026-12-06", true).join(" ") === EE.PATH_HOW_ES.join(" "), "how-to lines by day (EN + ES)");

// Scoring: partial credit per correct step in order; first wrong tap ends the round
const P8 = [5, 6, 10, 14, 13, 9, 8, 4];
const P10 = [12, 8, 4, 5, 6, 10, 11, 15, 14, 13];
const s8 = (taps) => EE.scorePath(P8, taps, p6.path.vals[0]);
const s10 = (taps) => EE.scorePath(P10, taps, p6.path.vals[1]);
t(s8(P8).pts === 150 && s8(P8).perfect, "perfect 8-step path = 150");
t(s10(P10).pts === 225 && s10(P10).perfect, "perfect 10-step path = 225");
t(s8(P8).pts + s10(P10).pts === 375, "two perfect rounds = 375, so slot 5 is 1,000 with Track the Dot");
t(s8([5, 6, 10, 3]).pts === 57 && s8([5, 6, 10, 3]).correct === 3 && !s8([5, 6, 10, 3]).perfect, "three right then a wrong tap = 57 (19+19+19)");
t(s10(P10.slice(0, 5)).pts === 115 && !s10(P10.slice(0, 5)).perfect, "five of ten = 115 (5 x 23)");
t(s8([6]).pts === 0 && s10([1]).pts === 0, "wrong first tap = 0");
t(s8(P8.concat([3])).pts === 150, "extra taps never add points");
t(s8([5, 10, 6, 14]).pts === 19, "order matters: only the in-order prefix scores");
t(s8([]).pts === 0, "no taps = 0");
t(EE.scorePath([1, 2], [1, 2], 10).pts === 20, "a plain per-step number still works");

// Seeding: deterministic, valid walks, no repeats inside a path, rounds start apart
const adj = (a, b, g) => (Math.abs(a - b) === g) || (Math.abs(a - b) === 1 && Math.floor(a / g) === Math.floor(b / g));
const valid = (paths) => paths.length === 2 && paths.every((pp, i) => pp && pp.length === [8, 10][i] && new Set(pp).size === pp.length
  && pp.every(c => c >= 0 && c < 16) && pp.every((c, j) => j === 0 || adj(pp[j - 1], c, 4)));
const a = EE.planPath("eagleeye|2026-12-06", 4, [8, 10]);
const b = EE.planPath("eagleeye|2026-12-06", 4, [8, 10]);
t(JSON.stringify(a) === JSON.stringify(b), "same day seed gives every player the same paths: " + JSON.stringify(a));
t(valid(a), "12/06 paths are 8 and 10 side-by-side squares with no square twice");
let allOk = true, startOk = true;
const seen = new Set();
for (let d = 0; d < 400; d++) {
  const key = new Date(Date.UTC(2026, 11, 6) + d * 864e5).toISOString().slice(0, 10);
  const ps = EE.planPath("eagleeye|" + key, 4, [8, 10]);
  if (!valid(ps)) allOk = false;
  if (ps[1][0] === ps[0][0]) startOk = false;
  seen.add(JSON.stringify(ps));
}
t(allOk, "400 days of seeds all give valid paths");
t(startOk, "a round never starts on the square the previous round started on");
t(seen.size === 400, "no two days in 400 share the same two paths (" + seen.size + " unique)");
const prac = new Set(Array.from({ length: 50 }, (_, i) => JSON.stringify(EE.planPath("practice|" + i, 4, [8, 10]))));
t(prac.size === 50, "practice seeds vary");

// Track the Dot is harder from 12/06 on; every earlier day keeps its exact plan
const T6 = EE.playFor("2026-12-06").track, T2 = EE.playFor("2026-12-02").track;
t(T6[0].dots === 11 && T6[0].targets === 2 && T6[0].speed === 340 && T6[0].secs === 6.0 && T6[0].pts === 250 && T6[0].turnSecs === 1.4 && T6[0].weave === false, "12/06 track round 1: 11 dots, 2 targets, 340 px/s, 6.0 s, turns every 1.4 s, 250 pts");
t(T6[1].dots === 13 && T6[1].targets === 2 && T6[1].speed === 370 && T6[1].secs === 6.5 && T6[1].pts === 375 && T6[1].turnSecs === 1.1 && T6[1].weave === false, "12/06 track round 2: 13 dots, 2 targets, 370 px/s, 6.5 s, turns every 1.1 s, 375 pts");
t(T6[0].dots === 11 && T6[1].dots === 13 && T6[0].targets === 2 && T6[1].targets === 2 && T6[0].speed === 340 && T6[1].speed === 370, "a hair slower than the mid 360/390: 11/2/340 then 13/2/370, still above the too-easy 320/340");
t(T6[1].dots > T6[0].dots && T6[1].speed > T6[0].speed && T6[1].secs > T6[0].secs && T6[1].turnSecs < T6[0].turnSecs && T6[0].turnSecs >= 1.2 && T6[1].turnSecs >= 1.0, "round 2 is a bit harder; turns are about half as often as the hard pass (0.7 / 0.55)");
t(EE.scoreTrack(1, 0, EE.playFor("2026-12-06")) === 0 && EE.scoreTrack(2, 0, EE.playFor("2026-12-06")) === 250, "12/06 track round 1 is all-or-nothing: both orange dots, or 0");
t(EE.scoreTrack(1, 1, EE.playFor("2026-12-06")) === 0 && EE.scoreTrack(2, 1, EE.playFor("2026-12-06")) === 375, "12/06 track round 2 is all-or-nothing: both orange dots, or 0");
t(EE.scoreTrack(1, 0) === 250 && EE.scoreTrack(2, 1) === 375, "the default TRACK table is still all-or-nothing at 250 and 375");
const oldTrack = { "2026-11-26": [[6, 1, 175, 5.0], [7, 2, 190, 5.5]], "2026-11-27": [[7, 1, 240, 5.5], [8, 2, 230, 6.0]], "2026-11-28": [[7, 1, 255, 5.5], [8, 2, 245, 6.0]], "2026-12-02": [[7, 1, 270, 5.5], [8, 2, 260, 6.0]] };
Object.keys(oldTrack).forEach(k => {
  const tr = EE.playFor(k).track;
  t(tr.every((r, i) => r.dots === oldTrack[k][i][0] && r.targets === oldTrack[k][i][1] && r.speed === oldTrack[k][i][2] && r.secs === oldTrack[k][i][3]) && tr[0].pts === 250 && tr[1].pts === 375, k + " Track the Dot plan unchanged");
});
// Placement: the same seed gives the same dots; the full count always fits with room between dots
const AW = 340, AH = 300, RAD = 15;
const place = (seed, n) => EE.placeDots(EE.rngFor(seed, "track"), n, AW, AH, RAD);
t(JSON.stringify(place("eagleeye|2026-12-06", 11)) === JSON.stringify(place("eagleeye|2026-12-06", 11)), "same day seed places the same dots for every player");
let fits = true, gap = true, inside = true;
for (let d = 0; d < 300; d++) {
  const key = new Date(Date.UTC(2026, 11, 6) + d * 864e5).toISOString().slice(0, 10);
  const rng = EE.rngFor("eagleeye|" + key, "track");
  const r1 = EE.placeDots(rng, 11, AW, AH, RAD), r2 = EE.placeDots(rng, 13, AW, AH, RAD);
  [r1, r2].forEach((dots, i) => {
    if (dots.length !== [11, 13][i]) fits = false;
    for (let a = 0; a < dots.length; a++) {
      if (dots[a].x < RAD || dots[a].x > AW - RAD || dots[a].y < RAD || dots[a].y > AH - RAD) inside = false;
      for (let b = a + 1; b < dots.length; b++) if (Math.hypot(dots[a].x - dots[b].x, dots[a].y - dots[b].y) <= RAD * 2 + 14) gap = false;
    }
  });
}
t(fits, "300 days: every round places all of its dots (11, then 13)");
t(gap && inside, "300 days: dots start inside the arena and at least 44 px apart");
const srcAll = fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8");
t(/const AW = 340, AH = 300, RAD = 15;/.test(srcAll), "dot size and arena are unchanged (radius 15, 340 x 300)");
const steerA = EE.planTrackSteer("eagleeye|2026-12-06", 1, 13, [1, 2], Math.round(6.5 / (1/120)), 1/120, T6[1]);
const steerB = EE.planTrackSteer("eagleeye|2026-12-06", 1, 13, [1, 2], Math.round(6.5 / (1/120)), 1/120, T6[1]);
const hardTurns = Math.floor(6.5 / 0.55);
t(JSON.stringify(steerA) === JSON.stringify(steerB) && steerA.filter(Boolean).length >= 4 && steerA.filter(Boolean).length <= Math.ceil(hardTurns / 2) + 1, "12/06 steer schedule is deterministic and about half as frequent as the hard pass");
t(EE.planTrackSteer("eagleeye|2026-12-02", 0, 7, [0], 600, 1/120, T2[0]).filter(Boolean).length === 0, "earlier days have no mid-run turns");
t(/const ON = 400, GAP = 120;/.test(srcAll), "path lighting is a bit quicker (400/120) so an 8 and 10 step path stays readable");

// Strings: every env.tr literal in eagle-eye.js has a Spanish entry
const src = fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8");
const ES = require(path.join(root, "i18n.js")).ES;
const lits = new Set();
src.replace(/env\.tr\("((?:[^"\\]|\\.)*)"/g, (_, m) => { lits.add(JSON.parse('"' + m + '"')); return _; });
["Path Recall", "Brain Teaser"].concat(EE.PATH_HOW).forEach(x => lits.add(x));
const missing = [...lits].filter(x => !(x in ES));
t(missing.length === 0, "every eagle-eye.js string has ES" + (missing.length ? ": " + JSON.stringify(missing) : ""));
t(EE.PATH_HOW.every((x, i) => ES[x] === EE.PATH_HOW_ES[i]), "PATH_HOW_ES matches i18n");

// The intro names the day's puzzle, and the page loads the new key
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
t(/EagleEye\.firstName\(session\.key\)/.test(app) && /EagleEye\.firstHow\(session\.key\)/.test(app), "the Brain Teaser intro uses the day's puzzle name and how-to");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const m = index.match(/eagle-eye\.js\?v=([a-z0-9]+)/);
t(m && m[1] !== "s5f1a" && app.includes("eagle-eye.js?v=" + m[1]), "eagle-eye.js cache key bumped in index.html and app.js (" + (m && m[1]) + ")");

t(/only=slot5/.test(app) && /session\.scores = \[0, 0, 0, 0\]/.test(app), "?only=slot5 fills four skipped category scores so preview opens on slot 5");
t(app.indexOf("if (/[?&]only=slot5") > app.indexOf("PREVIEW_KEY && !isNaN(dayOfKey(PREVIEW_KEY))") && app.indexOf("if (/[?&]only=slot5") < app.indexOf("} else home();"), "?only=slot5 is inert unless the URL also has ?preview=YYYY-MM-DD");
t(/if \(session && !session\.practice\) store\.set/.test(app), "preview (including only=slot5) still uses a practice session that save() skips");

t(/\} else \{\s*await howto\(env, "cups"\);\s*const res = await cupRound/.test(src) && /await howto\(env, "path"\)/.test(src), "past cup days still show their how-to screen before the cups; path days show theirs");
// Path Recall cells are real buttons with labels
t(/node\("button", "pr-cell"\)/.test(src) && /aria-label", env\.tr\("Row \{0\}, column \{1\}"/.test(src) && /role", "group"/.test(src), "cells are labelled buttons in a labelled group");

console.log(fail ? fail + " path-recall failures (" + pass + " passed)" : "path-recall.test.js: all pass (" + pass + ")");
process.exit(fail ? 1 : 0);
