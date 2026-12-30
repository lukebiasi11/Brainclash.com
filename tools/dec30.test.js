/* 2026-12-30 draft for Luke. Live play, ?preview=2026-12-30, and admin.html share the approved
   World Rush, Time Warp, Spotlight Q3, and Rule Breaker set. Spotlight Q1, Q2 and Word Nerd stay pending.
   Tuesday 2026-12-29 stays locked. Think Fast is Rule Breaker alone, 1,000, with no riddle.
   node tools/dec30.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const document = {
  documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
  body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
  querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return { style: {} }; }, addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
};
function load(search, lang, pathname) {
  const sandbox = {
    console, document, location: { search: search, pathname: pathname || "/index.html", protocol: "file:", href: "file:///index.html" + search },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: "node" },
    MutationObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
    matchMedia: () => ({ matches: false, addEventListener() {} })
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
  if (lang === "es") sandbox.BC_I18N = { LANG: "es", t: s => s, toggleVisible: () => false };
  vm.createContext(sandbox);
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "draft-dec30.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-30&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-30&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-30";
const TUE = "2026-12-29";

t("live Tuesday stays the locked Liberty Bell and Bran Castle set", live.BCDaily.getDailySet(TUE).worldRush.pins.map(p => p.name).join(" | "), "the Liberty Bell, Philadelphia, Pennsylvania, USA | Bran Castle, Transylvania, Romania");
t("live Tuesday Think Fast stays City Street alone", [live.ThinkRiddle.on(TUE), live.EagleEye.on(TUE), live.CityStreet.on(TUE), live.RuleBreaker.on(TUE)].join(" | "), "false | false | true | false");
t("preview of Tuesday does not pick up the Wednesday set", load("?preview=2026-12-29&dgtest").BCDaily.getDailySet(TUE).history.theme, "Landmark moments in politics");
t("DAY_OVERRIDES pins Wednesday World Rush and Time Warp only", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 96, history: 97 }));
t("THINK_RIDDLES has no Wednesday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Wednesday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Lake Como, Lombardy, Italy@46,9.26667 | Tikal, the ancient Maya city in Guatemala@17.22194,-89.62361");
t("preview Wednesday matches the live pins", previewSet.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "));
t("admin Wednesday matches the live pins", admin.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years, theme, and pinned display order", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.show.join(","), set.history.show.map(i => set.history.events[i][1]).join(" | ")].join(" || "), "Famous books || 1883,1911,1941,1960,2003 || 1,4,2,0,3 || Frances Hodgson Burnett's The Secret Garden is first published as a book | Dan Brown's The Da Vinci Code is published | The first Curious George book, by H. A. Rey and Margret Rey, is published | Robert Louis Stevenson's Treasure Island is first published as a book | Dr. Seuss's Green Eggs and Ham is published");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Spotlight Q3 is Ray Charles with clues 1 and 2 swapped from the draft", [set.sports[2].type, set.sports[2].answer, set.sports[2].clues.join(" | ")].join(" || "), "reveal || Ray Charles || He helped pioneer soul music by combining gospel, blues, and jazz. | He lost his sight as a child and became known for wearing dark sunglasses. | His hits include \"Hit the Road Jack\" and \"Georgia on My Mind.\"");
t("rejected Spotlight Q1 and Q2 are not in the Wednesday set", [/Yogi Berra|Breakfast at Tiffany|Audrey Hepburn/i.test(JSON.stringify(set.sports))], [false]);
t("rejected Clusters tiles are not pinned", !/RELISH|HOODIE|FUTON|ALMOND|KETCHUP|PISTACHIO|MAYONNAISE|CASHEW|CARDIGAN/.test(JSON.stringify(set.connections || {})), true);
t("live Wednesday Think Fast is Rule Breaker alone for 1,000, with no riddle or Path Recall", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.MemoryMatch.on(D), live.SliceIt.on(D), live.CityStreet.on(D), live.ReactionTap.on(D), live.RuleBreaker.on(D), live.RuleBreaker.plan(D, "en").slot1, live.RuleBreaker.plan(D, "en").rounds.map(r => r.pts).join("+")].join(" | "), "false |  | false | false | false | false | false | true | 1000 | 100+150+200+250+300");
t("preview and admin Wednesday also have no riddle and Rule Breaker alone", [preview.ThinkRiddle.on(D), preview.EagleEye.on(D), preview.RuleBreaker.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.RuleBreaker.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false | false | true | false | false | true | Lake Como, Lombardy, Italy");
t("Wednesday draft stays unapproved and marks the pending pieces", [preview.DRAFT_DEC30.approved, preview.DRAFT_DEC30.pending.join(",")].join(" | "), "false | spotlight-q1,spotlight-q2,word-nerd");
t("Wednesday opens on the Rule Breaker directions card only", /ruleBreakerAloneDay\(session\.key\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /if \(ruleBreakerDay\(key\)\) return thinkFastRuleBreaker\(\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, and Ray Charles clues", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[2].answer, setEs.sports[2].clues[0], liveEs.ThinkRiddle.on(D), liveEs.RuleBreaker.on(D)].join(" | "), "el lago de Como, Lombardía, Italia | Tikal, la antigua ciudad maya en Guatemala | Libros famosos | Ray Charles | Ayudó a crear la música soul al combinar gospel, blues y jazz. | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "46 | -89.62361 | 1883,1911,1941,1960,2003");
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.RuleBreaker.on(D)].join(" | "), "el lago de Como, Lombardía, Italia | Tikal, la antigua ciudad maya en Guatemala | false | true");

t("index loads the Wednesday draft after the Tuesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec30.js?v=dec30a") && index.includes("app.js?v=dec30a") && index.includes("think-riddle.js?v=dec30a") && index.includes("eagle-eye.js?v=dec30a") && index.includes("content.js?v=dec30a") && index.includes("rule-breaker.js?v=dec30a") && index.includes("style.css?v=dec30a") && index.indexOf("draft-dec30.js") > index.indexOf("draft-dec29.js") && index.indexOf("draft-dec30.js") < index.indexOf("app.js?");
})(), true);
t("Tuesday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec29.js?v=dec29b"), true);
t("live Tuesday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-29"\] = \{"worldRush":95,"history":96,"sports":94,"wordBridge":18\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Wednesday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-29"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("Wednesday pins stay 300 km from Tuesday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const tue = live.BCDaily.getDailySet(TUE).worldRush.pins;
  const bad = [];
  for (const p of tue) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);

if (fail) process.exitCode = 1;
console.log("dec30.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
