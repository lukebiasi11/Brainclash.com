/* 2026-12-24 locked by Luke. Live Thursday serves the pinned set in English and Spanish.
   ?preview=2026-12-24 and admin.html overlay the same approved questions.
   Wednesday 2026-12-23 stays locked. Think Fast is Memory Match alone, 1,000, with no riddle.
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

t("live Thursday serves the locked World Rush", live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), "Leaning Tower of Pisa, Pisa, Italy | Petra, Jordan");
t("live Thursday serves the locked Time Warp theme", live.BCDaily.getDailySet(D).history.theme, "Famous snacks and drinks go on sale");
t("live Thursday Think Fast is Memory Match alone, 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.gamePts(D), live.MemoryMatch.on(D), live.MemoryMatch.dayPlan(D).cap, live.ReactionTap.on(D), live.RuleBreaker.on(D)].join(" | "), "false | 1000 | true | 1000 | false | false");
t("live Thursday Word Nerd is the locked Word Bridge", [live.BCDaily.getDailySet(D).wordGame.id, live.BCDaily.getDailySet(D).wordBridge.map(w => w[2]).join(","), live.DAY_OVERRIDES[D].wordBridge].join(" | "), "bridge | PAPER,BOARD,FISH,DOWN,YARD,BOW | 17");
t("live Thursday Spotlight is Yamal, the actor match, and the Michael Jackson multi-select", [live.BCDaily.getDailySet(D).sports[0].options[0], live.BCDaily.getDailySet(D).sports[1].left.join(","), live.BCDaily.getDailySet(D).sports[2].type, live.BCDaily.getDailySet(D).sports[2].answers.join(",")].join(" | "), "Lamine Yamal | Cillian Murphy,Florence Pugh,Saoirse Ronan,Jon Hamm | multi | 0,2,4,6");
t("live Wednesday Dec 23 is unchanged", live.BCDaily.getDailySet("2026-12-23").worldRush.pins.map(p => p.name).join(" | "), "The Alhambra, Granada, Spain | Ha Long Bay, Vietnam");
t("live Tuesday Dec 22 is unchanged", live.BCDaily.getDailySet("2026-12-22").worldRush.pins.map(p => p.name).join(" | "), "The Alamo, San Antonio, Texas, USA | Kingston, Jamaica");
t("preview of Wednesday does not pick up the Thursday draft", load("?preview=2026-12-23&dgtest").BCDaily.getDailySet("2026-12-23").history.theme, "Summer blockbusters hit theaters");
t("DAY_OVERRIDES pins Thursday", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 90, history: 91, sports: 89, wordBridge: 17 }));
t("THINK_RIDDLES still has no Thursday live entry", live.THINK_RIDDLES[D] == null, true);

const set = preview.BCDaily.getDailySet(D);
t("preview Thursday pins stay Pisa and Petra", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Leaning Tower of Pisa, Pisa, Italy@43.723,10.3966 | Petra, Jordan@30.3285,35.4444");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Famous snacks and drinks go on sale || 1928,1930,1941,1968,1987 || Reese's Peanut Butter Cups go on sale | Snickers bars go on sale | M&M's candies go on sale | Pringles go on sale in the United States | Red Bull goes on sale in Austria");
t("preview timeline is not movies or the old landmarks", /theater|movie|film|hits theaters|Ice Age|Zootopia|Spider-Man|Akashi|Taipei 101|Marina Bay|Shard|Hong Kong-Zhuhai/i.test(JSON.stringify(set.history)), false);
t("preview timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("preview Spotlight 1 stays Lamine Yamal", [set.sports[0].type, set.sports[0].options[set.sports[0].a], set.sports[0].q].join(" | "), "mc | Lamine Yamal | Which Spanish teenager was named Young Player of the Tournament at Euro 2024?");
t("preview Spotlight 2 matches actors to harder characters", [set.sports[1].type, set.sports[1].left.join(" | "), set.sports[1].right[set.sports[1].pairs[0]], set.sports[1].right[set.sports[1].pairs[1]], set.sports[1].right[set.sports[1].pairs[2]], set.sports[1].right[set.sports[1].pairs[3]]].join(" || "), "match || Cillian Murphy | Florence Pugh | Saoirse Ronan | Jon Hamm || Thomas Shelby || Yelena Belova || Lady Bird || Don Draper");
t("preview Spotlight 3 is a Michael Jackson multi-select", [set.sports[2].type, set.sports[2].q, set.sports[2].options.join(" | "), set.sports[2].answers.join(","), set.sports[2].answers.map(i => set.sports[2].options[i]).join(" | ")].join(" || "), "multi || Tap all the Michael Jackson songs. || Billie Jean | Like a Prayer | Beat It | Purple Rain | Thriller | Sweet Child O' Mine | Smooth Criminal || 0,2,4,6 || Billie Jean | Beat It | Thriller | Smooth Criminal");
t("preview Spotlight has three distinct styles and no reveal", set.sports.map(q => q.type).join(","), "mc,match,multi");
t("preview Spotlight 3 has no clue ladder", set.sports[2].clues == null && set.sports[2].answer == null, true);
t("preview Word Nerd keeps SAND, KEY, STAR and COUNT and uses BACK and RAIN", [set.wordGame.id, set.wordBridge.map(w => w.join("-")).join(",")].join(" | "), "bridge | SAND-WEIGHT-PAPER,KEY-GAME-BOARD-WORD,STAR-BOWL-FISH,COUNT-TOWN-DOWN,BACK-STICK-YARD,RAIN-TIE-BOW");
t("preview Word Bridge answers are six distinct words", (() => { const answers = set.wordBridge.map(w => w[2]); return [answers.join(","), new Set(answers).size].join(" | "); })(), "PAPER,BOARD,FISH,DOWN,YARD,BOW | 6");
t("Thursday KEY GAME also lists WORD as an accepted alternate", [live.BCDaily.getDailySet(D).wordBridge[1].join("-"), set.wordBridge[1][3], previewEs.BCDaily.getDailySet(D).wordBridge[1].join("-"), liveEs.BCDaily.getDailySet(D).wordBridge[1].join("-")].join(" | "), "KEY-GAME-BOARD-WORD | WORD | KEY-GAME-BOARD-WORD | KEY-GAME-BOARD-WORD");
t("preview Think Fast is Memory Match alone, 1,000, with no riddle, sequence, guesstimate or Reaction Tap", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.ThinkRiddle.gamePts(D), preview.MemoryMatch.on(D), preview.MemoryMatch.dayPlan(D).cap, preview.MemoryMatch.scoreOf(8, 0, 0, true, 1000, D), preview.ReactionTap.on(D), preview.RuleBreaker.on(D), preview.CrowdGuess.on(D), preview.EagleEye.on(D)].join(" | "), "false |  | 1000 | true | 1000 | 1000 | false | false | false | false");
t("preview draft has no candle riddle", /candle|tall when I'm young/i.test(JSON.stringify(preview.DRAFT_DEC24)), false);
t("preview Spotlight has no Which came first", set.sports.some(q => /which came first/i.test(q.q || q.prompt || "")), false);
t("preview does not reuse Hozier, Gary Oldman, or the animated-movie timeline", /Hozier|Gary Oldman|Family animated hits/i.test(JSON.stringify(set)), false);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and Word Bridge", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[1].left[3], setEs.sports[2].q, setEs.sports[2].type, setEs.sports[2].answers.join(","), setEs.wordBridge[2].join("-"), previewEs.ThinkRiddle.on(D)].join(" | "), "La Torre inclinada de Pisa, Pisa, Italia | Petra, Jordania | Famosos snacks y bebidas salen a la venta | ¿Qué adolescente español fue nombrado Mejor Jugador Joven del torneo en la Eurocopa 2024? | Jon Hamm | Toca todas las canciones de Michael Jackson. | multi | 0,2,4,6 | STAR-BOWL-FISH | false");
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "43.723 | 35.4444 | 1928,1930,1941,1968,1987");
t("Spanish live Thursday serves the locked pins, theme, and Michael Jackson prompt", [liveEs.BCDaily.getDailySet(D).worldRush.pins[0].name, liveEs.BCDaily.getDailySet(D).worldRush.pins[1].name, liveEs.BCDaily.getDailySet(D).history.theme, liveEs.BCDaily.getDailySet(D).sports[2].q, liveEs.ThinkRiddle.on(D), liveEs.MemoryMatch.on(D)].join(" | "), "La Torre inclinada de Pisa, Pisa, Italia | Petra, Jordania | Famosos snacks y bebidas salen a la venta | Toca todas las canciones de Michael Jackson. | false | true");
t("Spanish live Wednesday stays the locked Alhambra pin", liveEs.BCDaily.getDailySet("2026-12-23").worldRush.pins[0].name, "La Alhambra, Granada, España");

t("multi-select partial credit is out of the 4 correct songs", (() => {
  const score = preview.BCMulti.score;
  const answers = set.sports[2].answers;
  const pts = selected => score(selected, answers, 7, 400).pts;
  return [
    pts([]),
    pts([0]),
    pts([0, 2]),
    pts([0, 2, 4]),
    pts([0, 2, 4, 6]),
    pts([0, 2, 4, 1]),
    pts([0, 2, 1]),
    pts([0, 1, 2, 3, 4, 5, 6]),
    pts([1, 3, 5])
  ].join(" | ");
})(), "0 | 100 | 200 | 300 | 400 | 200 | 100 | 0 | 0");
t("multi-select result label counts hits out of 4, never out of 7", (() => {
  const score = preview.BCMulti.score;
  const message = preview.BCMulti.message;
  const answers = set.sports[2].answers;
  const label = selected => {
    const scored = score(selected, answers, 7, 400);
    return message(scored, scored.pts, false);
  };
  return [label([0, 2, 4, 6]), label([0, 2]), label([0, 2, 1]), label([]), label([0, 1, 2, 3, 4, 5, 6])].join(" | ");
})(), "Correct! +400 | 2/4 → +200 | 2/4 · 1 wrong → +100 | 0/4 → +0 | 4/4 · 3 wrong → +0");
t("multi-select options include a checkbox square that fills when selected", (() => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
  return app.includes('class: "multi-box"') && css.includes(".opt.multi-on .multi-box{background:var(--navy)") && css.includes('.opt.multi-on .multi-box::after{content:"✓"}') && css.includes("background:#FFF4C8");
})(), true);
t("Spanish multi-select result strings are present", (() => {
  const src = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
  return src.includes('"{0}/{1} → +{2}": "{0}/{1} → +{2}"') && src.includes('"{0}/{1} · 1 wrong → +{2}": "{0}/{1} · 1 incorrecta → +{2}"') && src.includes('"{0}/{1} · {2} wrong → +{3}": "{0}/{1} · {2} incorrectas → +{3}"') && src.includes('"Missed": "Faltó"') && /multi-miss/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")) && /#FFF4D6/.test(fs.readFileSync(path.join(root, "style.css"), "utf8"));
})(), true);
t("Spotlight multi-select is wired and existing types stay in the sports player", (() => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  return app.includes('t === "multi") multiQuestion') && app.includes('t === "order") orderQuestion') && app.includes('t === "match") matchQuestion') && app.includes('t === "mc") mcQuestion') && app.includes('q.type === "reveal"');
})(), true);
t("no-photo Spotlight questions omit the placeholder picture card, icon/question mark, and black line", (() => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
  const multi = app.slice(app.indexOf("function multiQuestion"), app.indexOf("function bracketQuestion"));
  const match = app.slice(app.indexOf("function matchQuestion"), app.indexOf("function playNewType"));
  const order = app.slice(app.indexOf("function orderQuestion"), app.indexOf("function multiQuestion"));
  const reveal = app.slice(app.indexOf("function revealQuestion"), app.indexOf("function sliderQuestion"));
  const mc = app.slice(app.indexOf("function mcQuestion"), app.indexOf("function mcQuestion") + 700);
  const text = app.slice(app.indexOf("function textQuestion"), app.indexOf("function textQuestion") + 500);
  return set.sports.every(q => !q.img)
    && /decoVisual/.test(app)
    && /function multiQuestion[\s\S]*decoVisual\(q\.visual\)/.test(app)
    && !/function multiQuestion[\s\S]{0,500}if \(q\.visual\) body\.append\(h\("div", \{ class: "visual" \}, q\.visual\)\)/.test(app)
    && /spotPromptClass\(q, true\)/.test(multi)
    && /spotPromptClass\(q, true\)/.test(match)
    && /spotPromptClass\(q, true\)/.test(order)
    && /spotPromptClass\(q\)/.test(reveal)
    && /inSpotlight\(\) && !visual/.test(mc)
    && /inSpotlight\(\) && !visual/.test(text)
    && /body\.in-game \.prompt\.nopic-q/.test(css);
})(), true);

t("admin.html serves the Thursday draft without a preview query and without a riddle", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.on(D), admin.MemoryMatch.on(D), admin.ReactionTap.on(D)].join(" | "), "Leaning Tower of Pisa, Pisa, Italy | false | true | false");
t("index loads the Thursday draft after the Wednesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec24.js?v=dec24i") && index.includes("content.js?v=dec31b") && index.includes("app.js?v=dec31b") && index.includes("style.css?v=dec30a") && index.includes("i18n.js?v=dec31b") && index.indexOf("draft-dec24.js") > index.indexOf("draft-dec23.js") && index.indexOf("draft-dec24.js") < index.indexOf("app.js?");
})(), true);
t("Wednesday draft file is unchanged in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec23.js?v=dec23d"), true);
t("Wednesday live pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-23"\] = \{"worldRush":89,"history":90,"sports":88,"wordFlip":16\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("live Thursday opens Memory Match on its directions card, like Dec 17", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Thursday draft is marked approved", preview.DRAFT_DEC24.approved, true);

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
t("live Thursday pin lock is in content.js", /DAY_OVERRIDES\["2026-12-24"\] = \{"worldRush":90,"history":91,"sports":89,"wordBridge":17\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

if (fail) process.exitCode = 1;
console.log("dec24.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
