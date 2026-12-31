/* Memory Match is the fifth category on 2026-12-01, 2026-12-05 and 2026-12-09.
   4x4 board (8 pairs), seeded by date, 1.5 s peek, 60 s clock.
   Score = 100 x pairs + (all 8 ? 200 x min(1, left / 45 s) : 0) - 15 x max(0, misses - 4),
   clamped 0-1,000. The category cap is 1,000. The day total stays 5,000. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const MM = require("../memory-match.js");
const CS = require("../city-street.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

// Schedule
t(MM.DAYS.join(",") === "2026-12-01,2026-12-05,2026-12-09,2026-12-12,2026-12-17,2026-12-24,2026-12-27,2026-12-31" && MM.on("2026-12-17") && MM.on("2026-12-24") && MM.on("2026-12-27") && MM.on("2026-12-31") && !MM.on("2026-12-16") && !MM.on("2026-12-23") && MM.on("2026-12-01") && MM.on("2026-12-05") && MM.on("2026-12-09") && MM.on("2026-12-12") && !MM.on("2026-11-30") && !MM.on("2026-12-02") && !MM.on("2026-12-04") && !MM.on("2026-12-06") && !MM.on("2026-12-08") && !MM.on("2026-12-10"), "only 2026-12-01, 2026-12-05, 2026-12-09, 2026-12-12, 2026-12-17, 2026-12-24, 2026-12-27 and 2026-12-31 run Memory Match");
t(MM.onEpoch(Date.UTC(2026, 11, 1) / 864e5) && !MM.onEpoch(Date.UTC(2026, 10, 30) / 864e5), "onEpoch matches the date");
t(CS.on("2026-11-30") && !CS.on("2026-12-01"), "11/30 stays City Street");
t(MM.dayPlan("2026-12-01").cap === 1000 && MM.dayPlan("2026-12-01").dayTotal === null && MM.dayPlan("2026-12-05").cap === 1000 && MM.dayPlan("2026-12-09").cap === 1000 && MM.dayPlan("2026-12-02") === null && MM.dayPlan("2026-12-06") === null, "cap 1,000, no day-total override");

// Deal
const a = MM.playFor("2026-12-01").cards, b = MM.playFor("2026-12-01").cards;
t(a.length === 16 && JSON.stringify(a) === JSON.stringify(b), "the 12/1 board is the same every time");
const counts = {}; a.forEach(id => counts[id] = (counts[id] || 0) + 1);
t(Object.keys(counts).length === 8 && Object.values(counts).every(n => n === 2), "8 distinct icons, each exactly twice");
t(Object.keys(counts).every(id => MM.iconOf(id)), "every card has an icon");
t(!MM.hasNeighbourPair(a), "no pair sits side by side or stacked");
t(JSON.stringify(MM.deal("memorymatch|2026-12-02")) !== JSON.stringify(a), "another seed gives another board");
let neighbourFree = true; for (let i = 0; i < 200; i++) if (MM.hasNeighbourPair(MM.deal("s" + i))) neighbourFree = false;
t(neighbourFree, "200 other seeds also never deal a neighbour pair");
t(new Set(MM.ICONS.map(x => x.e)).size === MM.ICONS.length && MM.ICONS.length >= 8, "icon pool has distinct emoji");

// Scoring
t(MM.scoreOf(8, 0, 45000, true) === 1000 && MM.scoreOf(8, 4, 59000, true) === 1000, "a perfect fast game is 1,000");
t(MM.scoreOf(8, 0, 22500, true) === 900, "half of the 45 s window left is a 100 bonus");
t(MM.scoreOf(8, 0, 0, true) === 800, "cleared at the buzzer: no bonus");
t(MM.scoreOf(7, 0, 50000, false) === 700 && MM.scoreOf(7, 0, 50000, true) === 700, "no time bonus without all 8");
t(MM.scoreOf(5, 4, 0, false) === 500 && MM.scoreOf(5, 5, 0, false) === 485 && MM.scoreOf(5, 10, 0, false) === 410, "first 4 misses free, then 15 each");
t(MM.scoreOf(0, 500, 0, false) === 0 && MM.scoreOf(1, 99, 0, false) === 0, "never below 0");
t(MM.scoreOf(99, -5, 999999, true) === 1000, "never above 1,000");
let maxSeen = 0, minSeen = 1e9;
for (let p = 0; p <= 8; p++) for (let m = 0; m <= 60; m++) for (let l = 0; l <= 60000; l += 5000) { const s = MM.scoreOf(p, m, l, p === 8); maxSeen = Math.max(maxSeen, s); minSeen = Math.min(minSeen, s); }
t(maxSeen === 1000 && minSeen === 0, "sweep stays inside 0-1,000");
t(/SCORING/.test(fs.readFileSync(path.join(root, "memory-match.js"), "utf8")), "the formula is documented in the module");

// Turn logic
const s = MM.newState(a);
const first = a.indexOf(a[0], 1);
const other = a.findIndex(x => x !== a[0]);
t(MM.flip(s, 0).kind === "first", "first flip");
t(MM.flip(s, 0).kind === "ignored", "tapping the same face-up card again is ignored");
const miss = MM.flip(s, other);
t(miss.kind === "miss" && s.misses === 1 && s.moves === 1 && s.busy, "a non-match is a miss and locks the board");
t(MM.flip(s, first).kind === "ignored", "a third card is ignored while two are up");
MM.settle(s);
t(s.up.length === 0 && !s.busy, "settle flips the miss back");
MM.flip(s, 0); const hit = MM.flip(s, first);
t(hit.kind === "match" && s.matched.length === 2, "a match stays up");
MM.settle(s);
t(MM.flip(s, 0).kind === "ignored" && MM.flip(s, first).kind === "ignored", "matched cards ignore taps");
const p2 = MM.newState(a); p2.peeking = true;
t(MM.flip(p2, 0).kind === "ignored", "taps during the peek are ignored");
const p3 = MM.newState(a); p3.ended = true;
t(MM.flip(p3, 0).kind === "ignored", "taps after the end are ignored");
const full = MM.newState(a); let last = null;
const seen = {}; a.forEach((id, i) => (seen[id] = seen[id] || []).push(i));
Object.values(seen).forEach(([x, y]) => { MM.flip(full, x); last = MM.flip(full, y); MM.settle(full); });
t(last.done === true && full.matched.length === 16 && full.misses === 0 && full.moves === 8, "8 clean turns clear the board");

// The module always attaches to the window, even when module is defined (the #143 eagle-eye UMD bug).
const src = fs.readFileSync(path.join(root, "memory-match.js"), "utf8");
const box = { module: { exports: {} } }; box.window = box; vm.createContext(box);
vm.runInContext(src, box, { filename: "memory-match.js" });
t(box.MemoryMatch && typeof box.MemoryMatch.run === "function" && box.module.exports.run === box.MemoryMatch.run, "attaches to window and module.exports together");
const bare = {}; vm.createContext(bare); vm.runInContext(src, bare);
t(bare.MemoryMatch && bare.MemoryMatch.on("2026-12-01"), "attaches to globalThis with no window");

// Wiring in app.js, html, i18n, leaderboard, feedback
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const i18n = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
t(index.includes('memory-match.js?v=dec31b') && admin.includes('memory-match.js?v=dec31b') && index.indexOf("memory-match.js") < index.indexOf("app.js?v="), "index and admin load memory-match.js at mm1b before app.js");
t(/MemoryMatch: "memory-match\.js\?v=dec31b"/.test(app), "the slot-5 loader knows memory-match.js");
t(/if \(ready === "memory" && window\.MemoryMatch\) return thinkFastMemory\(\);/.test(app) && /if \(again === "memory" && window\.MemoryMatch\) return thinkFastMemory\(\);/.test(app), "slot 5 runs Memory Match when it is scheduled");
t(/"Memory Match": "Memoria"/.test(i18n), "ES label is Memoria");
for (const line of MM.HOW.concat([MM.INTRO])) t(i18n.includes(JSON.stringify(line) + ":"), "ES string for: " + line.slice(0, 40));
const es = /"Memory Match": "Memoria"/.test(i18n);
t(es && i18n.includes(JSON.stringify(MM.INTRO) + ": " + JSON.stringify(MM.INTRO_ES)), "ES intro matches the module copy");
t(i18n.includes('"Heads up:": "Atención:"') && i18n.includes(JSON.stringify(MM.PEEK_LINE) + ": " + JSON.stringify(MM.PEEK_LINE_ES)), "peek callout has EN and ES");
t(/1\.5 seconds/.test(MM.PEEK_LINE) && MM.PEEK_MS === 1500 && /1\.5 segundos/.test(MM.PEEK_LINE_ES), "callout states the real 1.5 s peek");
t(MM.peekMs("2026-12-24") === 1500 && MM.peekMs("2026-12-27") === 2000 && MM.peekMs("2026-12-28") === 2000 && /2\.0 seconds/.test(MM.peekLine("2026-12-27")) && /2\.0 segundos/.test(MM.peekLine("2026-12-27", true)), "Dec 24 keeps the 1.5 s peek; Dec 27 and later use 2.0 s");
t(/mm-peek-callout/.test(app) && /MemoryMatch\.PEEK_LINE/.test(app), "the intro card renders the peek callout");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const mmCss = css.slice(css.indexOf("/* Memory Match, slot-5"));
const anims = [...mmCss.matchAll(/animation:\s*([a-z-]+)/g)].map(m => m[1]).filter(n => n !== "none");
t(anims.join(",") === "mm-glow" && /\.mm-time\.low\{[^}]*animation:mm-glow/.test(mmCss), "the only Memory Match animation is the final-10s timer glow");
t(!/scale\(/.test(mmCss) && !/transition:[^;}]*(width|height)/.test(mmCss), "no scaling and no size transitions in Memory Match CSS");
t(/onRound: trackQuiet/.test(app) && /function trackQuiet/.test(app), "no header +N pop or score bump during Memory Match");
t(MM.URGENT_S === 10 && /secs <= URGENT_S/.test(fs.readFileSync(path.join(root, "memory-match.js"), "utf8")), "urgency starts at 10 s left");
const used = [...fs.readFileSync(path.join(root, "memory-match.js"), "utf8").matchAll(/tr\("([^"]+)"/g)].map(m => m[1]);
const missing = used.filter(k => !i18n.includes(JSON.stringify(k) + ":"));
t(!missing.length, "every Memory Match UI string has ES: " + missing.join(" | "));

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
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}
t(sandbox.DGScore.slot5Name("2026-12-01") === "Memory Match", "12/1 slot 5 is Memory Match");
t(sandbox.DGScore.slot5Name("2026-11-30") === "City Street" && sandbox.DGScore.slot5Name("2026-11-29") === "Reaction Tap" && sandbox.DGScore.slot5Name("2026-11-27") === "Brain Teaser" && sandbox.DGScore.slot5Name("2026-11-22") === "Think Fast", "stored days keep their slot-5 names");
t(sandbox.DGScore.slot5Name("2026-12-02") === "Brain Teaser", "12/2 slot 5 is Brain Teaser");
t(sandbox.DGScore.slot5Name("2026-12-20") === "Think Fast", "an unscheduled later day stays Think Fast");
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap("2026-12-01", i);
t(sandbox.DGTest.cap("2026-12-01", 4) === 1000 && day === 5000, "12/1 slot 5 is 1,000 and the day is 5,000");
t(typeof sandbox.MemoryMatch.run === "function", "MemoryMatch is on the window in the page sandbox");

const lbSrc = fs.readFileSync(path.join(root, "leaderboard.js"), "utf8");
const lbSandbox = { console, document: { body: {}, documentElement: { lang: "en" }, getElementById() { return null; }, querySelector() { return null; }, createElement() { return { style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, addEventListener() {} }; }, addEventListener() {} }, location: { search: "", protocol: "file:", href: "file:///" }, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, fetch() { return Promise.resolve({ json: async () => ({}) }); }, MemoryMatch: { on: key => key === "2026-12-01" }, CityStreet: { on: key => key === "2026-11-30" }, ReactionTap: { on: key => key === "2026-11-29" }, EagleEye: { on: key => key === "2026-11-26" || key === "2026-11-27" || key === "2026-11-28" } };
lbSandbox.window = lbSandbox;
lbSandbox.BCDaily = { todayKey: () => "2026-12-01" };
vm.createContext(lbSandbox);
vm.runInContext(lbSrc, lbSandbox, { filename: "leaderboard.js" });
t(lbSandbox.DailyBoard.fifthName("2026-12-01") === "Think Fast" && lbSandbox.DailyBoard.fifthName("2026-11-30") === "Think Fast" && lbSandbox.DailyBoard.fifthName("2026-12-09") === "Think Fast", "board tab is Think Fast on 12/1, 11/30 and 12/9");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
