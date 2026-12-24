/* 2026-12-24 DRAFT preview. Not approved. Live Thursday stays the current-format fallback (Dec 10 reuse).
   ?preview=2026-12-24 and admin.html overlay the draft in English and Spanish.
   Wednesday 2026-12-23 stays locked. Think Fast preview is Memory Match alone, 1,000, with no riddle.
   node tools/dec24.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-24&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-24&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-24";

t("live Thursday still reuses the Dec 10 Munich and Sagrada Família pins", live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), "Munich, Germany | Sagrada Família, Barcelona, Spain");
t("live Thursday still reuses the Dec 10 Time Warp theme", live.BCDaily.getDailySet(D).history.theme, "Headlines the whole world remembers");
t("live Thursday Think Fast is still the reused sequence plus Memory Match", [live.ThinkRiddle.partType(D), live.ThinkRiddle.plan(D, "en").sequence.answers[0], live.MemoryMatch.on(D), live.ReactionTap.on(D), live.RuleBreaker.on(D)].join(" | "), "sequence | 56 | true | false | false");
t("live Wednesday Dec 23 is unchanged", live.BCDaily.getDailySet("2026-12-23").worldRush.pins.map(p => p.name).join(" | "), "The Alhambra, Granada, Spain | Ha Long Bay, Vietnam");
t("live Tuesday Dec 22 is unchanged", live.BCDaily.getDailySet("2026-12-22").worldRush.pins.map(p => p.name).join(" | "), "The Alamo, San Antonio, Texas, USA | Kingston, Jamaica");
t("preview of Wednesday does not pick up the Thursday draft", load("?preview=2026-12-23&dgtest").BCDaily.getDailySet("2026-12-23").history.theme, "Summer blockbusters hit theaters");
t("DAY_OVERRIDES still has no Thursday pin", live.DAY_OVERRIDES[D] == null, true);
t("THINK_RIDDLES still has no Thursday live entry", live.THINK_RIDDLES[D] == null, true);

const set = preview.BCDaily.getDailySet(D);
t("preview Thursday pins stay Pisa and Petra", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Leaning Tower of Pisa, Pisa, Italy@43.723,10.3966 | Petra, Jordan@30.3285,35.4444");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Famous landmarks open to the public || 1998,2004,2010,2013,2018 || The Akashi Kaikyō Bridge opens to traffic | Taipei 101 opens | Marina Bay Sands officially opens | The View from The Shard opens to the public | The Hong Kong-Zhuhai-Macau Bridge opens");
t("preview timeline is not movies", /theater|movie|film|hits theaters|Ice Age|Zootopia|Spider-Man/i.test(JSON.stringify(set.history)), false);
t("preview Spotlight 1 stays Lamine Yamal", [set.sports[0].type, set.sports[0].options[set.sports[0].a], set.sports[0].q].join(" | "), "mc | Lamine Yamal | Which Spanish teenager was named Young Player of the Tournament at Euro 2024?");
t("preview Spotlight 2 matches actors to harder characters", [set.sports[1].type, set.sports[1].left.join(" | "), set.sports[1].right[set.sports[1].pairs[0]], set.sports[1].right[set.sports[1].pairs[1]], set.sports[1].right[set.sports[1].pairs[2]], set.sports[1].right[set.sports[1].pairs[3]]].join(" || "), "match || Cillian Murphy | Florence Pugh | Saoirse Ronan | Jon Hamm || Thomas Shelby || Yelena Belova || Lady Bird || Don Draper");
t("preview Spotlight 3 is P!nk", [set.sports[2].type, set.sports[2].answer, set.sports[2].clues.length, set.sports[2].prompt, set.sports[2].clues[0], set.sports[2].clues[2]].join(" | "), "reveal | P!nk | 3 | Name this singer from her career clues. | This American singer released the debut album Can't Take Me Home in 2000, led by the hit \"There You Go.\" | She sang the national anthem at Super Bowl LII in 2018.");
t("preview Word Nerd keeps SAND, KEY, STAR and COUNT and uses BACK and RAIN", [set.wordGame.id, set.wordBridge.map(w => w.join("-")).join(",")].join(" | "), "bridge | SAND-WEIGHT-PAPER,KEY-GAME-BOARD,STAR-BOWL-FISH,COUNT-TOWN-DOWN,BACK-STICK-YARD,RAIN-TIE-BOW");
t("preview Word Bridge answers are six distinct words", (() => { const answers = set.wordBridge.map(w => w[2]); return [answers.join(","), new Set(answers).size].join(" | "); })(), "PAPER,BOARD,FISH,DOWN,YARD,BOW | 6");
t("preview Think Fast is Memory Match alone, 1,000, with no riddle, sequence, guesstimate or Reaction Tap", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.ThinkRiddle.gamePts(D), preview.MemoryMatch.on(D), preview.MemoryMatch.dayPlan(D).cap, preview.MemoryMatch.scoreOf(8, 0, 0, true, 1000, D), preview.ReactionTap.on(D), preview.RuleBreaker.on(D), preview.CrowdGuess.on(D), preview.EagleEye.on(D)].join(" | "), "false |  | 1000 | true | 1000 | 1000 | false | false | false | false");
t("preview draft has no candle riddle", /candle|tall when I'm young/i.test(JSON.stringify(preview.DRAFT_DEC24)), false);
t("preview Spotlight has no Which came first", set.sports.some(q => /which came first/i.test(q.q || q.prompt || "")), false);
t("preview does not reuse Hozier, Gary Oldman, or the animated-movie timeline", /Hozier|Gary Oldman|Family animated hits/i.test(JSON.stringify(set)), false);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and Word Bridge", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[1].left[3], setEs.sports[2].prompt, setEs.sports[2].clues[2], setEs.wordBridge[2].join("-"), previewEs.ThinkRiddle.on(D)].join(" | "), "La Torre inclinada de Pisa, Pisa, Italia | Petra, Jordania | Famosos monumentos abren al público | ¿Qué adolescente español fue nombrado Mejor Jugador Joven del torneo en la Eurocopa 2024? | Jon Hamm | Identifica a esta cantante por las pistas de su carrera. | Cantó el himno nacional en el Super Bowl LII en 2018. | STAR-BOWL-FISH | false");
t("P!nk prompt and clues never name P!nk, Pink or Alecia in English or Spanish", [set.sports[2].prompt].concat(set.sports[2].clues, [setEs.sports[2].prompt], setEs.sports[2].clues).some(s => /p!?nk|alecia|pink/i.test(s)), false);
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "43.723 | 35.4444 | 1998,2004,2010,2013,2018");
t("Spanish live Thursday stays the fallback Munich pin and sequence", [liveEs.BCDaily.getDailySet(D).worldRush.pins[0].name, liveEs.ThinkRiddle.partType(D)].join(" | "), "Múnich, Alemania | sequence");
t("Spanish live Wednesday stays the locked Alhambra pin", liveEs.BCDaily.getDailySet("2026-12-23").worldRush.pins[0].name, "La Alhambra, Granada, España");

const A = preview.Answers;
const opts = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("P!nk answers: stylized name, plain name, and real name", ["P!nk", "Pink", "pink", "Alecia Moore"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], opts)), [true, true, true, true]);
t("P!nk rejects Pink Floyd and a nearby wrong singer", ["Pink Floyd", "Katy Perry"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], opts)), [false, false]);

t("admin.html serves the Thursday draft without a preview query and without a riddle", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.on(D), admin.MemoryMatch.on(D), admin.ReactionTap.on(D)].join(" | "), "Leaning Tower of Pisa, Pisa, Italy | false | true | false");
t("index loads the Thursday draft after the Wednesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec24.js?v=dec24c") && index.includes("app.js?v=dec23c") && index.indexOf("draft-dec24.js") > index.indexOf("draft-dec23.js") && index.indexOf("draft-dec24.js") < index.indexOf("app.js?");
})(), true);
t("Wednesday draft file is unchanged in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec23.js?v=dec23d"), true);
t("Wednesday live pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-23"\] = \{"worldRush":89,"history":90,"sports":88,"wordFlip":16\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("preview Thursday opens Memory Match on its directions card, like Dec 17", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| previewDec24Memory\(key\); \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

t("new pins stay 25 km from every previously used live pin", (() => {
  const hav = preview.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-23"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("preview Word Bridge puzzles are not in the archive used list", set.wordBridge.every(x => live.RESERVE_USED.words.indexOf("bridge:" + x.map(s => live.FallbackDay.norm(s)).join("-")) < 0), true);
t("preview timeline events are not in the archive used list", set.history.events.every(e => {
  const key = preview.FallbackDay.norm(e[1]);
  return live.RESERVE_USED.events.indexOf(key) < 0 && live.RESERVE_USED.events.indexOf(e[2] + "|" + key.slice(0, 18)) < 0;
}), true);
t("preview draft is marked unapproved", preview.DRAFT_DEC24.approved, false);

if (fail) process.exitCode = 1;
console.log("dec24.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
