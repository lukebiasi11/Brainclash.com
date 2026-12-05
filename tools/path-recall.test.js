/* Path Recall (slot 5 Brain Teaser puzzle 1 from 2026-12-06): scoring, seeding, schedule and strings.
   Path Recall 375 (4/5/6 steps x 25) + Track the Dot 250 + 375 = 1,000. Cup Shuffle never runs on or after 12/06,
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
t(p6.path && p6.path.grid === 4 && p6.path.steps.join(",") === "4,5,6" && p6.path.per === 25 && p6.path.pts.join(",") === "100,125,150", "4x4 grid, 4/5/6 steps, 25 per step: 100 + 125 + 150");
t(p6.track[0].pts === 250 && p6.track[1].pts === 375 && p6.cups === null, "Track the Dot keeps 250 + 375 and there is no cup round");
const rp = EE.roundPoints("2026-12-06");
t(rp[0] + rp[3] + rp[4] === 1000 && rp[0] === 375, "roundPoints totals 1,000 (375 + 250 + 375)");
t(p6.path.pts.reduce((a, b) => a + b, 0) + p6.track[0].pts + p6.track[1].pts === 1000, "every round cap adds up to 1,000");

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
t(scheduled.length >= 1 && scheduled.every(k => EE.dayPlan(k).first === "path" && EE.playFor(k).cups === null), "no scheduled day on or after 12/06 plays Cup Shuffle");
t(EE.firstName("2026-12-06") === "Path Recall" && EE.firstName("2026-12-02") === "Cup Shuffle", "puzzle names by day");
t(EE.firstHow("2026-12-06").join(" ") === EE.PATH_HOW.join(" ") && EE.firstHow("2026-12-06", true).join(" ") === EE.PATH_HOW_ES.join(" "), "how-to lines by day (EN + ES)");

// Scoring: partial credit per correct step in order; first wrong tap ends the round
const P = [5, 6, 10, 14];
const s = (taps) => EE.scorePath(P, taps, 25);
t(s([5, 6, 10, 14]).pts === 100 && s([5, 6, 10, 14]).perfect, "perfect 4-step path = 100");
t(s([5, 6, 9]).pts === 50 && s([5, 6, 9]).correct === 2 && !s([5, 6, 9]).perfect, "two right then a wrong tap = 50");
t(s([6]).pts === 0, "wrong first tap = 0");
t(s([5, 6, 10, 14, 3]).pts === 100, "extra taps never add points");
t(s([5, 10, 6, 14]).pts === 25, "order matters: only the in-order prefix scores");
t(s([]).pts === 0, "no taps = 0");

// Seeding: deterministic, valid walks, no repeats inside a path, rounds start apart
const adj = (a, b, g) => (Math.abs(a - b) === g) || (Math.abs(a - b) === 1 && Math.floor(a / g) === Math.floor(b / g));
const valid = (paths) => paths.length === 3 && paths.every((pp, i) => pp && pp.length === [4, 5, 6][i] && new Set(pp).size === pp.length
  && pp.every(c => c >= 0 && c < 16) && pp.every((c, j) => j === 0 || adj(pp[j - 1], c, 4)));
const a = EE.planPath("eagleeye|2026-12-06", 4, [4, 5, 6]);
const b = EE.planPath("eagleeye|2026-12-06", 4, [4, 5, 6]);
t(JSON.stringify(a) === JSON.stringify(b), "same day seed gives every player the same paths: " + JSON.stringify(a));
t(valid(a), "12/06 paths are 4/5/6 side-by-side squares with no square twice");
let allOk = true, startOk = true;
const seen = new Set();
for (let d = 0; d < 400; d++) {
  const key = new Date(Date.UTC(2026, 11, 6) + d * 864e5).toISOString().slice(0, 10);
  const ps = EE.planPath("eagleeye|" + key, 4, [4, 5, 6]);
  if (!valid(ps)) allOk = false;
  if (ps[1][0] === ps[0][0] || ps[2][0] === ps[1][0]) startOk = false;
  seen.add(JSON.stringify(ps));
}
t(allOk, "400 days of seeds all give valid paths");
t(startOk, "a round never starts on the square the previous round started on");
t(seen.size === 400, "no two days in 400 share the same three paths (" + seen.size + " unique)");
const prac = new Set(Array.from({ length: 50 }, (_, i) => JSON.stringify(EE.planPath("practice|" + i, 4, [4, 5, 6]))));
t(prac.size === 50, "practice seeds vary");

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
t(/\} else \{\s*await howto\(env, "cups"\);\s*const res = await cupRound/.test(src) && /await howto\(env, "path"\)/.test(src), "past cup days still show their how-to screen before the cups; path days show theirs");
// Path Recall cells are real buttons with labels
t(/node\("button", "pr-cell"\)/.test(src) && /aria-label", env\.tr\("Row \{0\}, column \{1\}"/.test(src) && /role", "group"/.test(src), "cells are labelled buttons in a labelled group");

console.log(fail ? fail + " path-recall failures (" + pass + " passed)" : "path-recall.test.js: all pass (" + pass + ")");
process.exit(fail ? 1 : 0);
