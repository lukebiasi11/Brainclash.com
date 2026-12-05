/* Cup logic: the ball's final slot matches an independent replay, for many seeds and all tiers.
   Points are the Think Fast total (400 + 600) split 15/25/35/10/15.
   On 2026-11-26 those rounds are Think Fast's two questions: Cup Shuffle 375, Track the Dot 250 + 375.
   On 2026-11-27 the same points use 3 cups (16 moves, 260 ms, 0 feints) and faster dot rounds.
   On 2026-11-28 the same points use 3 cups (18 moves, 240 ms, 0 feints) and slightly faster 11/27 dot rounds.
   On 2026-12-02 the same points use 3 cups (20 moves, 220 ms, 0 feints) and slightly faster 11/28 dot rounds. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const EE = require("../eagle-eye.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const vals = app.match(/function thinkFastPuzzles\(\) \{\n  const qs = session\.set\.thinkFast\.map\(normPuzzle\), vals = \[(\d+), (\d+)\]/);
t(!!vals, "thinkFast still declares its two point values");
t(vals && EE.THINK_PARTS[0] === +vals[1] && EE.THINK_PARTS[1] === +vals[2], "the point parts stay the Think Fast pair (" + (vals && vals.slice(1).join("+")) + ")");
const max = EE.THINK_PARTS[0] + EE.THINK_PARTS[1];
t(EE.THINK_MAX === max, "the weight table still starts from the Think Fast total");
t(EE.WEIGHTS.join(",") === "0.15,0.25,0.35,0.1,0.15" && EE.TIERS[1].pts === 150 && EE.TIERS[3].pts === 350, "banked tiers keep the 1,000-point weights");
t(EE.scoreTrack(0, 1) === 0 && EE.scoreTrack(1, 1) === 0 && EE.scoreTrack(2, 1) === 375, "track round 2 is all or nothing");
t(EE.scoreTrack(1, 0) === 250 && EE.scoreTrack(0, 0) === 0, "track round 1 is all or nothing");
const dbl = { picks: [], lastAt: null };
t(EE.trackPick(dbl, 6, 1000) && dbl.picks.join(",") === "6", "the first tap counts");
t(!EE.trackPick(dbl, 2, 1200) && dbl.picks.join(",") === "6", "a second tap inside 300 ms does not pick another dot");
t(!EE.trackPick(dbl, 6, 1400) && dbl.picks.length === 1, "the same dot is not picked twice");
t(EE.trackPick(dbl, 2, 1400) && dbl.picks.join(",") === "6,2", "the second dot counts after the lock");
// With tap points, a quick tap on a DIFFERENT spot (two fingers, fast second tap) counts; a repeat on the same spot is still a double tap.
const fast = { picks: [], lastAt: null, lastX: null, lastY: null };
t(EE.trackPick(fast, 6, 1000, 100, 100) && fast.picks.join(",") === "6", "point rule: first tap counts");
t(!EE.trackPick(fast, 2, 1100, 108, 104) && fast.picks.join(",") === "6", "point rule: a repeat on the same spot inside 300 ms is a double tap and is dropped");
t(EE.trackPick(fast, 2, 1100, 220, 190) && fast.picks.join(",") === "6,2", "point rule: a quick tap on another dot, far from the first, counts");
const fast2 = { picks: [], lastAt: null, lastX: null, lastY: null };
EE.trackPick(fast2, 6, 1000, 100, 100);
t(!EE.trackPick(fast2, 2, 1100), "no tap point given: the old 300 ms rule still applies");
["2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-12-01"].forEach(d => t(!EE.on(d), d + " stays Think Fast"));
t(EE.on("2026-11-26") && EE.DAY === "2026-11-26", "2026-11-26 still swaps in Cup Shuffle and Track the Dot");
t(EE.on("2026-11-27"), "2026-11-27 also swaps in Cup Shuffle and Track the Dot");
t(EE.on("2026-11-28"), "2026-11-28 also swaps in Cup Shuffle and Track the Dot");
t(EE.on("2026-12-02"), "2026-12-02 also swaps in Cup Shuffle and Track the Dot");
t(EE.dayPlan("2026-11-26").cups === 375 && EE.dayPlan("2026-11-26").track.join(",") === "250,375" && EE.dayPlan("2026-11-26").cap === 1000 && EE.dayPlan("2026-11-26").dayTotal == null, "11/26 is 375 + 250 + 375 and the day total stays 5,000");
t(EE.dayPlan("2026-11-27").cups === 375 && EE.dayPlan("2026-11-27").track.join(",") === "250,375" && EE.dayPlan("2026-11-27").cap === 1000 && EE.dayPlan("2026-11-27").dayTotal == null, "11/27 is 375 + 250 + 375 and the day total stays 5,000");
t(EE.dayPlan("2026-11-28").cups === 375 && EE.dayPlan("2026-11-28").track.join(",") === "250,375" && EE.dayPlan("2026-11-28").cap === 1000 && EE.dayPlan("2026-11-28").dayTotal == null, "11/28 is 375 + 250 + 375 and the day total stays 5,000");
t(EE.dayPlan("2026-12-02").cups === 375 && EE.dayPlan("2026-12-02").track.join(",") === "250,375" && EE.dayPlan("2026-12-02").cap === 1000 && EE.dayPlan("2026-12-02").dayTotal == null, "12/02 is 375 + 250 + 375 and the day total stays 5,000");
t(EE.TIERS[2].pts === 375 && EE.TIERS[2].n === 4 && EE.TIERS[2].moves === 14 && EE.TIERS[2].ms === 330 && EE.TRACK[0].pts + EE.TRACK[1].pts === 625, "11/26 questions stay 4-cup tier 2 (375) and Track the Dot (625)");
t(EE.TRACK[0].dots === 6 && EE.TRACK[0].targets === 1 && EE.TRACK[0].speed === 175 && EE.TRACK[0].secs === 5, "track round 1 is 6 dots, 1 target, speed 175, 5s");
t(EE.TRACK[1].dots === 7 && EE.TRACK[1].targets === 2 && EE.TRACK[1].speed === 190 && EE.TRACK[1].secs === 5.5, "track round 2 is 7 dots, 2 targets, speed 190, 5.5s");
const eeSchedule = fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8");
t(EE.TIERS[1].pts === 150 && EE.TIERS[3].pts === 350 && !/cupRound\(env, 1/.test(eeSchedule) && !/cupRound\(env, 3/.test(eeSchedule) && /cupRound\(env, play\.tier/.test(eeSchedule), "tier 1 stays banked; the day's tier is scheduled");
const p26 = EE.playFor("2026-11-26");
const p27 = EE.playFor("2026-11-27");
const p28 = EE.playFor("2026-11-28");
t(p26 && p26.tier === 2 && p26.cups.n === 4 && p26.cups.moves === 14 && p26.cups.ms === 330 && p26.cups.gap === 40 && p26.cups.rot === 0.2 && p26.cups.far === 0.14 && p26.cups.feints === 0 && p26.cups.pts === 375, "11/26 cups stay tier 2");
t(p26.track[0].dots === 6 && p26.track[0].targets === 1 && p26.track[0].speed === 175 && p26.track[0].secs === 5 && p26.track[0].pts === 250, "11/26 track round 1 stays 6/1/175/5s");
t(p26.track[1].dots === 7 && p26.track[1].targets === 2 && p26.track[1].speed === 190 && p26.track[1].secs === 5.5 && p26.track[1].pts === 375, "11/26 track round 2 stays 7/2/190/5.5s");
t(p27 && p27.tier === 2 && p27.cups.n === 3 && p27.cups.moves === 16 && p27.cups.ms === 260 && p27.cups.gap === 40 && p27.cups.rot === 0.2 && p27.cups.far === 0.14 && p27.cups.feints === 0 && p27.cups.pts === 375, "11/27 cups are 3 cups, 16 moves, 260 ms, 0 feints");
t(p27.cups.moves > p26.cups.moves && p27.cups.ms < p26.cups.ms && p27.cups.n === 3, "11/27 cups are 3 and still faster than 11/26");
t(p27.track[0].dots === 7 && p27.track[0].targets === 1 && p27.track[0].speed === 240 && p27.track[0].secs === 5.5 && p27.track[0].pts === 250, "11/27 track round 1 is 7 dots, 1 target, 240 px/s, 5.5s");
t(p27.track[0].speed > p26.track[0].speed && p27.track[0].targets === 1, "11/27 round 1 is one dot and faster than 11/26");
t(p27.track[1].dots === 8 && p27.track[1].targets === 2 && p27.track[1].speed === 230 && p27.track[1].secs === 6 && p27.track[1].pts === 375, "11/27 track round 2 is 8 dots, 2 targets, 230 px/s, 6s");
t(p27.track[1].speed > p26.track[1].speed && p27.track[1].targets === 2, "11/27 round 2 is two dots and faster than 11/26");
t(p27.cap === 1000 && p27.dayTotal == null, "11/27 cap stays 1,000 and the day total stays 5,000");
t(p28 && p28.tier === 2 && p28.cups.n === 3 && p28.cups.moves === 18 && p28.cups.ms === 240 && p28.cups.gap === 40 && p28.cups.rot === 0.2 && p28.cups.far === 0.14 && p28.cups.feints === 0 && p28.cups.pts === 375, "11/28 cups are 3 cups, 18 moves, 240 ms, 0 feints");
t(p28.cups.n === 3 && p28.cups.n === p27.cups.n && p28.cups.moves === p27.cups.moves + 2 && p28.cups.ms === 240 && p28.cups.ms < p27.cups.ms && p28.cups.feints === 0 && p28.cups.feints === p27.cups.feints, "11/28 cups stay at 3 with 0 feints and are slightly harder than 11/27");
t(p28.track[0].dots === 7 && p28.track[0].targets === 1 && p28.track[0].speed === 255 && p28.track[0].secs === 5.5 && p28.track[0].pts === 250, "11/28 track round 1 is 7 dots, 1 target, 255 px/s, 5.5s");
t(p28.track[1].dots === 8 && p28.track[1].targets === 2 && p28.track[1].speed === 245 && p28.track[1].secs === 6 && p28.track[1].pts === 375, "11/28 track round 2 is 8 dots, 2 targets, 245 px/s, 6s");
t(p28.track[0].dots === p27.track[0].dots && p28.track[0].targets === p27.track[0].targets && p28.track[0].speed === 255 && p28.track[0].speed > p27.track[0].speed && p28.track[0].secs === p27.track[0].secs && p28.track[1].dots === p27.track[1].dots && p28.track[1].targets === p27.track[1].targets && p28.track[1].speed === 245 && p28.track[1].speed > p27.track[1].speed && p28.track[1].secs === p27.track[1].secs, "11/28 dots keep the 11/27 counts and run slightly faster");
t(p28.cap === 1000 && p28.dayTotal == null && p28.cups.pts + p28.track[0].pts + p28.track[1].pts === 1000, "11/28 is 375 + 250 + 375 and the day total stays 5,000");
const p02 = EE.playFor("2026-12-02");
t(p02 && p02.tier === 2 && p02.cups.n === 3 && p02.cups.moves === 20 && p02.cups.ms === 220 && p02.cups.gap === 40 && p02.cups.rot === 0.2 && p02.cups.far === 0.14 && p02.cups.feints === 0 && p02.cups.pts === 375, "12/02 cups are 3 cups, 20 moves, 220 ms, 0 feints");
t(p02.cups.n === 3 && p02.cups.n === p28.cups.n && p02.cups.moves === p28.cups.moves + 2 && p02.cups.ms === 220 && p02.cups.ms < p28.cups.ms && p02.cups.feints === 0 && p02.cups.feints === p28.cups.feints, "12/02 cups stay at 3 with 0 feints and are slightly harder than 11/28");
t(p02.track[0].dots === 7 && p02.track[0].targets === 1 && p02.track[0].speed === 270 && p02.track[0].secs === 5.5 && p02.track[0].pts === 250, "12/02 track round 1 is 7 dots, 1 target, 270 px/s, 5.5s");
t(p02.track[1].dots === 8 && p02.track[1].targets === 2 && p02.track[1].speed === 260 && p02.track[1].secs === 6 && p02.track[1].pts === 375, "12/02 track round 2 is 8 dots, 2 targets, 260 px/s, 6s");
t(p02.track[0].dots === p28.track[0].dots && p02.track[0].targets === p28.track[0].targets && p02.track[0].speed === 270 && p02.track[0].speed > p28.track[0].speed && p02.track[0].secs === p28.track[0].secs && p02.track[1].dots === p28.track[1].dots && p02.track[1].targets === p28.track[1].targets && p02.track[1].speed === 260 && p02.track[1].speed > p28.track[1].speed && p02.track[1].secs === p28.track[1].secs, "12/02 dots keep the 11/28 counts and run slightly faster");
t(p02.cap === 1000 && p02.dayTotal == null && p02.cups.pts + p02.track[0].pts + p02.track[1].pts === 1000, "12/02 is 375 + 250 + 375 and the day total stays 5,000");
t(JSON.stringify(EE.planCup("eagleeye|2026-11-26", 2)) === JSON.stringify(EE.planCup("eagleeye|2026-11-26", 2, p26.cups)), "11/26 play spec does not change the tier 2 shuffle");
{
  let hardOk = 0;
  for (let s = 0; s < 40; s++) {
    const plan = EE.planCup("eagleeye|2026-11-27|" + s, 2, p27.cups);
    const ball = EE.replayBall(plan.startSlot, plan.moves);
    const cup = EE.replayCups(plan.n, plan.startSlot, plan.moves);
    const real = plan.moves.filter(m => m.t !== "feint").length;
    const feints = plan.moves.filter(m => m.t === "feint").length;
    if (ball === plan.finalSlot && cup === plan.finalSlot && real === 16 && feints === 0 && plan.n === 3) hardOk++;
  }
  t(hardOk === 40, "11/27 cup plans stay solvable across seeds (" + hardOk + ")");
}
t(JSON.stringify(EE.planCup("eagleeye|2026-11-26", 2).moves) !== JSON.stringify(EE.planCup("eagleeye|2026-11-27", 2, p27.cups).moves), "11/27 shuffle differs from 11/26");
{
  let hardOk = 0;
  for (let s = 0; s < 40; s++) {
    const plan = EE.planCup("eagleeye|2026-11-28|" + s, 2, p28.cups);
    const ball = EE.replayBall(plan.startSlot, plan.moves);
    const cup = EE.replayCups(plan.n, plan.startSlot, plan.moves);
    const real = plan.moves.filter(m => m.t !== "feint").length;
    const feints = plan.moves.filter(m => m.t === "feint").length;
    const feintStill = plan.moves.filter(m => m.t === "feint").every(m => EE.applyMove(2, m) === 2 && m.kind === "swap");
    if (ball === plan.finalSlot && cup === plan.finalSlot && real === 18 && feints === 0 && plan.n === 3 && feintStill) hardOk++;
  }
  t(hardOk === 40, "11/28 cup plans stay solvable with no feints across seeds (" + hardOk + ")");
}
t(JSON.stringify(EE.planCup("eagleeye|2026-11-27", 2, p27.cups).moves) !== JSON.stringify(EE.planCup("eagleeye|2026-11-28", 2, p28.cups).moves), "11/28 shuffle differs from 11/27");
t(JSON.stringify(EE.planCup("eagleeye|2026-11-26", 2).moves) !== JSON.stringify(EE.planCup("eagleeye|2026-11-28", 2, p28.cups).moves), "11/28 shuffle differs from 11/26");
{
  let hardOk = 0;
  for (let s = 0; s < 40; s++) {
    const plan = EE.planCup("eagleeye|2026-12-02|" + s, 2, p02.cups);
    const ball = EE.replayBall(plan.startSlot, plan.moves);
    const cup = EE.replayCups(plan.n, plan.startSlot, plan.moves);
    const real = plan.moves.filter(m => m.t !== "feint").length;
    const feints = plan.moves.filter(m => m.t === "feint").length;
    if (ball === plan.finalSlot && cup === plan.finalSlot && real === 20 && feints === 0 && plan.n === 3) hardOk++;
  }
  t(hardOk === 40, "12/02 cup plans stay solvable with no feints across seeds (" + hardOk + ")");
}
t(JSON.stringify(EE.planCup("eagleeye|2026-11-28", 2, p28.cups).moves) !== JSON.stringify(EE.planCup("eagleeye|2026-12-02", 2, p02.cups).moves), "12/02 shuffle differs from 11/28");
{
  const w = 375 - 24, n = 3, pad = 8, spc = (w - 2 * pad) / n, W = Math.min(96, spc * 0.86);
  const X = [];
  for (let i = 0; i < n; i++) X.push(pad + spc * (i + 0.5));
  const left = X[0] - W / 2, right = X[n - 1] + W / 2;
  const mid = (left + right) / 2, center = w / 2;
  const D = Math.max(12, W * 0.3), L = W * 0.62;
  const hh = Math.round(Math.max(L, D * 1.2) + 16 + W * 1.2 + D * 1.3 + 20);
  t(W >= 44 && left >= 0 && right <= w + 0.01 && Math.abs(mid - center) < 1 && Math.abs(X[1] - center) < 1 && hh < 320, "11/27 three cups are centered and on a 375 screen (" + W.toFixed(1) + "px, stage " + hh + "px)");
}
{
  const w = 375 - 24, n = 3, pad = 8, spc = (w - 2 * pad) / n, W = Math.min(96, spc * 0.86);
  const X = [];
  for (let i = 0; i < n; i++) X.push(pad + spc * (i + 0.5));
  const left = X[0] - W / 2, right = X[n - 1] + W / 2;
  const mid = (left + right) / 2, center = w / 2;
  const D = Math.max(12, W * 0.3), L = W * 0.62;
  const hh = Math.round(Math.max(L, D * 1.2) + 16 + W * 1.2 + D * 1.3 + 20);
  t(W >= 44 && left >= 0 && right <= w + 0.01 && Math.abs(mid - center) < 1 && Math.abs(X[1] - center) < 1 && hh < 320, "11/28 three cups are centered and on a 375 screen (" + W.toFixed(1) + "px, stage " + hh + "px)");
}
{
  const AW = 340, AH = 300, RAD = 15;
  const rng = EE.rngFor("eagleeye|2026-11-27", "track");
  const dots = [];
  let guard = 0;
  while (dots.length < 8 && guard++ < 5000) {
    const x = RAD + 6 + rng() * (AW - 2 * RAD - 12), y = RAD + 6 + rng() * (AH - 2 * RAD - 12);
    if (dots.every(d => Math.hypot(d.x - x, d.y - y) > RAD * 2 + 14)) dots.push({ x: x, y: y });
  }
  const inside = dots.every(d => d.x >= RAD && d.x <= AW - RAD && d.y >= RAD && d.y <= AH - RAD);
  t(dots.length === 8 && inside, "11/27 eight dots fit inside the arena (" + dots.length + ")");
}
t(EE.onEpoch(Math.floor(Date.parse("2026-11-26T00:00:00Z") / 864e5)) === true && EE.onEpoch(Math.floor(Date.parse("2026-11-27T00:00:00Z") / 864e5)) === true && EE.onEpoch(Math.floor(Date.parse("2026-11-28T00:00:00Z") / 864e5)) === true && EE.onEpoch(Math.floor(Date.parse("2026-12-02T00:00:00Z") / 864e5)) === true && EE.onEpoch(Math.floor(Date.parse("2026-11-25T00:00:00Z") / 864e5)) === false && EE.onEpoch(Math.floor(Date.parse("2026-12-01T00:00:00Z") / 864e5)) === false, "epoch matches the admin date key");
const adminDate = k => new Date(k + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
t(adminDate("2026-11-26") === "Thu, Nov 26, 2026" && adminDate("2026-11-25") === "Wed, Nov 25, 2026", "admin labels Thu, Nov 26, 2026 and Wed, Nov 25, 2026");

const i18n = require("../i18n.js");
const i18nSrc = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
t(!/Eagle Eye|Ojo de Águila/.test(i18nSrc), "i18n has no Eagle Eye strings");
t(i18n.ES["Puzzle 1, {0}, is worth {1} points. {2} {3} Puzzle 2, {4}, is worth {5} points. {6} {7}"] === "Acertijo 1, {0}, vale {1} puntos. {2} {3} Acertijo 2, {4}, vale {5} puntos. {6} {7}", "Spanish Think Fast how-to");
t(i18n.ES["Round {0} · Locked on! +{1}"] === "Ronda {0} · ¡Lo seguiste! +{1}" && i18n.ES["Cup {0} of {1}"] === "Vaso {0} de {1}" && i18n.ES["Dot {0} of {1}"] === "Punto {0} de {1}", "Spanish round and target labels");
t(/Solo el jueves 26 de noviembre de 2026/.test(fs.readFileSync(path.join(root, "admin.html"), "utf8")), "Spanish admin copy for November 26");
EE.CUPS_HOW.forEach((en, i) => t(i18n.ES[en] === EE.CUPS_HOW_ES[i], "Spanish cup line " + (i + 1)));
EE.DOT_HOW.forEach((en, i) => t(i18n.ES[en] === EE.DOT_HOW_ES[i], "Spanish dot line " + (i + 1)));
t(!/Five rounds|Cinco rondas|Follow the ball|glowing|Eagle Eye/.test(EE.CUPS_HOW.join(" ") + EE.DOT_HOW.join(" ")), "directions stay short and say orange");
t(i18n.ES["Round {0} · {1} cups · {2} pts"] === "Ronda {0} · {1} vasos · {2} pts", "Spanish cup round header");
t(i18n.ES["Round {0} · 1 dot · {1} pts"] === "Ronda {0} · 1 punto · {1} pts", "Spanish one-dot header");
t(i18n.ES["Round {0} · {1} dots · {2} pts"] === "Ronda {0} · {1} puntos · {2} pts", "Spanish two-dot header");
t(i18n.ES["Follow them…"] === "Síguelos…" && i18n.ES["Lost it · +0"] === "Se te escapó · +0", "Spanish follow and miss lines");
t(i18n.ES["Remember the three orange dots"] === "Recuerda los tres puntos naranjas" && i18n.ES["Tap all three dots"] === "Toca los tres puntos" && i18n.ES["Two more"] === "Dos más", "Spanish three-dot lines");
t(!i18n.ES["One of two · +{0}"] && !i18n.ES["Follow the glowing dots."], "partial and glowing copy are gone");
const eeSrc = fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
t(!/hop/.test(eeSrc) && !/One of two/.test(eeSrc) && !/glowing/.test(eeSrc), "no hop feint, partial credit, or glowing copy");
t(/Track round 2 is all or nothing/.test(admin) && !/pts per dot/.test(admin), "admin says track round 2 is all or nothing");
t(/className = "sr-only"/.test(eeSrc) && /aria-label", cupName/.test(eeSrc) && /Cup \{0\} of \{1\}/.test(eeSrc), "cup buttons carry Cup 1 of 4 as text and aria-label");
t(/t - at < 300/.test(eeSrc) && /now - state.lastAt >= DOUBLE_MS/.test(eeSrc) && /DOUBLE_MS = 300/.test(eeSrc), "a click is dropped only when it repeats the same touch inside 300 ms");
t(!/if \(reducedMotion\(\)\)/.test(eeSrc), "gameplay never branches on prefers-reduced-motion: cups and dots always move");
t(/setInterval\(\(\) => \{ if \(rawNow\(\) - lastFrame > 120\) advance\(\); \}, 50\)/.test(eeSrc) && /el > R\.secs \* 1000 \+ 1500\) finish\(\)/.test(eeSrc) && !/dog = setTimeout/.test(eeSrc), "the dot move has a timer fallback and a play-clock watchdog if requestAnimationFrame stops (no wall-clock watchdog that fires after an app switch)");
t(/const SOFT = reducedMotion\(\)/.test(eeSrc) && /SOFT \? 1 : c\.s/.test(eeSrc), "reduced motion only drops the cup size pulse and dimming");
t(/c\.el\.tabIndex = -1/.test(eeSrc) && /removeAttribute\("role"\)/.test(eeSrc), "cups leave the tab order after a pick");

function realMoves(moves) { return moves.filter(m => m.t !== "feint"); }
let rot2 = 0, far2 = 0, rot3 = 0, far3 = 0, n = 0;
for (let s = 0; s < 300; s++) {
  const seed = "eagleeye|seed-" + s;
  for (const tier of [1, 2, 3]) {
    const T = EE.TIERS[tier];
    const plan = EE.planCup(seed, tier);
    const again = EE.planCup(seed, tier);
    const ball = EE.replayBall(plan.startSlot, plan.moves);
    const cup = EE.replayCups(plan.n, plan.startSlot, plan.moves);
    n++;
    if (ball !== plan.finalSlot || cup !== plan.finalSlot) {
      t(false, seed + " tier " + tier + " ball " + ball + " cup " + cup + " final " + plan.finalSlot);
      continue;
    }
    if (plan.finalSlot < 0 || plan.finalSlot >= plan.n) t(false, "final slot out of range " + seed + " t" + tier);
    if (realMoves(plan.moves).length !== T.moves) t(false, "real move count " + seed + " t" + tier);
    if (plan.moves.filter(m => m.t === "feint").length !== T.feints) t(false, "feint count " + seed + " t" + tier);
    if (plan.moves.some(m => m.t === "feint" && m.kind !== "swap")) t(false, "a feint was not a swap " + seed + " t" + tier);
    const feintMoves = plan.moves.some(m => m.t === "feint" && EE.applyMove(2, m) !== 2);
    if (feintMoves) t(false, "a feint moved the ball " + seed);
    if (tier === 1) {
      const bad = plan.moves.some(m => m.t !== "swap" || Math.abs(m.b - m.a) > 2 || m.far);
      if (bad) t(false, "tier 1 left the near-swap set " + seed);
    }
    if (JSON.stringify(plan.moves) !== JSON.stringify(again.moves) || plan.finalSlot !== again.finalSlot || plan.startSlot !== again.startSlot) t(false, "same seed was not stable " + seed + " t" + tier);
    plan.moves.forEach(m => {
      if (m.t === "rot") { if (tier === 2) rot2++; if (tier === 3) rot3++; }
      if (m.t === "swap" && m.far) { if (tier === 2) far2++; if (tier === 3) far3++; }
    });
  }
  const full3 = EE.planCup(seed, 3);
  const alone = EE.planCup(seed, 3);
  if (JSON.stringify(full3) !== JSON.stringify(alone)) t(false, "tier 3 stream changed " + seed);
}
t(n === 900, "played 300 seeds × 3 tiers");
t(rot2 > 300 && far2 > 200, "tier 2 includes rotations (" + rot2 + ") and far swaps (" + far2 + ")");
t(rot3 > 400 && far3 > 300, "tier 3 includes rotations (" + rot3 + ") and far swaps (" + far3 + ")");
const a = EE.planCup("eagleeye|2026-11-22", 1);
const b = EE.planCup("eagleeye|2026-11-23", 1);
t(JSON.stringify(a.moves) !== JSON.stringify(b.moves), "a different date gets a different shuffle");

const day = EE.planCup("eagleeye|2026-11-22", 2);
let slot = day.startSlot;
day.moves.forEach(m => { slot = EE.applyMove(slot, m); });
t(slot === day.finalSlot && EE.replayCups(4, day.startSlot, day.moves) === day.finalSlot, "seeded tier 2 ball ends where the cups leave it");

const bank = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "content.js"), "utf8"), { window: bank });
const nov22 = bank.DAY_OVERRIDES["2026-11-22"];
const nov23 = bank.DAY_OVERRIDES["2026-11-23"];
t(nov22 && nov22.thinkFast === 65, "11/22 pins thinkFast #65");
t(bank.CONTENT.thinkFast[65][0].q.indexOf("truck gets stuck under a low bridge") > 0 && bank.CONTENT.thinkFast[65][1].answers.indexOf("palm") === 0, "thinkFast #65 is the bridge puzzle plus the palm riddle");
t(nov23 && nov23.thinkFast === 63 && bank.CONTENT.thinkFast[63][0].q.indexOf("matchsticks") > 0, "11/23 still names the banked matchstick teaser");
const scheduled63 = Object.keys(bank.DAY_OVERRIDES).filter(k => bank.DAY_OVERRIDES[k] && bank.DAY_OVERRIDES[k].thinkFast === 63);
t(scheduled63.length === 1 && scheduled63[0] === "2026-11-23", "only the 11/23 override names the matchstick index");
t(/if \(ready === "eagle" && window\.EagleEye\) return thinkFastPerception\(\)/.test(app) && /slot5Wanted/.test(app), "11/26 runs inside thinkFast");
t(!/eagleEye|eagleIntro|tr\("Eagle Eye"\)/.test(app), "the player never titles a screen Eagle Eye");
t(/const go = \[worldRush, history, sports, wordChallenge, thinkFast\]/.test(app), "the fifth category is always thinkFast");

function renderThinkFast(lang, day) {
  const nodes = new Set();
  function textOf(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.nodeValue || "";
    return (node.childNodes || []).map(textOf).join("");
  }
  function make(tag) {
    const el = {
      nodeType: 1, tagName: String(tag || "div").toUpperCase(), id: "", className: "",
      textContent: "", value: "", style: {}, dataset: {}, childNodes: [], children: [],
      classList: null, hidden: false
    };
    el.classList = {
      add() {}, remove() {}, toggle() {},
      contains(name) { return (" " + el.className + " ").includes(" " + name + " "); }
    };
    el.append = (...kids) => kids.flat().forEach(k => {
      if (k == null || k === false) return;
      el.childNodes.push(k); if (k.nodeType === 1) el.children.push(k); k.parentNode = el;
    });
    el.setAttribute = (k, v) => { if (k === "id") el.id = v; if (k === "class") el.className = v; };
    el.addEventListener = () => {};
    el.removeEventListener = () => {};
    el.querySelector = () => null;
    el.querySelectorAll = () => [];
    el.closest = () => null;
    el.contains = n => n === el || (el.childNodes || []).some(c => c === n || (c.contains && c.contains(n)));
    el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
    el.blur = () => {};
    el.focus = () => {};
    el.matches = () => false;
    el.remove = () => {};
    Object.defineProperty(el, "innerHTML", { set() { el.childNodes = []; el.children = []; }, get() { return ""; } });
    Object.defineProperty(el, "offsetWidth", { get() { return 390; } });
    nodes.add(el);
    return el;
  }
  const appEl = make("main");
  appEl.id = "app";
  const body = make("body");
  const document = {
    documentElement: make("html"),
    body: body,
    createElement: make,
    createTextNode: text => ({ nodeType: 3, nodeValue: String(text), textContent: String(text) }),
    getElementById: id => id === "app" ? appEl : null,
    querySelector: sel => sel === "#app" ? appEl : null,
    querySelectorAll: () => [],
    addEventListener() {},
    scrollingElement: { scrollHeight: 800 }
  };
  const sandbox = {
    console, document,
    location: { search: "?dgtest&lang=" + lang, protocol: "file:", href: "file:///index.html" },
    localStorage: (() => { const bag = {}; return { getItem: k => (k in bag ? bag[k] : null), setItem: (k, v) => { bag[k] = String(v); }, removeItem: k => { delete bag[k]; } }; })(),
    MutationObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval, clearInterval,
    performance: { now: () => 0 }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
    navigator: { userAgent: "node" }, CSS: { supports: () => true },
    innerHeight: 844, innerWidth: 390, getComputedStyle: () => ({ fontSize: "16px" }),
    confirm: () => false, scrollTo() {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const load = file => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), sandbox, { filename: file });
  sandbox.BC_NO_BOOT = true;
  load("content.js");
  load("anagrams.js");
  load("eagle-eye.js");
  load("i18n.js");
  load("app.js");
  sandbox.DGTest.at(day, 4);
  return { text: textOf(appEl), cap: sandbox.DGTest.cap(day, 4), other: sandbox.DGTest.cap(day, 0), grade: (score, index) => sandbox.DGTest.grade(score, day, index) };
}
["en", "es"].forEach(lang => {
  let view = null;
  try { view = renderThinkFast(lang, "2026-11-26"); }
  catch (e) { t(false, lang + " 11/26 render threw " + e.message); return; }
  const text = view.text;
  t(!/Eagle Eye|Ojo de Águila/.test(text), lang + " 11/26 renders no Eagle Eye");
  t(lang === "es" ? /Rompecocos/.test(text) : /Brain Teaser/.test(text), lang + " 11/26 uses the Think Fast name");
  t(/375/.test(text) && /625/.test(text), lang + " 11/26 shows 375 and 625 (" + text.slice(0, 220) + ")");
  t(lang === "es" ? /Vasos/.test(text) && /Sigue el punto/.test(text) : /Cup Shuffle/.test(text) && /Track the Dot/.test(text), lang + " 11/26 names both questions");
  t(view.cap === 1000 && view.other === 1000, lang + " 11/26 Think Fast max is 1,000");
  t(lang === "es" ? /Vale hasta\s*1,000 puntos/.test(text) : /Worth up to\s*1,000 points/.test(text), lang + " start card says up to 1,000");
  t(/\/1,000 pts/.test(text), lang + " header is /1,000");
  const perfect = view.grade(1000, 4), zero = view.grade(0, 4);
  t(perfect.quip === "top" && perfect.block === "🟩" && perfect.fx === "sparkle", lang + " 1,000/1,000 is the top-tier section sparkle (finale is final results only)");
  t(zero.quip === "zero" && zero.block === "🟥" && zero.fx === "rain", lang + " 0/1,000 is the bottom tier");
});
["en", "es"].forEach(lang => {
  let view = null;
  try { view = renderThinkFast(lang, "2026-11-27"); }
  catch (e) { t(false, lang + " 11/27 render threw " + e.message); return; }
  t(!/Eagle Eye|Ojo de Águila/.test(view.text), lang + " 11/27 renders no Eagle Eye");
  t(lang === "es" ? /Rompecocos/.test(view.text) : /Brain Teaser/.test(view.text), lang + " 11/27 uses the Brain Teaser name");
  t(/375/.test(view.text) && /625/.test(view.text), lang + " 11/27 shows 375 and 625");
  t(view.cap === 1000 && view.other === 1000, lang + " 11/27 Think Fast max is 1,000");
});
["en", "es"].forEach(lang => {
  let view = null;
  try { view = renderThinkFast(lang, "2026-11-28"); }
  catch (e) { t(false, lang + " 11/28 render threw " + e.message); return; }
  t(!/Eagle Eye|Ojo de Águila/.test(view.text), lang + " 11/28 renders no Eagle Eye");
  t(lang === "es" ? /Rompecocos/.test(view.text) : /Brain Teaser/.test(view.text), lang + " 11/28 uses the Brain Teaser name");
  t(lang === "es" ? /Vasos/.test(view.text) && /Sigue el punto/.test(view.text) : /Cup Shuffle/.test(view.text) && /Track the Dot/.test(view.text), lang + " 11/28 names both questions");
  t(/375/.test(view.text) && /625/.test(view.text), lang + " 11/28 shows 375 and 625");
  t(view.cap === 1000 && view.other === 1000, lang + " 11/28 Think Fast max is 1,000");
});
["en", "es"].forEach(lang => {
  let view = null;
  try { view = renderThinkFast(lang, "2026-12-02"); }
  catch (e) { t(false, lang + " 12/02 render threw " + e.message); return; }
  t(!/Eagle Eye|Ojo de Águila/.test(view.text), lang + " 12/02 renders no Eagle Eye");
  t(lang === "es" ? /Rompecocos/.test(view.text) : /Brain Teaser/.test(view.text), lang + " 12/02 uses the Brain Teaser name");
  t(lang === "es" ? /Vasos/.test(view.text) && /Sigue el punto/.test(view.text) : /Cup Shuffle/.test(view.text) && /Track the Dot/.test(view.text), lang + " 12/02 names both questions");
  t(/375/.test(view.text) && /625/.test(view.text), lang + " 12/02 shows 375 and 625");
  t(view.cap === 1000 && view.other === 1000, lang + " 12/02 Think Fast max is 1,000");
});
{
  const plain = renderThinkFast("en", "2026-11-25");
  t(/400 and 600/.test(plain.text) && !/Cup Shuffle/.test(plain.text) && !/Eagle Eye/.test(plain.text), "11/25 stays the regular Think Fast intro");
  t(plain.cap === 1000 && /1,000 points/.test(plain.text) && /\/1,000 pts/.test(plain.text), "11/25 still says up to 1,000");
}

const lbSrc = fs.readFileSync(path.join(root, "leaderboard.js"), "utf8");
t(!/Eagle Eye|Ojo de Águila/.test(lbSrc), "leaderboard.js has no Eagle Eye label");
const lbSandbox = { console, document: { body: {}, documentElement: { lang: "en" }, getElementById() { return null; }, querySelector() { return null; }, createElement() { return { style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, append() {} }; }, addEventListener() {} }, location: { search: "", protocol: "file:", href: "file:///" }, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, fetch() { return Promise.resolve({ json: async () => ({}) }); } };
lbSandbox.window = lbSandbox;
lbSandbox.BCDaily = { todayKey: () => "2026-11-25" };
lbSandbox.EagleEye = { on: key => key === "2026-11-26" };
vm.createContext(lbSandbox);
vm.runInContext(lbSrc, lbSandbox, { filename: "leaderboard.js" });
const lb = lbSandbox.DailyBoard;
t(lb.fifthName("2026-11-25") === "Think Fast", "11/25 board tab is Think Fast");
t(lb.fifthName("2026-11-22") === "Think Fast", "11/22 board tab is Think Fast");
t(lb.fifthName("2026-11-26") === "Brain Teaser", "11/26 board tab is Brain Teaser");
t(lb.fifthName("2026-11-27") === "Brain Teaser", "11/27 board tab is Brain Teaser");
t(lb.fifthName("2026-11-28") === "Brain Teaser", "11/28 board tab is Brain Teaser");
t(["2026-11-22","2026-11-23","2026-11-24","2026-11-25","2026-11-26","2026-11-27","2026-11-28"].every(d => lb.fifthName(d) !== "Eagle Eye"), "no day uses an Eagle Eye board tab");

console.log(pass + " passed, " + fail + " failed");
if (rot2) console.log("tier2 rot/seed", (rot2 / 300).toFixed(2), "far/seed", (far2 / 300).toFixed(2), "tier3 rot/seed", (rot3 / 300).toFixed(2), "far/seed", (far3 / 300).toFixed(2));
process.exit(fail ? 1 : 0);
