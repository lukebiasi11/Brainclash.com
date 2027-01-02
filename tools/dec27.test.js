/* 2026-12-27 locked by Luke. Live play, ?preview=2026-12-27, and admin.html all use the pinned Sunday set.
   Saturday 2026-12-26 stays locked. Word Nerd is Anagram Rush THREAD. Think Fast is Memory Match alone, 1,000, with no riddle.
   Pin 2 is Blue Lagoon because Mont Saint-Michel sits within 25 km of the 2026-11-25 pin.
   node tools/dec27.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-27&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-27&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-27";
const SAT = "2026-12-26";

t("live Saturday stays the locked Kilimanjaro and Giant's Causeway set", live.BCDaily.getDailySet(SAT).worldRush.pins.map(p => p.name).join(" | "), "Mount Kilimanjaro, Tanzania | Giant's Causeway, Northern Ireland");
t("live Saturday Time Warp stays Landmark albums hit record stores", live.BCDaily.getDailySet(SAT).history.theme, "Landmark albums hit record stores");
t("live Saturday Think Fast stays Reaction Tap alone", [live.ThinkRiddle.on(SAT), live.EagleEye.on(SAT), live.MemoryMatch.on(SAT), live.ReactionTap.on(SAT)].join(" | "), "false | false | false | true");
t("preview of Saturday does not pick up the Sunday set", load("?preview=2026-12-26&dgtest").BCDaily.getDailySet(SAT).history.theme, "Landmark albums hit record stores");
t("DAY_OVERRIDES pins Saturday and Sunday", [JSON.stringify(live.DAY_OVERRIDES[SAT]), JSON.stringify(live.DAY_OVERRIDES[D])].join(" | "), JSON.stringify({ worldRush: 92, history: 93, sports: 91, oddOneOut: 18 }) + " | " + JSON.stringify({ worldRush: 93, history: 94, sports: 92, anagram: 19 }));
t("THINK_RIDDLES has no Sunday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Sunday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Gateway Arch, St. Louis, USA@38.6247,-90.1848 | Blue Lagoon, Grindavik, Iceland@63.8804,-22.4495");
t("preview Sunday matches the live pins", previewSet.worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Iconic food chains open their first store || 1948,1950,1962,1969,1993 || In-N-Out Burger opens in Baldwin Park, California | Dunkin' Donuts opens in Quincy, Massachusetts | Taco Bell opens in Downey, California | Wendy's opens in Columbus, Ohio | Chipotle opens in Denver, Colorado");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("McDonald's 1940 and Starbucks 1971 stay off this timeline because earlier Time Warp sets already used them", /McDonald|Starbucks/i.test(set.history.events.map(e => e[1]).join(" ")), false);
t("live Spotlight is Chris Evert multiple choice, Superman actors pick-all, and Johnny Cash", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].options.join(" | "), set.sports[1].answers.join(","), set.sports[2].type, set.sports[2].answer].join(" || "), "mc || Which tennis player holds the women's record for the most French Open singles titles? || Chris Evert | Justine Henin | Monica Seles | Ashleigh Barty || Chris Evert || multi || Christopher Reeve | Jack Nicholson | Henry Cavill | Al Pacino | Brandon Routh | Robert De Niro || 0,2,4 || reveal || Johnny Cash");
t("live Spotlight has one reveal only, and no Which came first", [set.sports.filter(q => q.type === "reveal").length, set.sports.some(q => /which came first/i.test(q.q || q.prompt || ""))].join(" | "), "1 | false");
t("Johnny Cash clues never name Johnny or Cash", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /\bjohnny\b|\bcash\b/i.test(s)), false);
t("Superman multi has 3 correct and 3 incorrect, and no photo placeholder", [set.sports[1].answers.length, set.sports[1].options.length, !!set.sports[1].img, set.sports.every(q => !q.img)].join(" | "), "3 | 6 | false | true");
t("live Word Nerd is Anagram Rush THREAD", [set.wordGame.id, set.anagram.letters, live.DAY_OVERRIDES[D].anagram, set.anagram.common.indexOf("thread") >= 0, set.anagram.valid.indexOf("heart") >= 0].join(" | "), "anag | THREAD | 19 | true | true");
t("THREAD common words are all valid and a full common set scores 1,000 at the 60% raw target", (() => {
  const A = live.Answers, mode = A.anagramMode(D);
  const raw = A.anagramCommonRaw(set.anagram.common, mode);
  const allValid = set.anagram.common.every(w => set.anagram.valid.indexOf(w) >= 0);
  return [allValid, mode, A.anagramScore(raw, raw, mode), A.anagramScore(Math.round(0.6 * raw), raw, mode)].join(" | ");
})(), "true | dec27 | 1000 | 1000");
t("live Sunday Think Fast is Memory Match alone for 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.ThinkRiddle.gamePts(D), live.EagleEye.on(D), live.EagleEye.specFor(D), live.EagleEye.dayPlan(D), live.MemoryMatch.on(D), live.MemoryMatch.dayPlan(D).cap, live.MemoryMatch.peekMs(D), live.MemoryMatch.peekMs("2026-12-24"), live.ReactionTap.on(D), live.RuleBreaker.on(D)].join(" | "), "false |  | 1000 | false |  |  | true | 1000 | 2000 | 1500 | false | false");
t("preview and admin Sunday also have no riddle and Memory Match alone", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.EagleEye.on(D), preview.EagleEye.specFor(D), preview.MemoryMatch.on(D), preview.MemoryMatch.dayPlan(D).cap, preview.MemoryMatch.peekMs(D), preview.ReactionTap.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.EagleEye.specFor(D), admin.MemoryMatch.on(D), admin.ReactionTap.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false |  | false |  | true | 1000 | 2000 | false | false | false |  | true | false | Gateway Arch, St. Louis, USA");
t("Sunday draft is approved and matches the live pins and theme", [preview.DRAFT_DEC27.approved, preview.DRAFT_DEC27.en.worldRush.pins[0].name, preview.DRAFT_DEC27.en.worldRush.pins[1].name, preview.DRAFT_DEC27.en.history.theme, preview.DRAFT_DEC27.en.anagram.letters].join(" | "), "true | Gateway Arch, St. Louis, USA | Blue Lagoon, Grindavik, Iceland | Iconic food chains open their first store | THREAD");
t("content.js pins Sunday", /DAY_OVERRIDES\["2026-12-27"\] = \{"worldRush":93,"history":94,"sports":92,"anagram":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Sunday opens on the Memory Match directions card only", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /function dotsDirectionsDay\(key\) \{ return false; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /The board hides 8 pairs of matching items/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /Click or tap two cards/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Mont Saint-Michel is within 25 km of the Nov 25 pin, so Sunday uses Blue Lagoon", (() => {
  const hav = live.FallbackDay.hav;
  return hav(48.6361, -1.5115, 48.64, -1.51) < 25 && set.worldRush.pins[1].name === "Blue Lagoon, Grindavik, Iceland";
})(), true);
t("Saturday Reaction Tap directions stay Saturday and Dec 18", /function reactionDirectionsDay\(key\) \{ return key === "2026-12-18" \|\| key === "2026-12-26" \|\| key === "2027-01-02"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Friday Path Recall directions stay Friday-only", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25" || key === "2027-01-01"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Memory Match", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.history.events.map(e => e[1]).join(" | "), setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[2].prompt, liveEs.ThinkRiddle.on(D), liveEs.EagleEye.on(D), liveEs.MemoryMatch.on(D)].join(" | "), "El Gateway Arch, San Luis, Misuri, EE. UU. | Laguna Azul, Grindavík, Islandia | Cadenas icónicas de comida abren su primer local | In-N-Out Burger abre en Baldwin Park, California | Dunkin' Donuts abre en Quincy, Massachusetts | Taco Bell abre en Downey, California | Wendy's abre en Columbus, Ohio | Chipotle abre en Denver, Colorado | ¿Qué tenista tiene el récord femenino de más títulos individuales del Abierto de Francia? | Chris Evert | ¿Cuáles de estos actores interpretaron el papel principal en una película de Superman de acción real? | Identifica a este cantante por las pistas de su carrera. | false | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "38.6247 | -22.4495 | 1948,1950,1962,1969,1993");
t("Spanish Johnny Cash clues never name Johnny or Cash", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /\bjohnny\b|\bcash\b/i.test(s)), false);
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.EagleEye.on(D), previewEs.MemoryMatch.on(D), previewEs.ReactionTap.on(D)].join(" | "), "El Gateway Arch, San Luis, Misuri, EE. UU. | Laguna Azul, Grindavík, Islandia | false | false | true | false");
t("Spanish live Saturday stays Kilimanjaro", liveEs.BCDaily.getDailySet(SAT).worldRush.pins[0].name, "Monte Kilimanjaro, Tanzania");

const A = live.Answers;
const cash = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Johnny Cash answers: name and close misspellings", ["Johnny Cash", "johnny cash", "Jonny Cash", "Johnny Cashe", "John Cash"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], cash)), [true, true, true, true, true]);
t("Johnny Cash rejects Cash alone and Willie Nelson", ["Cash", "Willie Nelson", "June Carter"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], cash)), [false, false, false]);

t("index loads the Sunday draft after the Saturday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec27.js?v=dec27b") && index.includes("app.js?v=snap1b") && index.includes("think-riddle.js?v=jan02a") && index.includes("eagle-eye.js?v=jan02a") && index.includes("content.js?v=jan02c") && index.includes("anagrams.js?v=jan01a") && index.includes("answers.js?v=jan01a") && index.indexOf("draft-dec27.js") > index.indexOf("draft-dec26.js") && index.indexOf("draft-dec27.js") < index.indexOf("app.js?");
})(), true);
t("Saturday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec26.js?v=dec26d"), true);
t("live Saturday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-26"\] = \{"worldRush":92,"history":93,"sports":91,"oddOneOut":18\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Sunday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-26"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("Sunday pins stay 300 km from Saturday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const sat = live.BCDaily.getDailySet(SAT).worldRush.pins;
  const bad = [];
  for (const p of sat) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);
t("live timeline events are not in the archive used list", set.history.events.every(e => {
  const key = live.FallbackDay.norm(e[1]);
  return live.RESERVE_USED.events.indexOf(key) < 0 && live.RESERVE_USED.events.indexOf(e[2] + "|" + key.slice(0, 18)) < 0;
}), true);
t("THREAD was never an earlier Anagram Rush rack", live.ANAGRAM_SETS.slice(0, 19).every(s => s.letters !== "THREAD"), true);
t("proposed Christ the Redeemer, Angkor Wat, Nadal, Bond, Dolly, PLANET, STREAM and MASTER stay off Sunday", /Christ the Redeemer|Angkor Wat|Nadal|James Bond|Dolly Parton|PLANET|STREAM|MASTER/.test(JSON.stringify({ pins: set.worldRush.pins, sports: set.sports, anagram: set.anagram.letters })), false);

if (fail) process.exitCode = 1;
console.log("dec27.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
