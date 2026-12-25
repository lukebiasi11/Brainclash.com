/* 2026-12-23 locked by Luke. Live Wednesday serves the pinned set in English and Spanish.
   ?preview=2026-12-23 and admin.html overlay the same approved questions.
   Tuesday 2026-12-22 and Dec 16 stay locked.  node tools/dec23.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-23&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-23&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-23";

t("live Wednesday serves the locked World Rush", live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), "The Alhambra, Granada, Spain | Ha Long Bay, Vietnam");
t("live Wednesday serves the locked Time Warp theme", live.BCDaily.getDailySet(D).history.theme, "Summer blockbusters hit theaters");
t("live Wednesday Think Fast is the chessboard guesstimate plus Rule Breaker", [live.ThinkRiddle.plan(D, "en").guess.q, live.ThinkRiddle.plan(D, "en").guess.answer, live.RuleBreaker.on(D), live.RuleBreaker.plan(D, "en").rounds.map(r => r.pts).join("+"), live.EagleEye.on(D), live.ReactionTap.on(D)].join(" | "), "Guesstimate: How many squares are on a standard chessboard? | 64 | true | 100+150+200+300 | false | false");
t("live Wednesday Word Nerd is the locked Unscramble set", [live.BCDaily.getDailySet(D).wordGame.id, live.BCDaily.getDailySet(D).wordFlip.map(w => w[0]).join(","), live.DAY_OVERRIDES[D].wordFlip].join(" | "), "flip | ANCHOR,VELVET,FALCON,MOSAIC,CITADEL,BLIZZARD | 16");
t("live Wednesday Spotlight clue 3 does not name David or Beckham", live.BCDaily.getDailySet(D).sports[0].clues.some(s => /beckham|david/i.test(s)), false);
t("live Tuesday Dec 22 is unchanged", live.BCDaily.getDailySet("2026-12-22").worldRush.pins.map(p => p.name).join(" | "), "The Alamo, San Antonio, Texas, USA | Kingston, Jamaica");
t("live Monday Dec 21 is unchanged", live.BCDaily.getDailySet("2026-12-21").worldRush.pins.map(p => p.name).join(" | "), "Grand Palace, Bangkok, Thailand | Oslo, Norway");
t("preview of Tuesday does not pick up the Wednesday draft", load("?preview=2026-12-22&dgtest").BCDaily.getDailySet("2026-12-22").history.theme, "Video game consoles take off");
t("DAY_OVERRIDES pins Wednesday", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 89, history: 90, sports: 88, wordFlip: 16 }));

const set = preview.BCDaily.getDailySet(D);
t("preview Wednesday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "The Alhambra, Granada, Spain@37.177,-3.59 | Ha Long Bay, Vietnam@20.9101,107.1839");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Summer blockbusters hit theaters || 1996,2007,2014,2017,2021 || Independence Day hits theaters | Transformers hits theaters | Guardians of the Galaxy hits theaters | Wonder Woman hits theaters | Shang-Chi and the Legend of the Ten Rings hits theaters");
t("preview Spotlight 1 is David Beckham", [set.sports[0].type, set.sports[0].visual, set.sports[0].answer, set.sports[0].clues.length, set.sports[0].prompt, set.sports[0].clues[0], set.sports[0].clues[2]].join(" | "), "reveal | ⚽ | David Beckham | 3 | Name this soccer star from his career clues. | He began his club career at Manchester United, won major trophies there, and later played for Real Madrid. | His wife, Victoria, used to be a Spice Girl (Posh Spice), and he is a co-owner of Inter Miami.");
t("no-photo Spotlight reveal/mc/match skip the decorative picture card", (() => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  return set.sports.every(q => !q.img) && /spotPromptClass\(q\)/.test(app.slice(app.indexOf("function revealQuestion"), app.indexOf("function sliderQuestion"))) && /inSpotlight\(\) && !visual/.test(app) && !/function multiQuestion[\s\S]{0,500}if \(q\.visual\) body\.append/.test(app);
})(), true);
t("preview Spotlight 2 is Reese Witherspoon", [set.sports[1].type, set.sports[1].options[set.sports[1].a], set.sports[1].q].join(" | "), "mc | Reese Witherspoon | Which actress played Elle Woods, the fashion-loving student who follows her ex to Harvard Law, in Legally Blonde?");
t("preview Spotlight 3 matches singers to songs", [set.sports[2].type, set.sports[2].left.join(" | "), set.sports[2].right[set.sports[2].pairs[0]], set.sports[2].right[set.sports[2].pairs[1]], set.sports[2].right[set.sports[2].pairs[2]], set.sports[2].right[set.sports[2].pairs[3]]].join(" || "), "match || Bruno Mars | Dua Lipa | Harry Styles | Lizzo || That's What I Like || Levitating || As It Was || About Damn Time");
t("preview Word Nerd is Unscramble, the day after Anagram Rush", [set.wordGame.id, set.wordFlip.map(w => w[0]).join(",")].join(" | "), "flip | ANCHOR,VELVET,FALCON,MOSAIC,CITADEL,BLIZZARD");
t("preview Think Fast is the chessboard guesstimate plus Rule Breaker, not Reaction Tap, Crowd Guess or Path Recall", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").guess.q, preview.ThinkRiddle.plan(D, "en").guess.answer, preview.RuleBreaker.on(D), preview.ReactionTap.on(D), preview.EagleEye.on(D), preview.CrowdGuess.on(D), preview.MemoryMatch.on(D)].join(" | "), "guesstimate | 250 | 750 | Guesstimate: How many squares are on a standard chessboard? | 64 | true | false | false | false | false");
t("preview does not reuse the Mount Rushmore nose guesstimate", /Rushmore|nose/i.test(preview.ThinkRiddle.plan(D, "en").guess.q), false);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight, Unscramble and guesstimate", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].prompt, setEs.sports[0].clues[2], setEs.sports[1].q, setEs.sports[2].left[3], setEs.wordFlip[0][0], previewEs.ThinkRiddle.plan(D, "es").guess.q].join(" | "), "La Alhambra, Granada, España | Bahía de Ha Long, Vietnam | Éxitos de verano en el cine | Identifica a esta estrella del fútbol por las pistas de su carrera. | Su esposa, Victoria, fue parte de las Spice Girls (Posh Spice), y él es copropietario del Inter Miami. | ¿Qué actriz interpretó a Elle Woods, la estudiante amante de la moda que sigue a su ex a la facultad de Derecho de Harvard, en Legally Blonde? | Lizzo | ANCLA | Estimación: ¿Cuántas casillas tiene un tablero de ajedrez estándar?");
t("Beckham prompt and clues never name David or Beckham in English or Spanish", [set.sports[0].prompt].concat(set.sports[0].clues, [setEs.sports[0].prompt], setEs.sports[0].clues).some(s => /beckham|david/i.test(s)), false);
t("bare David is not an accepted answer by itself", set.sports[0].accept.indexOf("David") < 0 && set.sports[0].exactOnly.indexOf("David") < 0, true);
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "37.177 | 107.1839 | 1996,2007,2014,2017,2021");
t("Spanish live Wednesday serves the locked pins, clue 3, and chessboard guesstimate", [liveEs.BCDaily.getDailySet(D).worldRush.pins[0].name, liveEs.BCDaily.getDailySet(D).worldRush.pins[1].name, liveEs.BCDaily.getDailySet(D).sports[0].clues[2], liveEs.ThinkRiddle.plan(D, "es").guess.q, liveEs.RuleBreaker.plan(D, "es").rounds.length].join(" | "), "La Alhambra, Granada, España | Bahía de Ha Long, Vietnam | Su esposa, Victoria, fue parte de las Spice Girls (Posh Spice), y él es copropietario del Inter Miami. | Estimación: ¿Cuántas casillas tiene un tablero de ajedrez estándar? | 4");

const A = preview.Answers;
const opts = { aliases: set.sports[0].accept, exactOnly: set.sports[0].exactOnly, q: set.sports[0].prompt, person: true, wrong: set.sports[0].wrong };
t("David Beckham answers: full name, surname, and a close misspelling", ["David Beckham", "Beckham", "david beckham", "David Beckam", "Dave Beckham"].map(s => !!A.checkAnswer(s, [set.sports[0].answer], opts)), [true, true, true, true, true]);
t("David Beckham rejects Odell Beckham Jr. and a nearby wrong name", ["Odell Beckham Jr.", "Cristiano Ronaldo", "Victoria Beckham"].map(s => !!A.checkAnswer(s, [set.sports[0].answer], opts)), [false, false, false]);

t("admin.html serves the Wednesday draft without a preview query", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.partType(D), admin.RuleBreaker.on(D), admin.ReactionTap.on(D), admin.EagleEye.on(D)].join(" | "), "The Alhambra, Granada, Spain | guesstimate | true | false | false");
t("index loads the Wednesday draft after the Tuesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec23.js?v=dec23d") && index.includes("content.js?v=dec25k") && index.indexOf("draft-dec23.js") > index.indexOf("draft-dec22.js") && index.indexOf("draft-dec23.js") < index.indexOf("app.js?");
})(), true);
t("Tuesday draft file is unchanged in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec22.js?v=dec22b"), true);

t("live Wednesday turns on Rule Breaker and leaves Reaction Tap and Path Recall off", [live.RuleBreaker.on(D), live.ReactionTap.on(D), live.EagleEye.on(D)].join(" | "), "true | false | false");
t("live Tuesday Dec 22 stays Crowd Guess, not Rule Breaker", [live.CrowdGuess.on("2026-12-22"), live.RuleBreaker.on("2026-12-22"), live.BCDaily.getDailySet("2026-12-22").anagram.letters].join(" | "), "true | false | BREATH");
t("Dec 16 Rule Breaker stays the five-round 1,000-point game", (() => {
  const p = live.RuleBreaker.plan("2026-12-16", "en");
  return [live.RuleBreaker.on("2026-12-16"), p.rounds.length, p.rounds.map(r => r.pts).join("+"), p.cap, p.rounds.map(r => r.rule).join(",")].join(" | ");
})(), "true | 5 | 100+150+200+250+300 | 1000 | sameDirection,outlineHasMoreDots,biggerOnTop,topOutlineBottomFilled,sameDirectionAndSameDots");
t("Wednesday preview Rule Breaker is four rounds worth 100 / 150 / 200 / 300, 25 seconds, clean shapes only", (() => {
  const p = preview.RuleBreaker.plan(D, "en");
  const shapes = ["circle", "square", "triangle", "star", "heart"];
  const colors = ["red", "blue", "yellow", "green"];
  const cards = p.rounds.flatMap(r => r.examples.concat(r.options));
  const clean = cards.every(c => [c.a, c.b].every(x => shapes.indexOf(x.shape) >= 0 && colors.indexOf(x.color) >= 0 && !x.pattern));
  return [p.rounds.length, p.rounds.map(r => r.pts).join("+"), p.slot1, p.cap, preview.RuleBreaker.ROUND_SECS, clean, p.rounds.map(r => r.explain).join(" | ")].join(" || ");
})(), "4 || 100+150+200+300 || 750 || 750 || 25 || true || Both shapes are the same color, with one filled and one outline. | The larger shape has more dots than the smaller shape. | Side by side, the two shapes point toward each other. | Stacked vertically, the smaller shape is filled and sits on top of the larger outline shape.");
t("Spanish Wednesday Rule Breaker explanations", previewEs.RuleBreaker.plan(D, "es").rounds.map(r => r.explain).join(" | "), "Las dos figuras son del mismo color, una rellena y otra de contorno. | La figura más grande tiene más puntos que la figura más chica. | Lado a lado, las dos figuras apuntan una hacia la otra. | Apiladas, la figura más chica está rellena y va encima de la figura más grande de contorno.");
preview.RuleBreaker.plan(D, "en").rounds.forEach((r, i) => {
  const pred = preview.RuleBreaker.RULES[r.rule];
  const hits = r.options.filter(c => pred(c));
  t("Wednesday round " + (i + 1) + " examples all pass and exactly one option passes at the answer", [r.examples.every(c => pred(c)), hits.length, pred(r.options[r.answer])].join(" | "), "true | 1 | true");
});
t("Wednesday round 3 examples and the answer face each other: left points right, right points left", (() => {
  const face = p => (((p.rot || 0) + (p.shape === "heart" ? 180 : 0)) % 360 + 360) % 360;
  const r = preview.RuleBreaker.plan(D, "en").rounds[2];
  const ok = c => c.layout === "row" && face(c.a) === 90 && face(c.b) === 270;
  return r.examples.every(ok) && ok(r.options[r.answer]);
})(), true);
t("Wednesday rounds do not reuse a Dec 16 rule", preview.RuleBreaker.plan(D, "en").rounds.some(r => live.RuleBreaker.plan("2026-12-16", "en").rounds.some(d => d.rule === r.rule)), false);
t("Wednesday pictures stay on the clean shape list, with no stripe, ring, bar, or pattern field", /stripes|rings|bars|diag|pattern/.test(JSON.stringify(preview.RuleBreaker.ROUNDS_23)), false);

t("new pins stay 25 km from every previously used live pin", (() => {
  const hav = preview.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-22"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  return "clear";
})(), "clear");

if (fail) process.exitCode = 1;
console.log("dec23.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
