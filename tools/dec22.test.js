/* 2026-12-22 locked by Luke. Live Tuesday serves the pinned set with no preview flag.
   ?preview=2026-12-22 and admin.html serve the same set in English and Spanish.
   Monday 2026-12-21 stays locked.  node tools/dec22.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-22&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-22&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-22";

t("live Tuesday serves the locked World Rush", live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), "The Alamo, San Antonio, Texas, USA | Kingston, Jamaica");
t("live Tuesday serves the locked BREATH Anagram Rush set", [live.BCDaily.getDailySet(D).anagram.letters, live.DAY_OVERRIDES[D].anagram].join(" | "), "BREATH | 18");
t("live Tuesday Think Fast is the stairs riddle plus Crowd Guess", [live.ThinkRiddle.partType(D), live.ThinkRiddle.plan(D, "en").riddle.answers[0], live.RuleBreaker.on(D), live.CrowdGuess.on(D), live.Answers.anagramMode(D)].join(" | "), "riddle | stairs | false | true | dec22");
t("live Monday Dec 21 is unchanged", live.BCDaily.getDailySet("2026-12-21").worldRush.pins.map(p => p.name).join(" | "), "Grand Palace, Bangkok, Thailand | Oslo, Norway");
t("preview of Monday does not pick up the Tuesday draft", load("?preview=2026-12-21&dgtest").BCDaily.getDailySet("2026-12-21").history.theme, "Wars from Korea to Ukraine");

const set = preview.BCDaily.getDailySet(D);
t("preview Tuesday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "The Alamo, San Antonio, Texas, USA@29.4258,-98.4861 | Kingston, Jamaica@17.997,-76.7936");
t("preview Tuesday timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Video game consoles take off || 1989,1996,2000,2005,2006 || The Sega Genesis launches in North America | The Nintendo 64 launches in North America | The PlayStation 2 launches in North America | The Xbox 360 launches in North America | The Nintendo Wii launches in North America");
t("preview Spotlight 1 is Justin Jefferson", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a]].join(" || "), "mc || Which wide receiver, famous for spectacular one-handed catches, was drafted by the Minnesota Vikings out of LSU in 2020? || Ja'Marr Chase | Justin Jefferson | CeeDee Lamb | Amon-Ra St. Brown || Justin Jefferson");
t("preview Spotlight 2 matches Disney Channel stars", [set.sports[1].type, set.sports[1].left.join(" | "), set.sports[1].right[set.sports[1].pairs[0]], set.sports[1].right[set.sports[1].pairs[1]], set.sports[1].right[set.sports[1].pairs[2]], set.sports[1].right[set.sports[1].pairs[3]]].join(" || "), "match || Zac Efron | Selena Gomez | Hilary Duff | Dylan & Cole Sprouse || High School Musical || Wizards of Waverly Place || Lizzie McGuire || The Suite Life of Zack & Cody");
t("preview Spotlight 3 is Usher", [set.sports[2].type, set.sports[2].answer, set.sports[2].clues.length, set.sports[2].clues[0], set.sports[2].clues[2]].join(" | "), "reveal | Usher | 3 | Broke through in the late 1990s with R&B hits like \"Nice & Slow\" and \"You Make Me Wanna.\" | Headlined the Super Bowl LVIII halftime show in Las Vegas in 2024.");
t("preview Word Nerd is Anagram Rush BREATH", [set.wordGame.id, set.anagram.letters, set.anagram.common.indexOf("breath") >= 0, set.anagram.valid.indexOf("heart") >= 0].join(" | "), "anag | BREATH | true | true");
t("preview BREATH common words are all valid and a full common set scores 1,000", (() => {
  const A = preview.Answers, mode = A.anagramMode(D);
  const raw = A.anagramCommonRaw(set.anagram.common, mode);
  const allValid = set.anagram.common.every(w => set.anagram.valid.indexOf(w) >= 0);
  return [allValid, mode, A.anagramScore(raw, raw, mode)].join(" | ");
})(), "true | dec22 | 1000");
t("preview BREATH 1,000 target is 60% of common raw, 25% below the usual 80% eased target", (() => {
  const A = preview.Answers, setA = set.anagram;
  const commonRaw = A.anagramCommonRaw(setA.common, "dec22");
  const oldTarget = Math.round(0.8 * commonRaw), newTarget = Math.round(0.6 * commonRaw);
  const solid = ["are", "art", "ate", "bar", "bat", "bet", "bra", "ear", "eat", "era", "hat", "her", "bath", "bear", "beat", "beta", "brat", "hare", "hart", "hate", "bathe", "berth", "earth", "breath"];
  const raw = A.anagramCommonRaw(solid, "dec22");
  return [commonRaw, oldTarget, newTarget, raw, A.anagramScore(newTarget, commonRaw, "dec22"), A.anagramScore(raw, commonRaw, "eased"), A.anagramScore(raw, commonRaw, "dec22"), live.Answers.anagramMode(D), A.anagramMode("2026-12-17")].join(" | ");
})(), "1450 | 1160 | 870 | 720 | 1000 | 621 | 828 | dec22 | eased");
t("preview Think Fast is the stairs riddle at 250 plus four Crowd Guess rounds at 750", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").riddle.q, preview.ThinkRiddle.plan(D, "en").riddle.answers[0], preview.CrowdGuess.on(D), preview.CrowdGuess.CAP, preview.CrowdGuess.plan("en").rounds.length, preview.CrowdGuess.PTS.join("+"), preview.CrowdGuess.audit().length].join(" | "), "riddle | 250 | 750 | What goes up and down but never moves? | stairs | true | 750 | 4 | 150+175+200+225 | 0");
t("preview Crowd Guess rounds mix whole-crowd and target-color counts, with flash windows from 2.6 to 3.5 seconds", preview.CrowdGuess.plan("en").rounds.map(r => [r.kind, r.answer, r.total, r.colors.join("+"), r.flashMs, r.target || "all"].join(":")).join(" | "), "whole:26:26:teal:3500:all | color:42:63:orange+purple:3200:orange | whole:48:48:blue:2900:all | color:29:58:red+gold+green:2600:red");
t("preview Crowd Guess scoring is proximity: exact and within 5% are full, 50% off is 0, and a mid miss still scores", [preview.CrowdGuess.scoreGuess(26, 26, 150), preview.CrowdGuess.scoreGuess(27, 26, 150), preview.CrowdGuess.scoreGuess(39, 26, 150), preview.CrowdGuess.scoreGuess(32, 26, 150) > 0, preview.CrowdGuess.scoreGuess(32, 26, 150) < 150].join(" | "), "150 | 150 | 0 | true | true");
t("Dec 16 Rule Breaker stays five rounds, 25 seconds, 1,000, and its audit stays clean", [preview.RuleBreaker.plan("2026-12-16", "en").rounds.length, preview.RuleBreaker.plan("2026-12-16", "en").rounds.map(r => r.pts).join("+"), preview.RuleBreaker.ROUND_SECS, preview.RuleBreaker.audit().length, preview.RuleBreaker.on(D)].join(" | "), "5 | 100+150+200+250+300 | 25 | 0 | false");
t("preview Tuesday runs Crowd Guess, not Rule Breaker, Reaction Tap, Memory Match, City Street or Slice It", [preview.CrowdGuess.on(D), preview.RuleBreaker.on(D), preview.ReactionTap.on(D), preview.MemoryMatch.on(D), preview.CityStreet.on(D), preview.SliceIt.on(D), preview.DGScore.slot5Name(D)].join(" | "), "true | false | false | false | false | false | Think Fast");
t("preview Crowd Guess Spanish prompts name the target color", previewEs.CrowdGuess.plan("es").rounds.map(r => r.prompt).join(" | "), "¿Cuántos puntos hay en toda la multitud? | ¿Cuántos puntos naranjas hay? | ¿Cuántos puntos hay en toda la multitud? | ¿Cuántos puntos rojos hay?");
t("preview caps stay 1,000 each and 5,000 for the day", [0, 1, 2, 3, 4].map(i => preview.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and riddle", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[1].left[3], setEs.sports[2].prompt, previewEs.ThinkRiddle.plan(D, "es").riddle.q, previewEs.ThinkRiddle.plan(D, "es").riddle.answers[0]].join(" | "), "El Álamo, San Antonio, Texas, EE. UU. | Kingston, Jamaica | Despegan las consolas de videojuegos | ¿Qué receptor abierto, famoso por sus atrapadas espectaculares con una mano, fue seleccionado por los Minnesota Vikings procedente de LSU en 2020? | Dylan y Cole Sprouse | Identifica a este cantante por las pistas de su carrera. | ¿Qué sube y baja, pero nunca se mueve? | escaleras");
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "29.4258 | -76.7936 | 1989,1996,2000,2005,2006");
t("Spanish live Tuesday serves the locked pins and stairs riddle", [liveEs.BCDaily.getDailySet(D).worldRush.pins[0].name, liveEs.ThinkRiddle.plan(D, "es").riddle.answers[0]].join(" | "), "El Álamo, San Antonio, Texas, EE. UU. | escaleras");

const A = preview.Answers;
const uOpts = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Usher answers: name, full name, and a close misspelling", ["Usher", "usher", "Usher Raymond", "Usher Raymond IV", "Usher Ramond"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], uOpts)), [true, true, true, true, true]);
t("Usher rejects a nearby wrong name", !!A.checkAnswer("Chris Brown", [set.sports[2].answer], uOpts), false);
const r = preview.ThinkRiddle.plan(D, "en").riddle, rEs = previewEs.ThinkRiddle.plan(D, "es").riddle;
const rO = x => ({ aliases: x.aliases, wrong: x.wrong, person: false });
t("stairs riddle accepts English variants", ["stairs", "Stairs", "a staircase", "stairway", "the stairs"].map(s => !!A.checkAnswer(s, r.answers, rO(r))), [true, true, true, true, true]);
t("stairs riddle rejects elevator", !!A.checkAnswer("elevator", r.answers, rO(r)), false);
t("stairs riddle accepts Spanish variants", ["escaleras", "escalera", "las escaleras", "una escalera"].map(s => !!A.checkAnswer(s, rEs.answers, rO(rEs))), [true, true, true, true]);

t("admin.html serves the Tuesday draft without a preview query", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.partType(D), admin.CrowdGuess.on(D), admin.RuleBreaker.on(D)].join(" | "), "The Alamo, San Antonio, Texas, USA | riddle | true | false");
t("index loads the Tuesday draft after fallback and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec22.js?v=dec22b") && index.includes("crowd-guess.js?v=dec25g") && index.indexOf("draft-dec22.js") > index.indexOf("fallback-day.js") && index.indexOf("crowd-guess.js") < index.indexOf("app.js?") && index.indexOf("draft-dec22.js") < index.indexOf("app.js?");
})(), true);
t("Monday draft file is unchanged in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec21.js?v=dec21h"), true);

if (fail) process.exitCode = 1;
console.log("dec22.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
