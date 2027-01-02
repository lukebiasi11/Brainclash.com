/* 2027-01-02 draft for Luke. Live play, ?preview=2027-01-02, and admin.html all use the pinned Saturday set.
   Friday 2027-01-01 stays locked. Word Nerd is Unscramble. Think Fast is Reaction Tap alone, 1,000, with no riddle.
   node tools/jan02.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "draft-dec30.js", "draft-dec31.js", "draft-jan01.js", "draft-jan02.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2027-01-02&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2027-01-02&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2027-01-02";
const FRI = "2027-01-01";

t("live Friday stays the locked Walt Disney World and Meteora set", live.BCDaily.getDailySet(FRI).worldRush.pins.map(p => p.name).join(" | "), "Walt Disney World, Florida, USA | Meteora, Greece");
t("live Friday Think Fast stays Path Recall alone", [live.ThinkRiddle.on(FRI), live.EagleEye.on(FRI), live.MemoryMatch.on(FRI), live.ReactionTap.on(FRI)].join(" | "), "false | true | false | false");
t("preview of Friday does not pick up the Saturday set", load("?preview=2027-01-01&dgtest").BCDaily.getDailySet(FRI).history.theme, "Famous New Year's moments");
t("DAY_OVERRIDES pins Saturday World Rush, Time Warp, Spotlight, and Unscramble", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 99, history: 100, sports: 98, wordFlip: 18 }));
t("THINK_RIDDLES has no Saturday entry", live.THINK_RIDDLES[D] == null, true);
t("Word Nerd cycle: Dec 28 Unscramble, Jan 1 Anagram Rush, Jan 2 Unscramble", ["2026-12-28", FRI, D].map(d => live.BCDaily.getDailySet(d).wordGame.id).join(" | "), "flip | anag | flip");

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Saturday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "San Diego, USA@32.7157,-117.1647 | Krakow, Poland@50.0617,19.9372");
t("preview Saturday matches the live pins", previewSet.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "));
t("admin Saturday matches the live pins", admin.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years, theme, and pinned display order", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.show.join(","), set.history.show.map(i => set.history.events[i][1]).join(" | "), /around 1517/.test(set.history.explain), /Louvre/.test(set.history.explain), /Britannica/.test(set.history.explain)].join(" || "), "Famous paintings || 1512,1517,1889,1962,2002 || 4,1,3,0,2 || Banksy paints Girl with Balloon on a London wall | Leonardo da Vinci finishes the Mona Lisa | Andy Warhol finishes Campbell's Soup Cans | Michelangelo finishes painting the Sistine Chapel ceiling | Vincent van Gogh finishes The Starry Night || true || true || true");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("historyPlan keeps the pinned Saturday display order", (live.DGScore.historyPlan(set.history)[0].show || []).join(","), "4,1,3,0,2");
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Spotlight is soccer field players, Best Picture pick-all, and Bob Marley", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].a, set.sports[0].options[set.sports[0].a], set.sports[0].explain, set.sports[1].type, set.sports[1].q, set.sports[1].options.join(" | "), set.sports[1].answers.join(","), set.sports[2].type, set.sports[2].answer].join(" || "), "mc || Once a player gets a red card in a soccer match, how many field players are left on that team? || 9 | 10 | 11 | 12 || 0 || 9 || A sent-off player can't be replaced, so the team is left with 9 field players plus the goalkeeper (IFAB Laws of the Game). || multi || Which of these movies won the Academy Award for Best Picture? || Get Out | The Departed | Birdman | The Martian | Slumdog Millionaire | No Country for Old Men || 1,4,5 || reveal || Bob Marley");
t("Spotlight has no photo, placeholder, icon, or question mark", set.sports.every(q => !q.img && !q.visual), true);
t("Spotlight has one clue reveal and no Which came first", [set.sports.filter(q => q.type === "reveal").length, set.sports.some(q => /which came first/i.test(q.q || q.prompt || ""))].join(" | "), "1 | false");
t("Bob Marley clues never name Bob or Marley", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /\bbob\b|\bmarley\b/i.test(s)), false);
t("Saturday set has no backup pins or rejected sights", /Patagonia|Mount Fuji|Uluru|Yellowstone|Iguazu|Easter Island|Terracotta|Teotihuacan|Victoria Falls|Fenway|Pamukkale|San Diego Zoo|Famous bridges|Brooklyn Bridge|Guernica|American Gothic|Persistence of Memory|The Scream|LABYRINTH|CASTLE|TURTLE/i.test(JSON.stringify({ pins: set.worldRush.pins, history: set.history, sports: set.sports, wordFlip: set.wordFlip })), false);
t("preview and live Saturday content match, with no fallback ids", [JSON.stringify(previewSet.worldRush.pins) === JSON.stringify(set.worldRush.pins), previewSet.history.theme === set.history.theme, previewSet.sports[0].q === set.sports[0].q, previewSet.wordFlip[0][0] === set.wordFlip[0][0], !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid, !set.wordFlip.__rid].join(" | "), "true | true | true | true | true | true | true | true");
t("live Saturday Word Nerd is Unscramble VOLCANO DOLPHIN SPHINX BREAD TELESCOPE CATHEDRAL", [set.wordGame.id, set.wordFlip.map(w => w[0]).join(","), set.wordFlip[3][1], set.wordFlip[3][2], live.DAY_OVERRIDES[D].wordFlip].join(" | "), "flip | VOLCANO,DOLPHIN,SPHINX,BREAD,TELESCOPE,CATHEDRAL | definition | A baked food made from flour, water and yeast, often sliced for sandwiches. | 18");
t("Unscramble words are unused earlier racks and each hint does not name the answer", (() => {
  const words = set.wordFlip.map(w => w[0]);
  const earlier = live.CONTENT.wordFlip.slice(0, 18).flatMap(s => s.map(w => w[0]));
  const unique = words.every(w => earlier.indexOf(w) < 0);
  const hints = set.wordFlip.every(w => !new RegExp(w[0], "i").test(w[2]));
  return [unique, hints].join(" | ");
})(), "true | true");
t("live Saturday Think Fast is Reaction Tap alone for 1,000, with no riddle, Memory Match, Path Recall, or Track the Dot", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.MemoryMatch.on(D), live.ReactionTap.on(D), live.ReactionTap.DAY_TIMING[D], live.ReactionTap.dayPlan(D).cap, live.ReactionTap.scoreTotal([250, 375, 375]), live.ReactionTap.twistOn(D), live.RuleBreaker.on(D), live.SliceIt.on(D), live.CityStreet.on(D)].join(" | "), "false |  | false | false | true | standard | 1000 | 1000 | false | false | false | false");
t("preview and admin Saturday also have no riddle and Reaction Tap alone", [preview.ThinkRiddle.on(D), preview.ReactionTap.on(D), preview.EagleEye.on(D), preview.MemoryMatch.on(D), admin.ThinkRiddle.on(D), admin.ReactionTap.on(D), admin.EagleEye.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false | true | false | false | false | true | false | San Diego, USA");
t("Saturday draft is not approved and matches the pinned set", [preview.DRAFT_JAN02.approved, preview.DRAFT_JAN02.en.worldRush.pins[0].name, preview.DRAFT_JAN02.en.worldRush.pins[1].name, preview.DRAFT_JAN02.en.history.theme, preview.DRAFT_JAN02.en.sports[0].q, preview.DRAFT_JAN02.en.sports[0].a, preview.DRAFT_JAN02.en.wordFlip.map(w => w[0]).join(",")].join(" | "), "false | San Diego, USA | Krakow, Poland | Famous paintings | Once a player gets a red card in a soccer match, how many field players are left on that team? | 0 | VOLCANO,DOLPHIN,SPHINX,BREAD,TELESCOPE,CATHEDRAL");
t("Saturday opens on the Reaction Tap directions card only", /function reactionDirectionsDay\(key\) \{ return key === "2026-12-18" \|\| key === "2026-12-26" \|\| key === "2027-01-02"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /Blue circles pop up and shrink/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("a perfect Saturday run scores 5,000", (() => {
  const pin = 500 + 500;
  const timeline = live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts;
  const sports = 250 + 350 + 400;
  const words = 150 + 150 + 150 + 150 + 200 + 200;
  const tap = live.ReactionTap.scoreTotal([250, 375, 375]);
  return pin + timeline + sports + words + tap;
})(), 5000);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Unscramble", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.history.events[0][1], setEs.history.events[4][1], setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[0].explain, setEs.sports[1].q, setEs.sports[2].answer, setEs.wordFlip.map(w => w[0]).join(","), setEs.wordFlip[3][2], liveEs.ThinkRiddle.on(D), liveEs.ReactionTap.on(D)].join(" | "), "San Diego, EE. UU. | Cracovia, Polonia | Pinturas famosas | Miguel Ángel termina de pintar el techo de la Capilla Sixtina | Banksy pinta Niña con globo en un muro de Londres | Cuando un jugador recibe una tarjeta roja en un partido de fútbol, ¿cuántos jugadores de campo le quedan a ese equipo? | 9 | Un jugador expulsado no puede ser sustituido, así que el equipo queda con 9 jugadores de campo más el portero (Reglas de Juego de la IFAB). | ¿Cuáles de estas películas ganaron el Óscar a mejor película? | Bob Marley | VOLCÁN,DELFÍN,ESFINGE,PAN,TELESCOPIO,CATEDRAL | Alimento horneado hecho con harina, agua y levadura, que suele cortarse en rebanadas para sándwiches. | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "32.7157 | 19.9372 | 1512,1517,1889,1962,2002");
t("Spanish Bob Marley clues never name Bob or Marley", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /\bbob\b|\bmarley\b/i.test(s)), false);
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.ReactionTap.on(D)].join(" | "), "San Diego, EE. UU. | Cracovia, Polonia | false | true");

const A = live.Answers;
const marley = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Bob Marley answers: name and close misspellings", ["Bob Marley", "bob marley", "Bob Marly", "Robert Nesta Marley", "Bob Marleyy"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], marley)), [true, true, true, true, true]);
t("Bob Marley rejects the first name alone and other singers", ["Bob", "Peter Tosh", "Jimmy Cliff"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], marley)), [false, false, false]);

t("index loads the Saturday draft after the Friday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-jan02.js?v=jan02c") && index.includes("app.js?v=snap1b") && index.includes("think-riddle.js?v=jan02a") && index.includes("eagle-eye.js?v=jan02a") && index.includes("reaction-tap.js?v=jan02a") && index.includes("content.js?v=jan02c") && index.indexOf("draft-jan02.js") > index.indexOf("draft-jan01.js") && index.indexOf("draft-jan02.js") < index.indexOf("app.js?");
})(), true);
t("Friday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-jan01.js?v=jan01d"), true);
t("live Friday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2027-01-01"\] = \{"worldRush":98,"history":99,"sports":97,"anagram":20\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Saturday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2027-01-01"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  live.CONTENT.worldRush.forEach((day, idx) => {
    if (idx === 99) return;
    for (const p of day.pins || []) for (const n of pins) if (p.lat != null && hav(n.lat, n.lon, p.lat, p.lon) < 25) throw new Error("pool " + p.name);
  });
  return "clear";
})(), "clear");
t("Saturday pins stay 300 km from Friday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const fri = live.BCDaily.getDailySet(FRI).worldRush.pins;
  const bad = [];
  for (const p of fri) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);

if (fail) process.exitCode = 1;
console.log("jan02.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
