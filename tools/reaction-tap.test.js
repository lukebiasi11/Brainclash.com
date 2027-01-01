/* Reaction Tap is the fifth category on 2026-11-29 (standard) and 2026-12-03 (relaxed).
   2026-11-26 through 2026-11-28 stay Cup Shuffle and Track the Dot.
   Points: hits/targets × round points, minus 10% of the round per red tap, floored at 0.
   The category total is rounded. The cap is 1,000 and the day total stays 5,000. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const RT = require("../reaction-tap.js");
const EE = require("../eagle-eye.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

t(RT.DAY === "2026-11-29" && RT.DAYS.join(",") === "2026-11-29,2026-12-03,2026-12-07,2026-12-10,2026-12-13,2026-12-18,2026-12-26,2027-01-02" && RT.on("2026-11-29") && RT.on("2026-12-03") && RT.on("2026-12-07") && !RT.on("2026-12-17") && !RT.on("2026-11-28") && !RT.on("2026-11-30") && !RT.on("2026-11-26") && !RT.on("2026-11-27") && !RT.on("2026-12-01") && !RT.on("2026-12-02") && !RT.on("2026-12-06") && !RT.on("2026-12-16") && RT.on("2026-12-18") && RT.on("2026-12-26") && RT.on("2027-01-02") && !RT.on("2026-12-25") && !RT.on("2027-01-01"), "2026-11-29, 2026-12-03, 2026-12-07, 2026-12-18 and 2026-12-26 run Reaction Tap");
t(RT.DAY_TIMING["2026-12-26"] === "standard" && RT.dayPlan("2026-12-26") && RT.dayPlan("2026-12-26").cap === 1000 && !RT.driftOn("2026-12-26") && !EE.on("2026-12-26"), "2026-12-26 is standard Reaction Tap alone for 1,000, and Eagle Eye stays off");
t(EE.on("2026-11-26") && EE.on("2026-11-27") && EE.on("2026-11-28") && !EE.on("2026-11-29"), "11/26-11/28 stay on Eagle Eye and 11/29 does not");
["2026-11-26", "2026-11-27", "2026-11-28"].forEach(d => t(!RT.on(d) && EE.playFor(d) && EE.playFor(d).cap === 1000, d + " Brain Teaser is unchanged"));
const plan = RT.dayPlan("2026-11-29");
t(plan && plan.rounds.join(",") === "250,375,375" && plan.cap === 1000 && plan.dayTotal == null, "11/29 is 250 + 375 + 375 and the day total stays 5,000");
t(RT.dayPlan("2026-11-28") == null && RT.playFor("2026-11-30") == null && RT.playFor("2026-12-02") == null, "other days have no Reaction Tap plan");
const plan03 = RT.dayPlan("2026-12-03");
t(plan03 && plan03.rounds.join(",") === "250,375,375" && plan03.cap === 1000 && plan03.dayTotal == null, "12/03 is 250 + 375 + 375 and the day total stays 5,000");

t(RT.ROUNDS[0].targets === 12 && RT.ROUNDS[0].life === 900 && RT.ROUNDS[0].every === 650 && RT.ROUNDS[0].size === 60 && RT.ROUNDS[0].decoys === 0 && RT.ROUNDS[0].pts === 250, "round 1 is 12 targets, 900 ms, every 650 ms, 60 px, 250");
t(RT.ROUNDS[1].targets === 14 && RT.ROUNDS[1].life === 750 && RT.ROUNDS[1].every === 550 && RT.ROUNDS[1].size === 48 && RT.ROUNDS[1].decoys === 2 && RT.ROUNDS[1].pts === 375, "round 2 is 14 targets, 750 ms, every 550 ms, 48 px, 2 red, 375");
t(RT.ROUNDS[2].targets === 16 && RT.ROUNDS[2].life === 600 && RT.ROUNDS[2].every === 450 && RT.ROUNDS[2].size === 38 && RT.ROUNDS[2].decoys === 4 && RT.ROUNDS[2].pts === 375, "round 3 is 16 targets, 600 ms, every 450 ms, 38 px, 4 red, 375");
t(RT.ROUNDS[2].size >= RT.MIN_TOUCH && RT.MIN_TOUCH === 36 && RT.ROUNDS[2].size < RT.ROUNDS[1].size && RT.ROUNDS[1].size < RT.ROUNDS[0].size, "rounds get smaller and round 3 stays at least 36 px");
t(RT.scoreRound(12, 12, 0, 250) === 250 && RT.scoreRound(9, 12, 0, 250) === 187.5, "a round is hits over targets times its points");
t(RT.scoreRound(14, 14, 1, 375) === 337.5 && RT.scoreRound(16, 16, 4, 375) === 225, "each red tap costs 10% of that round");
t(RT.scoreRound(0, 12, 3, 250) === 0 && RT.scoreRound(1, 12, 20, 250) === 0, "a round floors at 0");
t(RT.scoreTotal([187.5, 337.5, 225]) === 750, "the total rounds the sum");
t(RT.scoreTotal([(10 / 12) * 250, 375, (12 / 16) * 375]) === 865, "a fractional sum rounds once at the end");
t(RT.onEpoch(Math.floor(Date.parse("2026-11-29T00:00:00Z") / 864e5)) === true && RT.onEpoch(Math.floor(Date.parse("2026-12-03T00:00:00Z") / 864e5)) === true && RT.onEpoch(Math.floor(Date.parse("2026-11-28T00:00:00Z") / 864e5)) === false && RT.onEpoch(Math.floor(Date.parse("2026-12-02T00:00:00Z") / 864e5)) === false, "epoch matches the admin date key");

function inside(layout) {
  return layout.circles.every(c => c.x - c.r >= -0.01 && c.x + c.r <= layout.width + 0.01 && c.y - c.r >= -0.01 && c.y + c.r <= layout.height + 0.01);
}
function maxAlive(layout, kind) {
  const circles = layout.circles.filter(c => !kind || c.kind === kind);
  let max = 0;
  const end = circles.reduce((m, c) => Math.max(m, c.at + c.life), 0);
  for (let tms = 0; tms <= end; tms += 25) {
    let n = 0;
    circles.forEach(c => { if (tms >= c.at && tms < c.at + c.life) n++; });
    if (n > max) max = n;
  }
  return max;
}
const seed = "reaction|2026-11-29";
const wide = 351, tall = 300;
[0, 1, 2].forEach(i => {
  const layout = RT.planRound(seed, i, wide, tall);
  const again = RT.planRound(seed, i, wide, tall);
  const spec = RT.ROUNDS[i];
  t(layout.circles.length === spec.targets + spec.decoys, "round " + (i + 1) + " spawns every target and decoy");
  t(layout.circles.filter(c => c.kind === "good").length === spec.targets && layout.circles.filter(c => c.kind === "bad").length === spec.decoys, "round " + (i + 1) + " keeps reds out of the target count");
  t(inside(layout), "round " + (i + 1) + " stays inside a 375-wide arena");
  t(layout.circles.every(c => c.size === spec.size && c.size >= 36), "round " + (i + 1) + " touch size is the round size");
  t(JSON.stringify(layout.circles) === JSON.stringify(again.circles), "round " + (i + 1) + " layout is stable for the date seed");
});
t(maxAlive(RT.planRound(seed, 0, wide, tall), "good") === 2, "round 1 keeps about two targets up at once");
t(JSON.stringify(RT.planRound(seed, 0, wide, tall).circles) !== JSON.stringify(RT.planRound("reaction|2026-11-30", 0, wide, tall).circles), "a different date gets a different layout");
t(JSON.stringify(RT.planRound(seed, 0, wide, tall).circles) !== JSON.stringify(RT.planRound(seed, 1, wide, tall).circles), "rounds do not share one layout");
t(inside(RT.planRound(seed, 2, 320, 220)) && RT.planRound(seed, 2, 320, 220).circles.every(c => c.size >= 36), "round 3 still fits a narrower arena at 36 px or more");

t(RT.LEAD_MS === 400 && RT.VIS_MIN === 0.35 && RT.VIS_FLOOR === 8, "lead and shrink match the practice Page");
t(RT.timingFor("2026-11-29").id === "standard" && RT.timingFor("2026-11-29").lifeScale === 1, "11/29 stays on standard timing");
t(RT.TIMING.gentle.lifeScale === 1.18 && RT.lifeFor(RT.ROUNDS[0], RT.TIMING.gentle) === 1062 && RT.lifeFor(RT.ROUNDS[2], RT.TIMING.gentle) === 708, "gentle is +18% lifetimes and does not change the listed rounds");
t(RT.playFor("2026-11-29").timing === "standard" && RT.playFor("2026-11-29").rounds[0].life === 900 && RT.playFor("2026-11-29").rounds[0].every === 650, "11/29 play plan keeps nominal lives and spawn intervals");
t(RT.DAY_TIMING["2026-12-03"] === "relaxed" && RT.timingFor("2026-12-03").id === "relaxed" && RT.DAY_TIMING["2026-12-03"] !== "gentle" && RT.DAY_TIMING["2026-11-29"] === "standard" && RT.DAY_TIMING["2026-12-07"] === "standard" && RT.timingFor("2026-12-07").id === "standard", "12/03 uses relaxed, not gentle; 11/29 and 12/07 stay standard");
t(RT.TIMING.relaxed.lifeScale === 1.1 && RT.TIMING.relaxed.everyScale === 1.1, "relaxed is +10% lives and +10% spawn intervals");
const p03 = RT.playFor("2026-12-03");
t(p03 && p03.timing === "relaxed" && p03.rounds[0].life === 990 && p03.rounds[0].every === 715 && p03.rounds[0].targets === 12 && p03.rounds[0].size === 60 && p03.rounds[0].decoys === 0 && p03.rounds[0].pts === 250, "12/03 round 1 is 12 blue, 990 ms, every 715 ms, 60 px, 250");
t(p03.rounds[1].life === 825 && p03.rounds[1].every === 605 && p03.rounds[1].targets === 14 && p03.rounds[1].size === 48 && p03.rounds[1].decoys === 2 && p03.rounds[1].pts === 375, "12/03 round 2 is 14 blue, 825 ms, every 605 ms, 48 px, 2 red, 375");
t(p03.rounds[2].life === 660 && p03.rounds[2].every === 495 && p03.rounds[2].targets === 16 && p03.rounds[2].size === 38 && p03.rounds[2].decoys === 4 && p03.rounds[2].pts === 375, "12/03 round 3 is 16 blue, 660 ms, every 495 ms, 38 px, 4 red, 375");
t(p03.cap === 1000 && p03.rounds[0].pts + p03.rounds[1].pts + p03.rounds[2].pts === 1000, "12/03 cap stays 1,000");
t(RT.everyFor(RT.ROUNDS[0], RT.TIMING.gentle) === 650 && RT.everyFor(RT.ROUNDS[0], RT.TIMING.standard) === 650, "gentle and standard leave the spawn interval alone");
t(RT.visualSize(60, 1) === 60 && RT.visualSize(60, 0) === Math.max(8, 60 * 0.35) && RT.visualSize(38, 0) === Math.max(8, 38 * 0.35), "visible disc shrinks to 35%, not to nothing");
t(RT.hitSize(38) === 38 && RT.hitSize(60) === 60 && RT.hitSize(20) === 36, "the tap target stays at the starting size, floored at 36 px");
[0, 1, 2].forEach(i => {
  const layout = RT.planRound(seed, i, wide, tall);
  const spec = RT.ROUNDS[i];
  const times = layout.circles.map(c => c.at);
  t(times[0] === RT.LEAD_MS, "round " + (i + 1) + " waits 400 ms before the first circle");
  t(times.every((at, n) => at === RT.LEAD_MS + n * spec.every), "round " + (i + 1) + " spaces every circle, including reds, on the spawn interval");
  t(layout.circles.slice(0, 2).every(c => c.kind === "good") || spec.decoys === 0, "round " + (i + 1) + " never starts with a red");
  t(layout.circles.every(c => c.life === spec.life), "round " + (i + 1) + " standard lives stay nominal");
});
const gentleR2 = RT.planRound(seed, 1, wide, tall, RT.TIMING.gentle);
t(gentleR2.life === 885 && gentleR2.circles.every(c => c.life === 885) && gentleR2.circles[0].at === 400 && gentleR2.circles[1].at === 400 + 550, "gentle lengthens lives only, not the spawn cadence");
const relaxedR1 = RT.planRound("reaction|2026-12-03", 0, wide, tall, RT.TIMING.relaxed);
const relaxedPlay = RT.playFor("2026-12-03").rounds[0];
t(relaxedR1.life === 990 && relaxedR1.every === 715 && relaxedR1.circles.every(c => c.life === 990) && relaxedR1.circles[0].at === 400 && relaxedR1.circles[1].at === 400 + 715, "relaxed lengthens lives and the spawn cadence");
t(relaxedR1.circles.filter(c => c.kind === "good").length === 12 && relaxedR1.circles.filter(c => c.kind === "bad").length === 0 && relaxedPlay.size === 60, "relaxed keeps the same counts, sizes, and scoring");
const relaxedR2 = RT.planRound("reaction|2026-12-03", 1, wide, tall, RT.TIMING.relaxed);
t(relaxedR2.life === 825 && relaxedR2.every === 605 && relaxedR2.circles[1].at === 400 + 605 && relaxedR2.circles.filter(c => c.kind === "bad").length === 2, "relaxed round 2 uses 825/605 and still has 2 reds");

const src = fs.readFileSync(path.join(root, "reaction-tap.js"), "utf8");
{
  const fakeRoot = {}, fakeModule = { exports: {} };
  vm.runInNewContext(src, { window: fakeRoot, globalThis: fakeRoot, module: fakeModule, console, setTimeout, clearTimeout, setInterval, clearInterval });
  t(!!fakeRoot.ReactionTap && fakeRoot.ReactionTap === fakeModule.exports && typeof fakeRoot.ReactionTap.on === "function" && fakeRoot.ReactionTap.on("2026-12-03"), "attaches ReactionTap even when module.exports exists");
  t(!/else root\.ReactionTap = api/.test(src) && /root\.ReactionTap = api/.test(src), "UMD always assigns root.ReactionTap");
}
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
t(/nextFrame\(step\)/.test(src) && /requestAnimationFrame\(go\)/.test(src) && /pointerdown/.test(src) && /click/.test(src), "the arena shrinks on a frame loop and takes touch and mouse");
t(/rt-still/.test(src) && /prefers-reduced-motion/.test(src) && /rt-toast.rt-still\{animation:none/.test(css), "reduced motion stills only the result toasts");
t(!/rt-dot\{[^}]*animation/.test(css), "the circles are not a CSS animation");
t(/Reaction Tap/.test(index) === false && index.includes("reaction-tap.js?v=jan02a") && admin.includes("reaction-tap.js?v=jan02a"), "the page loads reaction-tap.js at dec7a");
t(/function slot5Wanted\(key\) \{[\s\S]*CityStreet[\s\S]*ReactionTap[\s\S]*EagleEye/.test(app) && app.indexOf("thinkFastCityStreet") < app.indexOf("thinkFastReaction") && /if \(ready === "city" && window\.CityStreet\) return thinkFastCityStreet\(\);\n  if \(ready === "tap" && window\.ReactionTap\) return thinkFastReaction\(\);\n  if \(ready === "eagle" && window\.EagleEye\) return thinkFastPerception\(\)/.test(app), "slot 5 tries City Street, then Reaction Tap, then Eagle Eye");
t(/thinkCatName\(p\.day\)/.test(app) && /thinkCatName\(hero && hero\.day/.test(app), "stored results keep the slot-5 name from that day");
t(/\$\{nice\(k\)\}\. Reaction Tap\. Three rounds/.test(admin) && /Reflejos/.test(admin), "the admin card names Reaction Tap (dated per day; riddle days show the 750 split)");

const i18n = require("../i18n.js");
RT.HOW.forEach((en, i) => t(i18n.ES[en] === RT.HOW_ES[i], "Spanish instruction " + (i + 1)));
t(i18n.ES["Reaction Tap"] === "Reflejos", "Spanish tab name");
t(i18n.ES[RT.INTRO].indexOf("Tres rondas") === 0, "Spanish category instructions");
t(i18n.ES["Round {0} · {1} of {2} · +{3}"] === "Ronda {0} · {1} de {2} · +{3}", "Spanish round toast");
t(i18n.ES["Round {0} · {1} of {2} · red {3} · +{4}"] === "Ronda {0} · {1} de {2} · rojos {3} · +{4}", "Spanish red-tap toast");
t(!/Eagle Eye|Ojo de Águila/.test(RT.HOW.join(" ") + RT.INTRO), "instructions do not say Eagle Eye");

const bank = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "content.js"), "utf8"), { window: bank });
const esBank = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "content.es.js"), "utf8"), { window: esBank });
const drafts = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "drafts.js"), "utf8"), { window: drafts });
t(bank.DAY_OVERRIDES["2026-11-29"].worldRush === 65 && bank.DAY_OVERRIDES["2026-11-29"].history === 66 && bank.DAY_OVERRIDES["2026-11-29"].sports === 64, "11/29 pins world 65, history 66, sports 64");
t(bank.DAY_OVERRIDES["2026-11-29"].thinkFast == null && bank.DAY_OVERRIDES["2026-11-29"].wordBridge == null, "11/29 does not pin Think Fast or Word Bridge");
t(!drafts.ADMIN_DRAFTS["2026-11-29"] && !drafts.ADMIN_DRAFTS_ES["2026-11-29"] && !drafts.ADMIN_DRAFTS["2026-11-30"] && !drafts.ADMIN_DRAFTS_ES["2026-11-30"], "11/29 and 11/30 left the drafts");
const world = bank.CONTENT.worldRush[65];
t(world.pins[0].name === "Nova Scotia, Canada" && world.pins[0].lat === 45 && world.pins[0].lon === -63, "Nova Scotia pin");
t(world.pins[1].name === "Valley of the Kings, Egypt" && world.pins[1].lat === 25.74 && world.pins[1].lon === 32.6, "Valley of the Kings pin");
t(bank.CONTENT.history[66].theme === "Songs, swipes and superstars" && bank.CONTENT.history[66].events.length === 5, "timeline theme and length");
t(bank.CONTENT.history[66].events[0][1] === "Rihanna releases \"Umbrella\"" && bank.CONTENT.history[66].events[4][2] === 2025, "timeline wording stays the draft");
const mvp = bank.CONTENT.sports[64];
t(mvp.map(q => q.type).join("/") === "mc/text/reveal" && mvp[0].options[2] === "Tom Cruise" && mvp[0].a === 2, "Tom Cruise multiple choice");
t(mvp[1].answers[0] === "the undertaker" && mvp[1].answers.indexOf("undertaker") === 1, "Undertaker typed answers");
t(mvp[2].answer === "Jake Paul" && mvp[2].accept.indexOf("Jake Joseph Paul") >= 0, "Jake Paul reveal");
t(esBank.CONTENT_ES.worldRush[65].pins[0].name === "Nueva Escocia, Canadá" && esBank.CONTENT_ES.worldRush[65].pins[1].name === "Valle de los Reyes, Egipto", "Spanish pin names");
t(esBank.CONTENT_ES.history[66].theme === "Canciones, apps y superestrellas", "Spanish timeline theme");
t(esBank.CONTENT_ES.sports[64][0].options[2] === "Tom Cruise" && /Misión imposible/.test(esBank.CONTENT_ES.sports[64][0].q), "Spanish Tom Cruise question");

const document = {
  documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
  body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
  querySelector() { return null; },
  getElementById() { return { style: {} }; },
  addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
};
const sandbox = {
  console, document,
  location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
  localStorage: { getItem: () => null, setItem() {} },
  navigator: { userAgent: "node" },
  MutationObserver: class { observe() {} disconnect() {} },
  addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
  setTimeout, clearTimeout, setInterval, clearInterval,
  performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
  CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
  matchMedia: () => ({ matches: false, addEventListener() {} })
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
sandbox.BC_NO_BOOT = true;
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}
const day = sandbox.BCDaily.getDailySet("2026-11-29");
t(day.wordGame.id === "bridge" && day.wordGame.name === "Word Bridge", "11/29 Word Nerd stays Word Bridge");
t(sandbox.CONTENT.worldRush.indexOf(day.worldRush) === 65, "11/29 world index");
t(sandbox.CONTENT.history.indexOf(day.history) === 66, "11/29 history index");
t(sandbox.CONTENT.sports.indexOf(day.sports) === 64, "11/29 sports index");
t(sandbox.DGScore.slot5Name("2026-11-22") === "Think Fast", "a stored Think Fast day stays Think Fast");
t(sandbox.DGScore.slot5Name("2026-11-26") === "Brain Teaser" && sandbox.DGScore.slot5Name("2026-11-28") === "Brain Teaser", "stored Brain Teaser days stay Brain Teaser");
t(sandbox.DGScore.slot5Name("2026-11-29") === "Reaction Tap", "11/29 slot 5 is Reaction Tap");
t(sandbox.DGScore.slot5Name("2026-12-03") === "Reaction Tap", "12/03 slot 5 is Reaction Tap");
t(sandbox.DGScore.slot5Name("2026-12-02") === "Brain Teaser" && sandbox.DGScore.slot5Name("2026-12-01") === "Memory Match", "12/02 stays Brain Teaser and 12/01 stays Memory Match");
t(sandbox.DGTest.cap("2026-12-03", 4) === 1000, "12/03 slot 5 cap stays 1,000");
t(sandbox.DGScore.slot5Name("2026-12-07") === "Reaction Tap", "12/07 slot 5 is Reaction Tap");
t(sandbox.DGTest.cap("2026-12-07", 4) === 1000, "12/07 slot 5 cap stays 1,000");
t(sandbox.DGScore.slot5Name("2026-11-30") === "City Street", "11/30 slot 5 is City Street");
t(sandbox.DGTest.cap("2026-11-29", 4) === 1000 && sandbox.DGTest.cap("2026-11-29", 0) === 1000, "11/29 category caps stay 1,000");
t(/return 5000/.test(app), "the day total function still returns 5,000");

const lbSrc = fs.readFileSync(path.join(root, "leaderboard.js"), "utf8");
const lbSandbox = { console, document: { body: {}, documentElement: { lang: "en" }, getElementById() { return null; }, querySelector() { return null; }, createElement() { return { style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, addEventListener() {} }; }, addEventListener() {} }, location: { search: "", protocol: "file:", href: "file:///" }, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, fetch() { return Promise.resolve({ json: async () => ({}) }); }, CityStreet: { on: key => key === "2026-11-30" }, ReactionTap: { on: key => key === "2026-11-29" }, EagleEye: { on: key => key === "2026-11-26" || key === "2026-11-27" || key === "2026-11-28" } };
lbSandbox.window = lbSandbox;
lbSandbox.BCDaily = { todayKey: () => "2026-11-29" };
vm.createContext(lbSandbox);
vm.runInContext(lbSrc, lbSandbox, { filename: "leaderboard.js" });
const lb = lbSandbox.DailyBoard;
t(lb.fifthName("2026-11-29") === "Think Fast", "11/29 board tab is Think Fast");
t(lb.fifthName("2026-11-30") === "Think Fast", "11/30 board tab is Think Fast");
t(lb.fifthName("2026-11-28") === "Think Fast" && lb.fifthName("2026-11-22") === "Think Fast", "board tabs use Think Fast for slot 5");


// Drifting targets (2026-12-18 demo only; earlier days unchanged)
t(RT.driftOn("2026-12-18") === true && RT.driftFor("2026-12-18") && RT.driftFor("2026-12-18").id === "arcade", "12/18 enables arcade drifting targets");
["2026-11-29", "2026-12-03", "2026-12-07", "2026-12-10", "2026-12-13"].forEach(d => {
  t(RT.driftOn(d) === false && RT.driftFor(d) === null, d + " has no drift");
  t(RT.introFor(d) === RT.INTRO, d + " keeps the classic Reaction Tap intro");
  const a = RT.planRound("reaction|" + d, 1, 340, 380, RT.timingFor(d));
  const b = RT.planRound("reaction|" + d, 1, 340, 380, RT.timingFor(d), RT.driftFor(d));
  t(b.drift === null && JSON.stringify(a.circles) === JSON.stringify(b.circles), d + " planRound is unchanged");
});
t(RT.introFor("2026-12-18") === RT.DRIFT_INTRO && /drifting/i.test(RT.DRIFT_INTRO), "12/18 uses the drifting targets intro");
const i18nSrc = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
t(i18nSrc.includes(RT.DRIFT_INTRO) && i18nSrc.includes("En las rondas 2 y 3 empiezan a moverse"), "12/18 drifting intro has EN and LatAm ES text in i18n.js");
const d18 = RT.driftFor("2026-12-18");
const r1d = RT.planRound("reaction|2026-12-18", 0, 340, 380, RT.timingFor("2026-12-18"), d18);
const r2d = RT.planRound("reaction|2026-12-18", 1, 340, 380, RT.timingFor("2026-12-18"), d18);
const r3d = RT.planRound("reaction|2026-12-18", 2, 340, 380, RT.timingFor("2026-12-18"), d18);
t(r1d.circles.every(c => c.speed === 0 && c.vx === 0 && c.vy === 0), "12/18 round 1 stays completely static");
t(r2d.circles.every(c => c.speed === d18.speeds[1] && Math.hypot(c.vx, c.vy) > 90), "12/18 round 2 circles drift at round 2 speed");
t(d18.speeds[2] > d18.speeds[1] && d18.decoySpeeds[2] > d18.decoySpeeds[1], "12/18 round 3 drifts faster than round 2");
t(r3d.circles.filter(c => c.kind === "good").every(c => c.speed === d18.speeds[2]), "12/18 round 3 blue targets use round 3 speed");
const r3Reds = r3d.circles.filter(c => c.kind === "bad");
t(r3Reds.length === 4 && r3Reds.every(c => c.speed === d18.decoySpeeds[2] && typeof c.crosses === "number" && r3d.circles[c.crosses].kind === "good"), "12/18 round 3 red decoys cross overlapping blue target paths");
let inBounds = true;
[r1d, r2d, r3d].forEach(rp => {
  rp.circles.forEach(c => {
    const pad = RT.hitSizeFor(c, d18) / 2;
    for (let ms = 0; ms <= c.life; ms += 50) {
      const p = RT.posAt(c, ms, rp.width, rp.height, pad);
      if (p.x < pad - 0.01 || p.x > rp.width - pad + 0.01 || p.y < pad - 0.01 || p.y > rp.height - pad + 0.01) inBounds = false;
    }
  });
});
t(inBounds, "all drifting circles bounce and stay strictly inside arena bounds for their entire lifetime");
t(RT.hitSizeFor(r2d.circles.find(c => c.kind === "good"), d18) === 48 + d18.touchSlop && RT.hitSizeFor(r2d.circles.find(c => c.kind === "bad"), d18) === 48, "drifting blue targets get touch-slop while red decoys stay tight");
t(RT.scoreTotal([RT.scoreRound(12, 12, 0, 250), RT.scoreRound(14, 14, 0, 375), RT.scoreRound(16, 16, 0, 375)]) === 1000, "drifting targets scoring cap stays 1,000");

// 2026-12-26 punch-up only. Earlier dates keep the standard spawn plan.
t(RT.twistOn("2026-12-26") && !RT.twistOn("2026-12-18") && !RT.twistOn("2026-12-13") && !RT.twistOn("2026-12-07") && !RT.twistOn("2027-01-02"), "only 2026-12-26 uses the Reaction Tap twist");
t(JSON.stringify(RT.planRound("reaction|2026-12-07", 1, 340, 380, RT.timingFor("2026-12-07")).circles) === JSON.stringify(RT.planRound("reaction|2026-12-07", 1, 340, 380, RT.timingFor("2026-12-07"), null, "2026-12-07").circles), "12/07 plan stays the standard layout");
t(JSON.stringify(RT.planRound("reaction|2026-12-18", 2, 340, 380, RT.timingFor("2026-12-18"), RT.driftFor("2026-12-18")).circles) === JSON.stringify(RT.planRound("reaction|2026-12-18", 2, 340, 380, RT.timingFor("2026-12-18"), RT.driftFor("2026-12-18"), "2026-12-18").circles), "12/18 drift plan stays unchanged");
{
  const day = "2026-12-26";
  const seed26 = "reaction|" + day;
  const layouts = [0, 1, 2].map(i => RT.planRound(seed26, i, 351, 520, RT.timingFor(day), null, day));
  const blues = layouts.map(l => l.circles.filter(c => c.kind === "good").length);
  const reds = layouts.map(l => l.circles.filter(c => c.kind === "bad").length);
  t(blues.join(",") === "12,14,16" && reds.join(",") === "3,5,7", "12/26 keeps 12/14/16 blues and adds reds to 3/5/7");
  t(layouts.every(l => maxAlive(l) <= 3), "12/26 never shows more than 3 targets at once");
  t(layouts[1] && maxAlive(layouts[1]) === 3 && maxAlive(layouts[2]) === 3, "12/26 rounds 2 and 3 reach 3 live targets during triples");
  t(layouts[0].circles.slice(0, 3).every(c => c.kind === "good" && !c.pair) && layouts[1].circles.slice(0, 3).every(c => c.kind === "good" && !c.pair) && layouts[2].circles.slice(0, 3).every(c => c.kind === "good" && !c.pair), "12/26 opens each round on crisp single blues");
  t(RT.TWIST_ROUNDS[0].life === 840 && RT.TWIST_ROUNDS[0].every === 600 && RT.TWIST_ROUNDS[0].pairGap === 280, "12/26 round 1 is 840 ms life, singles every 600 ms, pair gap 280 ms");
  t(RT.TWIST_ROUNDS[1].life === 720 && RT.TWIST_ROUNDS[1].every === 520 && RT.TWIST_ROUNDS[1].pairGap === 270 && RT.TWIST_ROUNDS[1].tripleGap === 280, "12/26 round 2 is 720 ms life, singles every 520 ms, pair 270 / triple 280");
  t(RT.TWIST_ROUNDS[2].life === 600 && RT.TWIST_ROUNDS[2].every === 440 && RT.TWIST_ROUNDS[2].pairGap === 250 && RT.TWIST_ROUNDS[2].tripleGap === 260, "12/26 round 3 is 600 ms life, singles every 440 ms, pair 250 / triple 260");
  t(RT.TWIST_ROUNDS[0].life + RT.TWIST_ROUNDS[0].pairLifeBonus === 1020 && RT.TWIST_ROUNDS[1].life + RT.TWIST_ROUNDS[1].pairLifeBonus === 900 && RT.TWIST_ROUNDS[2].life + RT.TWIST_ROUNDS[2].pairLifeBonus === 760, "12/26 double-blue lives are 1020 / 900 / 760");
  t(RT.TWIST_ROUNDS[1].life + RT.TWIST_ROUNDS[1].tripleLifeBonus === 1000 && RT.TWIST_ROUNDS[2].life + RT.TWIST_ROUNDS[2].tripleLifeBonus === 900, "12/26 triple-blue lives are 1000 in round 2 and 900 in round 3");
  function bursts(layout, kind) {
    const groups = [];
    layout.circles.forEach(c => {
      if (c.pair !== kind) return;
      const last = groups[groups.length - 1];
      if (last && last[0].pair === kind && c.at - last[last.length - 1].at === (kind === "bbb" || kind === "bbr" ? layout.spec.tripleGap : layout.spec.pairGap) && last.length < (kind === "bbb" || kind === "bbr" ? 3 : 2)) last.push(c);
      else groups.push([c]);
    });
    return groups.filter(g => g.length === (kind === "bbb" || kind === "bbr" ? 3 : 2));
  }
  const bb = layouts.map(l => bursts(l, "bb").length);
  const br = layouts.map(l => bursts(l, "br").length);
  const rr = layouts.map(l => bursts(l, "rr").length);
  const bbb = layouts.map(l => bursts(l, "bbb").length);
  const bbr = layouts.map(l => bursts(l, "bbr").length);
  t(bb.join(",") === "2,2,2" && br.join(",") === "1,1,1", "12/26 has 2 double-blue pairs and 1 blue-red trap in every round");
  t(rr.join(",") === "0,1,2" && bbb.join(",") === "0,0,1" && bbr.join(",") === "0,1,1", "12/26 adds 1 red pair and 1 mixed triple in round 2, then 2 red pairs and both triples in round 3");
  let pairOk = true, tripleOk = true, sepOk = true, lifeOk = true;
  layouts.forEach((layout, ri) => {
    const spec = RT.TWIST_ROUNDS[ri];
    ["bb", "br", "rr"].forEach(kind => {
      bursts(layout, kind).forEach(g => {
        const gap = g[1].at - g[0].at;
        const overlap = g[0].at < g[1].at + g[1].life && g[1].at < g[0].at + g[0].life;
        if (!(gap === spec.pairGap && overlap)) pairOk = false;
        if (kind === "bb" && !(g[0].life === spec.life + spec.pairLifeBonus && g[1].life === spec.life + spec.pairLifeBonus)) lifeOk = false;
      });
    });
    ["bbb", "bbr"].forEach(kind => {
      bursts(layout, kind).forEach(g => {
        const gap1 = g[1].at - g[0].at, gap2 = g[2].at - g[1].at;
        const live3 = g[2].at < g[0].at + g[0].life;
        if (!(gap1 === spec.tripleGap && gap2 === spec.tripleGap && live3)) tripleOk = false;
        if (ri === 1 && gap1 !== 280) tripleOk = false;
        if (ri === 2 && gap1 !== 260) tripleOk = false;
        g.filter(c => c.kind === "good").forEach(c => { if (c.life !== spec.life + spec.tripleLifeBonus) lifeOk = false; });
      });
    });
    for (let i = 0; i < layout.circles.length; i++) {
      for (let j = i + 1; j < layout.circles.length; j++) {
        const a = layout.circles[i], b = layout.circles[j];
        const overlap = a.at < b.at + b.life && b.at < a.at + a.life;
        if (!overlap) continue;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < RT.hitSize(a.size) + 44) sepOk = false;
      }
    }
  });
  t(pairOk && RT.TWIST_ROUNDS[0].pairGap === 280 && RT.TWIST_ROUNDS[1].pairGap === 270 && RT.TWIST_ROUNDS[2].pairGap === 250, "12/26 staggered pairs use 280 / 270 / 250 ms gaps and stay overlapped");
  t(tripleOk, "12/26 triples stagger 280 ms in round 2 and 260 ms in round 3, with 3 live at once");
  t(lifeOk, "12/26 double-blue and triple-blue bursts keep a lifetime cushion");
  t(sepOk && layouts.every(inside), "12/26 simultaneous targets stay generously separated and inside the arena");
  t(RT.scoreTotal(layouts.map((l, i) => RT.scoreRound(blues[i], blues[i], 0, RT.TWIST_ROUNDS[i].pts))) === 1000, "12/26 hitting every blue with no red taps scores 1,000");
  t(RT.playFor(day).cap === 1000 && RT.playFor(day).rounds.map(r => r.decoys).join(",") === "3,5,7", "12/26 play plan stays capped at 1,000");
}

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
