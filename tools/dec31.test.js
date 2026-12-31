/* 2026-12-31 draft for Luke. Live play, ?preview=2026-12-31, and admin.html all use the pinned Thursday set.
   Wednesday 2026-12-30 stays locked. Word Nerd is Imposter. Think Fast is Memory Match alone, 1,000, with no riddle.
   node tools/dec31.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "draft-dec30.js", "draft-dec31.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-31&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-31&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-31";
const WED = "2026-12-30";

t("live Wednesday stays the locked Lake Como and Tikal set", live.BCDaily.getDailySet(WED).worldRush.pins.map(p => p.name).join(" | "), "Lake Como, Lombardy, Italy | Tikal, the ancient Maya city in Guatemala");
t("live Wednesday Think Fast stays Rule Breaker alone", [live.ThinkRiddle.on(WED), live.EagleEye.on(WED), live.RuleBreaker.on(WED), live.MemoryMatch.on(WED)].join(" | "), "false | false | true | false");
t("preview of Wednesday does not pick up the Thursday set", load("?preview=2026-12-30&dgtest").BCDaily.getDailySet(WED).history.theme, "Famous books");
t("DAY_OVERRIDES pins Thursday World Rush, Time Warp, Spotlight, and Imposter", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 97, history: 98, sports: 96, oddOneOut: 19 }));
t("THINK_RIDDLES has no Thursday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Thursday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Napa Valley, California, USA@38.4012,-122.33018 | Ephesus, Turkey@37.94111,27.34194");
t("preview Thursday matches the live pins", previewSet.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "));
t("admin Thursday matches the live pins", admin.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years, theme, and pinned display order", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.show.join(","), set.history.show.map(i => set.history.events[i][1]).join(" | ")].join(" || "), "Party songs that filled the dance floor || 1960,1978,1993,2011,2024 || 3,0,4,2,1 || LMFAO release \"Party Rock Anthem\" | Chubby Checker's version of \"The Twist\" becomes a number-one hit | Rosé and Bruno Mars release \"APT.\" | Los del Río release \"Macarena\" as a single in Spain | Village People release \"Y.M.C.A.\"");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("historyPlan keeps the pinned Thursday display order", (live.DGScore.historyPlan(set.history)[0].show || []).join(","), "3,0,4,2,1");
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Spotlight is Shai Gilgeous-Alexander, The Walking Dead, and Steve Carell", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].q, set.sports[1].answers.join(","), set.sports[2].type, set.sports[2].prompt, set.sports[2].answer, set.sports[2].clues.join(" | ")].join(" || "), "mc || Which team did Shai Gilgeous-Alexander lead to the 2025 NBA championship? || Portland Trail Blazers | Oklahoma City Thunder | Sacramento Kings | Utah Jazz || Oklahoma City Thunder || text || Which zombie TV series stars Andrew Lincoln as sheriff's deputy Rick Grimes? || the walking dead,walking dead,the walking dead tv series || reveal || Name this TV star from his career clues. || Steve Carell || He got his big break as a correspondent on \"The Daily Show.\" | He starred as Andy Stitzer in the comedy \"The 40-Year-Old Virgin.\" | He played Michael Scott, the boss at Dunder Mifflin, on \"The Office.\"");
t("Steve Carell clues never name Steve Carell", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /carell|steve carell/i.test(s)), false);
t("Spotlight has no photo, placeholder, icon, or question mark", set.sports.every(q => !q.img && !q.visual), true);
t("backup Spotlight and Time Warp copy is not in the Thursday set", /Omaha Beach|Hermitage|Pulisic|Snoop Dogg|Yahtzee|Catan/i.test(JSON.stringify({ pins: set.worldRush.pins, history: set.history, sports: set.sports })), false);
t("Word Nerd is Imposter with 8 listed prompts and listed answers", [set.wordGame.id, set.oddOneOut.length, set.oddOneOut.map(p => p.prompt).join(" | "), set.oddOneOut.map(p => p.words[p.odd]).join(" | "), set.oddOneOut.map(p => p.words.join(",")).join(" || ")].join(" || "), "odd || 8 || Which of these is NOT a type of cheese? | Which of these is NOT a sign of the zodiac? | Which of these is NOT a New England state? | Which of these is NOT a planet in our solar system? | Which of these does NOT measure time? | Which of these is NOT the past tense of a verb? | Which word does NOT spell a real word backward? | Which word has NO silent letters? || Gnocchi | Orion | New Jersey | Titan | Fathom | BREW | LAMP | CRUST || Cheddar,Brie,Gouda,Gnocchi || Taurus,Libra,Orion,Scorpio || Maine,Rhode Island,Connecticut,New Jersey || Mercury,Neptune,Saturn,Titan || Fortnight,Fathom,Decade,Millennium || BREW,BLEW,FLEW,GREW || STOP,LIVE,DRAW,LAMP || DEBT,CRUST,GNOME,CALF");
t("Thursday set has no BTS, Ed Sheeran, Foxcatcher, party Imposter, jellyfish, or GLOVE/FROWN puzzle", /BTS|Bangtan|Sheeran|Foxcatcher|PARTY|Jellyfish|GLOVE|FROWN|ancient city/i.test(JSON.stringify({ pins: set.worldRush.pins, sports: set.sports, odd: set.oddOneOut })), false);
t("preview and live Thursday content match, with no fallback ids", [JSON.stringify(previewSet.worldRush.pins) === JSON.stringify(set.worldRush.pins), previewSet.history.theme === set.history.theme, previewSet.sports[0].q === set.sports[0].q, previewSet.sports[1].q === set.sports[1].q, previewSet.oddOneOut[0].prompt === set.oddOneOut[0].prompt, !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid, !set.oddOneOut.__rid].join(" | "), "true | true | true | true | true | true | true | true | true");
t("live Thursday Think Fast is Memory Match alone for 1,000, with a 2.0 s peek and no riddle or Path Recall", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.ThinkRiddle.gamePts(D), live.EagleEye.on(D), live.EagleEye.specFor(D), live.MemoryMatch.on(D), live.MemoryMatch.dayPlan(D).cap, live.MemoryMatch.peekMs(D), live.ReactionTap.on(D), live.RuleBreaker.on(D), live.SliceIt.on(D), live.CityStreet.on(D)].join(" | "), "false |  | 1000 | false |  | true | 1000 | 2000 | false | false | false | false");
t("preview and admin Thursday also have no riddle and Memory Match alone", [preview.ThinkRiddle.on(D), preview.EagleEye.on(D), preview.MemoryMatch.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.MemoryMatch.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false | false | true | false | false | true | Napa Valley, California, USA");
t("Thursday draft is not approved and matches the pinned set", [preview.DRAFT_DEC31.approved, preview.DRAFT_DEC31.en.worldRush.pins[0].name, preview.DRAFT_DEC31.en.worldRush.pins[1].name, preview.DRAFT_DEC31.en.history.theme, preview.DRAFT_DEC31.en.sports[2].answer].join(" | "), "false | Napa Valley, California, USA | Ephesus, Turkey | Party songs that filled the dance floor | Steve Carell");
t("Thursday Memory Match uses the New Year's board and keeps other dates on the original icons", (() => {
  const board = live.MemoryMatch.playFor(D).cards;
  const sun = live.MemoryMatch.playFor("2026-12-27").cards;
  return [board.join(","), live.MemoryMatch.hasNeighbourPair(board), board.every(id => /^ny-/.test(id) && live.MemoryMatch.iconOf(id)), sun.every(id => !/^ny-/.test(id)), live.MemoryMatch.deal(live.MemoryMatch.seedFor("2026-12-27")).join(",") === sun.join(",")].join(" | ");
})(), "ny-fireworks,ny-disco,ny-champagne,ny-calendar,ny-toast,ny-face,ny-fireworks,ny-clock,ny-champagne,ny-calendar,ny-popper,ny-face,ny-popper,ny-clock,ny-toast,ny-disco | false | true | true | true");
t("Thursday Memory Match scores 1,000 for 8 pairs and 2 or fewer misses, and 900 after 3 misses", [live.MemoryMatch.scoreOf(8, 0, 0, true, 1000, D), live.MemoryMatch.scoreOf(8, 2, 0, true, 1000, D), live.MemoryMatch.scoreOf(8, 3, 0, true, 1000, D), live.MemoryMatch.scoreOf(7, 0, 0, false, 1000, D)].join(" | "), "1000 | 1000 | 900 | 875");
t("Thursday opens on the Memory Match directions card only, and those directions say to click or tap cards to match pairs", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /Click or tap two cards to match pairs of items together/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /session\.key === "2026-12-31" \? list\[i\]\.words\.map/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Imposter", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[2].prompt, setEs.oddOneOut[0].prompt, setEs.oddOneOut[1].words.join(","), setEs.oddOneOut[3].words.join(","), setEs.oddOneOut[5].words.join(","), liveEs.ThinkRiddle.on(D), liveEs.MemoryMatch.on(D)].join(" | "), "el valle de Napa, California, EE. UU. | Éfeso, Turquía | Canciones de fiesta que llenaron la pista de baile | ¿A qué equipo llevó Shai Gilgeous-Alexander al campeonato de la NBA de 2025? | Oklahoma City Thunder | ¿Qué serie de zombis tiene a Andrew Lincoln como el ayudante del sheriff Rick Grimes? | Nombra a esta estrella de televisión a partir de las pistas de su carrera. | ¿Cuál de estos NO es un tipo de queso? | Tauro,Libra,Orión,Escorpio | Mercurio,Neptuno,Saturno,Titán | BREW,BLEW,FLEW,GREW | false | true");
t("Spanish live keeps English pin coordinates, timeline years, and English word-puzzle choices", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join(), setEs.oddOneOut[6].words.join(","), setEs.oddOneOut[6].prompt, setEs.oddOneOut[7].words.join(",")].join(" | "), "38.4012 | 27.34194 | 1960,1978,1993,2011,2024 | STOP,LIVE,DRAW,LAMP | Acertijo de palabras en inglés: ¿Qué palabra NO forma una palabra real en inglés al leerla al revés? | DEBT,CRUST,GNOME,CALF");
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.MemoryMatch.on(D)].join(" | "), "el valle de Napa, California, EE. UU. | Éfeso, Turquía | false | true");
t("Spanish Steve Carell clues never name Steve Carell", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /carell/i.test(s)), false);

const A = live.Answers;
t("Walking Dead answers: title and short form", ["The Walking Dead", "walking dead", "WALKING DEAD"].map(s => !!A.checkAnswer(s, set.sports[1].answers, { aliases: set.sports[1].aliases, wrong: set.sports[1].wrong, q: set.sports[1].q })), [true, true, true]);
t("Walking Dead rejects The Last of Us", !!A.checkAnswer("The Last of Us", set.sports[1].answers, { aliases: set.sports[1].aliases, wrong: set.sports[1].wrong, q: set.sports[1].q }), false);
t("Steve Carell answers: full name, surname, and misspellings", ["Steve Carell", "Carell", "Steven Carell", "Steve Carrell", "Steve Carel"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], { aliases: set.sports[2].accept, q: set.sports[2].prompt })), [true, true, true, true, true]);
t("Steve Carell rejects Michael Scott", !!A.checkAnswer("Michael Scott", [set.sports[2].answer], { aliases: set.sports[2].accept, wrong: set.sports[2].wrong, q: set.sports[2].prompt }), false);

t("index loads the Thursday draft after the Wednesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec31.js?v=dec31b") && index.includes("app.js?v=dec31c") && index.includes("think-riddle.js?v=dec31b") && index.includes("eagle-eye.js?v=dec31b") && index.includes("content.js?v=dec31b") && index.includes("memory-match.js?v=dec31b") && index.indexOf("draft-dec31.js") > index.indexOf("draft-dec30.js") && index.indexOf("draft-dec31.js") < index.indexOf("app.js?");
})(), true);
t("Wednesday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec30.js?v=dec30b"), true);
t("live Wednesday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-30"\] = \{"worldRush":96,"history":97,"sports":95,"connections":20\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Christmas theme files stay on the current tags", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("xmas.css?v=xmas5") && index.includes("xmas.js?v=xmas5") && index.includes("xmas-fx.js?v=phase0b");
})(), true);

t("Thursday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-30"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  return "clear";
})(), "clear");
t("Thursday pins stay 300 km from Wednesday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const wed = live.BCDaily.getDailySet(WED).worldRush.pins;
  const bad = [];
  for (const p of wed) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);

if (fail) process.exitCode = 1;
console.log("dec31.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
