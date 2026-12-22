/* Crowd Guess (2026-12-23): Think Fast part 2, 180+270+300=750 after the 250-point part 1.
   Deterministic dots from the day key + round. node tools/crowd-guess.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const CG = require("../crowd-guess.js");
const I = require("../i18n.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

const D = "2026-12-23";
ok("only Dec 23 is scheduled", CG.on(D) && !CG.on("2026-12-22") && !CG.on("2026-12-21") && !CG.on("2026-12-24") && !CG.on(null));
t("three rounds add up to 750", CG.PTS.join("+") + "=" + CG.PTS.reduce((a, b) => a + b, 0), "180+270+300=750");
const rounds = CG.roundsFor(D);
t("Dec 23 counts, flashes, sliders and bands", rounds.map(r => [r.count, r.ms, r.min, r.max, r.tight, r.zero, r.pts, r.layout, r.sizes].join("/")).join("|"),
  "24/1800/10/50/2/12/180/uniform/uniform|47/1500/20/90/3/18/270/uniform/two|74/1200/30/130/4/26/300/clusters/varied");

rounds.forEach((r, i) => {
  const a = CG.makeDots(r, CG.seedFor(D, i));
  const b = CG.makeDots(r, CG.seedFor(D, i));
  t("round " + (i + 1) + " places every dot", a.length, r.count);
  ok("round " + (i + 1) + " layout is deterministic", JSON.stringify(a) === JSON.stringify(b));
  ok("round " + (i + 1) + " stays inside the field", a.every(d => d.x >= d.r && d.x <= CG.FIELD_W - d.r && d.y >= d.r && d.y <= CG.FIELD_H - d.r));
});
ok("a different day gets a different round-1 field", JSON.stringify(CG.makeDots(rounds[0], CG.seedFor(D, 0))) !== JSON.stringify(CG.makeDots(rounds[0], CG.seedFor("2026-12-24", 0))));
ok("round seeds differ", CG.seedFor(D, 0) !== CG.seedFor(D, 1) && CG.seedFor(D, 1) !== CG.seedFor(D, 2));

t("easy full points within ±2", [0, 1, 2].map(off => CG.scoreGuess(rounds[0], 24 + off)), [180, 180, 180]);
t("easy tapers then hits 0 at ±12", [CG.scoreGuess(rounds[0], 27), CG.scoreGuess(rounds[0], 35), CG.scoreGuess(rounds[0], 36)], [162, 18, 0]);
t("medium full points within ±3", [CG.scoreGuess(rounds[1], 47), CG.scoreGuess(rounds[1], 50), CG.scoreGuess(rounds[1], 44)], [270, 270, 270]);
t("medium 0 at ±18", CG.scoreGuess(rounds[1], 47 + 18), 0);
t("hard full points within ±4", [CG.scoreGuess(rounds[2], 74), CG.scoreGuess(rounds[2], 78)], [300, 300]);
t("hard 0 at ±26", CG.scoreGuess(rounds[2], 74 + 26), 0);
ok("hard partial between the bands", CG.scoreGuess(rounds[2], 74 + 10) > 0 && CG.scoreGuess(rounds[2], 74 + 10) < 300);

const src = fs.readFileSync(path.join(root, "crowd-guess.js"), "utf8");
ok("no Math.random in layouts", !/Math\.random/.test(src));
ok("Ready, Flash, Guess and Lock In are in the player flow", /Flash Dots/.test(src) && /Look!/.test(src) && /Lock In/.test(src) && /How many dots did you see\?/.test(src));
ok("Crowd Guess never shows Eagle Eye", !/Eagle Eye/.test(src));

const strings = [...src.matchAll(/(?:^|[^A-Za-z])tr\("([^"]+)"/g)].map(m => m[1]);
const missing = strings.filter(s => !Object.prototype.hasOwnProperty.call(I.ES, s) && s !== "Think Fast" && s !== "Easy" && s !== "Medium" && s !== "Hard" && s !== "Round {0}" && s !== "Round {0} of {1} · {2} · {3} pts" && s !== "Score {0} / {1}" && s !== "Next round →" && s !== "See score");
t("every Crowd Guess tr() string has Spanish" + (missing.length ? ": " + JSON.stringify(missing) : ""), missing, []);

const sandbox = {
  console, document: {
    documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
    body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
    querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return { style: {} }; }, addEventListener() {},
    createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
  },
  location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
  localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: "node" },
  MutationObserver: class { observe() {} disconnect() {} },
  addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
  setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 844, innerWidth: 390,
  matchMedia: () => ({ matches: false, addEventListener() {} })
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
vm.createContext(sandbox);
for (const f of ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "answers.js", "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });

const plan = sandbox.ThinkRiddle.plan(D, "en");
t("Dec 23 part 1 stays the fallback riddle at 250, part 2 is 750", [sandbox.ThinkRiddle.on(D), plan.part, plan.riddlePts, plan.gamePts, plan.riddle.q], [true, "riddle", 250, 750, "What gets bigger the more you take away from it?"]);
t("Dec 23 part 2 is Crowd Guess, not Path Recall or the other fallback games", [sandbox.CrowdGuess.on(D), sandbox.EagleEye.on(D), sandbox.MemoryMatch.on(D), sandbox.ReactionTap.on(D), sandbox.FallbackDay.game(D)], [true, false, false, false, null]);
t("Dec 21 and Dec 22 stay unchanged", [sandbox.CityStreet.on("2026-12-21"), sandbox.CrowdGuess.on("2026-12-21"), sandbox.FallbackDay.game("2026-12-22"), sandbox.CrowdGuess.on("2026-12-22"), sandbox.EagleEye.on("2026-12-22")], [true, false, "dots", false, true]);
t("Dec 23 category cap stays 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("Dec 23 header name is Think Fast", sandbox.DGScore.slot5Name(D), "Think Fast");
t("combine 250 + 750 = 1,000", sandbox.ThinkRiddle.combine(D, 250, 750), 1000);

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
ok("pages load crowd-guess.js before app.js", index.includes("crowd-guess.js?v=dec23a") && admin.includes("crowd-guess.js?v=dec23a") && index.indexOf("crowd-guess.js") < index.indexOf("app.js?v=") && admin.indexOf("crowd-guess.js") < admin.indexOf("app.js?v="));
ok("Think Fast routes Dec 23 to Crowd Guess", /function crowdGuessDay/.test(app) && /if \(crowdGuessDay\(key\)\) return thinkFastCrowdGuess\(\);/.test(app));
ok("riddle day includes Crowd Guess", /crowdGuessDay\(key\)/.test(app));
ok("player-facing Crowd Guess files never say Eagle Eye", !/Eagle Eye/.test(src) && !/Eagle Eye/.test(app.slice(app.indexOf("function thinkFastCrowdGuess"), app.indexOf("function thinkFast()"))));

if (fail) process.exitCode = 1;
console.log("crowd-guess.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
