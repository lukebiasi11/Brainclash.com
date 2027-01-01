/* Think Fast riddle days (think-riddle.js) and Memory Match hard scoring (from 2026-12-09).
   Slot 5 = one riddle + one interactive game; the slot stays 1,000 and the day 5,000. */
const fs = require("fs");
const path = require("path");
global.window = global;
require("../content.js");
require("../content.es.js");
const A = require("../answers.js");
const TR = require("../think-riddle.js");
const MM = require("../memory-match.js");
const I = require("../i18n.js");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };
const D = "2026-12-09";

// ---- config / split ----
t(TR.on(D) && !TR.on("2026-12-08") && !TR.on("2026-12-05") && !TR.on("2026-12-01") && TR.on("2026-12-10") && TR.on("2026-12-11") && TR.on("2026-12-12") && TR.on("2026-12-13") && TR.on("2026-12-14") && TR.on("2026-12-15") && TR.on("2026-12-16") && !TR.on("2026-12-17") && !TR.on("2026-12-18") && !TR.on("2026-12-24") && !TR.on("2026-12-25") && !TR.on("2026-12-26") && !TR.on("2026-12-27") && !TR.on("2026-12-28") && !TR.on("2026-12-29") && !TR.on(null), "2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12, 2026-12-13, 2026-12-14, 2026-12-15, and 2026-12-16 are the Think Fast part-1 days (Dec 17 draft is Memory Match alone)");
t(TR.riddlePts(D) === 250 && TR.gamePts(D) === 750 && TR.riddlePts(D) + TR.gamePts(D) === 1000, "default split 250 + 750 = 1,000");
t(TR.gamePts("2026-12-08") === 1000 && TR.riddlePts("2026-12-08") === 0, "old days: game-only 1,000, no riddle share");
const keep = window.THINK_RIDDLES[D];
window.THINK_RIDDLES[D] = Object.assign({}, keep, { pts: 300 });
t(TR.riddlePts(D) === 300 && TR.gamePts(D) === 700, "split is a per-day config value (pts: 300 -> 300 + 700)");
window.THINK_RIDDLES[D] = Object.assign({}, keep, { pts: 9999 }); t(TR.riddlePts(D) === TR.MAX_PTS && TR.gamePts(D) === 1000 - TR.MAX_PTS, "riddle share is clamped");
window.THINK_RIDDLES[D] = Object.assign({}, keep, { pts: "x" }); t(TR.riddlePts(D) === 250, "bad pts falls back to 250");
window.THINK_RIDDLES[D] = keep;

// ---- combined score ----
t(TR.combine(D, 250, 750) === 1000 && TR.combine(D, 0, 0) === 0 && TR.combine(D, 250, 0) === 250 && TR.combine(D, 0, 750) === 750, "combined slot score = riddle + game");
t(TR.combine(D, 9999, 9999) === 1000 && TR.combine(D, -5, -5) === 0, "each part is held inside its own share; never above 1,000 or below 0");
t(TR.combine(D, 250, 412) === 662 && TR.detail(D, 250, 412) === "250/412", "detail string is riddle/game");
t(Number.isInteger(TR.combine(D, 250, 412.6)), "combined score is an integer (server needs integers)");
t(TR.combine("2026-12-08", 0, 1000) === 1000 && TR.combine("2026-12-08", 0, 640) === 640, "old day: slot score is the game score unchanged");
t(TR.riddleScore(D, true) === 250 && TR.riddleScore(D, false) === 0, "riddle is all or nothing");
// five-score payload (leaderboard wireScores / handler / DB check): every score 0-1,000 integer, day max 5,000
const best = [1000, 1000, 1000, 1000, TR.combine(D, 250, 750)];
t(best.every(n => Number.isInteger(n) && n >= 0 && n <= 1000) && best.reduce((a, b) => a + b, 0) === 5000, "a perfect riddle day still sums to 5,000 and passes the 0-1,000 per-score check");

// ---- the Dec 9 riddle ----
const en = TR.riddleFor(D, "en"), es = TR.riddleFor(D, "es");
t(en.q === "What gets bigger the more you take away from it?" && es.q === "¿Qué cosa se hace más grande cuanto más le quitas?", "EN and ES riddle text");
t(es.answers[0] === "un agujero" && es.explain && es.explain !== en.explain, "ES has its own answers and explanation");
const ok = (r, g) => A.checkAnswer(g, r.answers, { aliases: r.aliases, wrong: r.wrong, q: r.q, textOnly: true, person: false });
["a hole", "hole", "Hole", "HOLES", "the hole", "a big hole", "hole in the ground", "a pit", "  a hole. "].forEach(g => t(ok(en, g), "EN accepts " + g));
["home", "hale", "hold", "whole", "pole", "bank", "a debt", "", "balloon"].forEach(g => t(!ok(en, g), "EN rejects " + g));
["un agujero", "agujero", "el agujero", "agujeros", "hoyo", "un hoyo", "hoyos", "hueco", "AGUJERO"].forEach(g => t(ok(es, g), "ES accepts " + g));
["hoy", "hueso", "huevo", "hielo", "deuda", "pozo"].forEach(g => t(!ok(es, g), "ES rejects " + g));
t(TR.riddleFor("2026-12-08", "en") === null, "no riddle on other days");
window.THINK_RIDDLES_ES[D] = { q: "" }; t(TR.riddleFor(D, "es").q === en.q, "ES falls back to EN per field");
delete window.THINK_RIDDLES_ES[D];
t(TR.riddleFor(D, "es").q === en.q, "ES falls back to EN when no ES entry");
window.THINK_RIDDLES_ES[D] = es;

// ---- Memory Match: hard scoring, date gated ----
t(MM.hardOn("2026-12-09") && MM.hardOn("2026-12-10") && MM.hardOn("2027-01-02") && !MM.hardOn("2026-12-05") && !MM.hardOn("2026-12-01") && !MM.hardOn(undefined) && !MM.hardOn("bogus"), "hard rules start 2026-12-09");
t(MM.scoreOf(8, 0, 50000, true, 750, D) === 750 && MM.scoreOf(8, 0, 0, true, 750, D) === 750, "perfect game is 750 whatever the time left (no time bonus)");
t(MM.scoreOf(8, 2, 0, true, 750, D) === 750, "first 2 misses are free");
t(MM.scoreOf(8, 3, 0, true, 750, D) === 650 && MM.scoreOf(8, 4, 0, true, 750, D) === 550 && MM.scoreOf(8, 8, 0, true, 750, D) === 150, "3 misses 650, 4 misses 550, 8 misses 150");
t(MM.scoreOf(8, 9, 0, true, 750, D) === 50 && MM.scoreOf(8, 10, 0, true, 750, D) === 0 && MM.scoreOf(8, 99, 0, true, 750, D) === 0, "floor of 0");
t(MM.scoreOf(8, 3, 0, true, 1000, D) === 900 && MM.scoreOf(8, 0, 0, true, 1000, D) === 1000, "game-only hard day: 1,000 max, same 100 per miss");
t(MM.scoreOf(4, 0, 0, false, 750, D) === 375 && MM.scoreOf(0, 0, 0, false, 750, D) === 0, "unfinished board: pairs found are an equal share of the max");
t(MM.scoreOf(4, 3, 0, false, 750, D) === 275, "unfinished board with misses");
let hardOk = true; for (let p = 0; p <= 8; p++) for (let m = 0; m < 14; m++) for (const l of [0, 20000, 60000]) { const s = MM.scoreOf(p, m, l, p === 8, 750, D); if (!Number.isInteger(s) || s < 0 || s > 750) hardOk = false; }
t(hardOk, "hard scores stay integers inside 0-750");
// older days unchanged (same numbers as memory-match.test.js)
t(MM.scoreOf(8, 0, 45000, true, 1000, "2026-12-05") === 1000 && MM.scoreOf(8, 0, 22500, true, 1000, "2026-12-05") === 900 && MM.scoreOf(5, 5, 0, false, 1000, "2026-12-01") === 485, "12-01 and 12-05 keep the original scoring");
t(MM.scoreOf(8, 0, 45000, true) === 1000 && MM.scoreOf(8, 4, 59000, true) === 1000 && MM.scoreOf(5, 10, 0, false) === 410, "no day given = original scoring");
t(MM.scoreOf(8, 0, 45000, true, 750) === 750 && MM.scoreOf(8, 6, 0, true, 750) === 578, "original scoring scales to 750 when no hard day is given");
t(MM.introFor(750, false, D).includes("750") && MM.introFor(750, false, D).includes("100 points") && MM.introFor(750, true, D).includes("100 puntos") && MM.introFor(750, true, D).includes("fallo"), "intro text states the cap and the 100-point miss cost in EN and ES");
t(MM.introFor(1000, false, "2026-12-05") === MM.INTRO && MM.introFor(1000, true, "2026-12-05") === MM.INTRO_ES && MM.introFor(1000, false) === MM.INTRO, "older days keep the original intro text");

// ---- wiring in app.js / pages ----
t(/slot5 riddle|riddleDay\(key\)/.test(app) && app.includes("thinkFastRiddle(plan") && app.includes("ThinkRiddle.combine(session.key, base, total)"), "app runs the riddle then the game and saves the sum");
t(app.includes("i === 4 && riddleDay(key)") && app.includes("slot5SplitLine()"), "share row tiles and results line show both parts");
t(index.includes("think-riddle.js?v=jan01a") && admin.includes("think-riddle.js?v=jan01a") && index.indexOf("think-riddle.js") < index.indexOf("memory-match.js") && index.indexOf("memory-match.js") < index.indexOf("app.js?"), "think-riddle.js is loaded before the app on both pages");
t(app.includes("tr(\"Riddle · {0} pts · one submission\", plan.riddlePts)") && app.includes("TBD.think"), "riddle uses the Think Fast 45 s clock");
t(app.includes("return 1000;\n}\nfunction dayCap"), "slot cap stays 1,000 on every day");
const esKeys = ["Riddle + Memory Match", "Riddle · {0} pts · one submission", "One riddle, then a game.", "Riddle · {0} pts", "Memory Match · {0} pts", "Riddle {0} + Memory Match {1}", "Pair found!", "Misses {0} · −{1}", "Misses {0} · {1} free",
  "Type your answer to the riddle ({0} points, {1} seconds). Then play Memory Match for up to {2} points.", "First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Memory Match, worth up to {2} points."];
esKeys.forEach(k => t(I.ES[k] && I.ES[k] !== k, "ES string for " + k));
t(I.t("Misses {0} · −{1}", 3, 100) === "Misses 3 · −100", "EN miss chip");

console.log(fail ? "FAILED " + fail + " (" + pass + " ok)" : "ok " + pass);
process.exit(fail ? 1 : 0);
