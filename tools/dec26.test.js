/* 2026-12-26 locked by Luke. Live play, ?preview=2026-12-26, and admin.html all use the pinned Saturday set.
   Friday 2026-12-25 stays locked. Word Nerd is Imposter. Think Fast is Reaction Tap alone, 1,000, with no riddle.
   node tools/dec26.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-26&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-26&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-26";
const FRI = "2026-12-25";

t("live Friday stays the locked Aberdeen and Alexandria set", live.BCDaily.getDailySet(FRI).worldRush.pins.map(p => p.name).join(" | "), "Aberdeen, Scotland | Alexandria, Egypt");
t("live Friday Time Warp stays Christmas favorites arrive", live.BCDaily.getDailySet(FRI).history.theme, "Christmas favorites arrive");
t("live Friday Think Fast stays Path Recall alone", [live.ThinkRiddle.on(FRI), live.EagleEye.on(FRI), live.EagleEye.soloPath(FRI), live.MemoryMatch.on(FRI), live.ReactionTap.on(FRI)].join(" | "), "false | true | true | false | false");
t("preview of Friday does not pick up the Saturday set", load("?preview=2026-12-25&dgtest").BCDaily.getDailySet(FRI).history.theme, "Christmas favorites arrive");
t("DAY_OVERRIDES pins Friday and Saturday", [JSON.stringify(live.DAY_OVERRIDES[FRI]), JSON.stringify(live.DAY_OVERRIDES[D])].join(" | "), JSON.stringify({ worldRush: 91, history: 92, sports: 90, connections: 19 }) + " | " + JSON.stringify({ worldRush: 92, history: 93, sports: 91, oddOneOut: 18 }));
t("THINK_RIDDLES has no Saturday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Saturday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Mount Kilimanjaro, Tanzania@-3.0674,37.3556 | Giant's Causeway, Northern Ireland@55.2408,-6.5116");
t("preview Saturday matches the live pins", previewSet.worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Landmark albums hit record stores || 1969,1977,1984,2000,2011 || The Beatles release Abbey Road | Fleetwood Mac release Rumours | Prince releases Purple Rain | Eminem releases The Marshall Mathers LP | Adele releases 21");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Baby One More Time stays off this timeline because Dec 5 already used it", /Baby One More Time|Pearl Jam|Nevermind/i.test(set.history.events.map(e => e[1]).join(" ")), false);
t("live Spotlight is Peyton Manning multiple choice, a movie-character match, and Rihanna", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].left.join(","), set.sports[2].type, set.sports[2].answer].join(" || "), "mc || Which NFL quarterback was the first to win a Super Bowl as a starter with two different franchises? || Tom Brady | Peyton Manning | Joe Montana | Brett Favre || Peyton Manning || match || Keanu Reeves,Christian Bale,Uma Thurman,Jodie Foster || reveal || Rihanna");
t("live Spotlight has one reveal only, and no Which came first", [set.sports.filter(q => q.type === "reveal").length, set.sports.some(q => /which came first/i.test(q.q || q.prompt || ""))].join(" | "), "1 | false");
t("Rihanna clues never name Rihanna", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /\brihanna\b/i.test(s)), false);
t("actor match pairs are Neo, Patrick Bateman, Mia Wallace, and Clarice Starling", set.sports[1].left.map((name, i) => name + "=" + set.sports[1].right[set.sports[1].pairs[i]]).join(" | "), "Keanu Reeves=Neo | Christian Bale=Patrick Bateman | Uma Thurman=Mia Wallace | Jodie Foster=Clarice Starling");
t("live Word Nerd is Imposter with 8 Which is NOT prompts", [set.wordGame.id, set.oddOneOut.length, set.oddOneOut.every(p => /^Which /.test(p.prompt) && /NOT/.test(p.prompt)), set.oddOneOut.map(p => p.words[p.odd]).join(" | ")].join(" || "), "odd || 8 || true || Nitrogen | Caribbean | Yellow | Twelfth Night | Winnipeg | Mars | Oboe | Panama");
t("live Imposter does not reuse the Dec 11, Dec 16, or Dec 21 sets", /Risotto|Gravity|Taylor Swift|Nolan|Dickens|Security Council|fat-soluble|Hitchcock|NATO|Muses|euro/i.test(JSON.stringify(set.oddOneOut)), false);
t("live Saturday Think Fast is Reaction Tap alone for 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.EagleEye.dayPlan(D), live.MemoryMatch.on(D), live.ReactionTap.on(D), live.ReactionTap.DAY_TIMING[D], live.ReactionTap.dayPlan(D).cap, live.ReactionTap.driftOn(D), live.RuleBreaker.on(D)].join(" | "), "false |  | false |  | false | true | standard | 1000 | false | false");
t("preview and admin Saturday also have no riddle and no Track the Dot", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.EagleEye.on(D), preview.ReactionTap.on(D), preview.ReactionTap.dayPlan(D).cap, admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.ReactionTap.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false |  | false | true | 1000 | false | false | true | Mount Kilimanjaro, Tanzania");
t("Saturday draft is marked approved and matches the live pins", [preview.DRAFT_DEC26.approved, preview.DRAFT_DEC26.en.worldRush.pins[0].name, preview.DRAFT_DEC26.en.history.theme].join(" | "), "true | Mount Kilimanjaro, Tanzania | Landmark albums hit record stores");
t("content.js pins Saturday", /DAY_OVERRIDES\["2026-12-26"\] = \{"worldRush":92,"history":93,"sports":91,"oddOneOut":18\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Saturday opens on the Reaction Tap directions card only", /function reactionDirectionsDay\(key\) \{ return key === "2026-12-18" \|\| key === "2026-12-26" \|\| key === "2027-01-02"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /data-directions": "tap"/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Friday Path Recall directions stay Friday-only", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25" || key === "2027-01-01"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("larger How to play cards stay in place", /\.howto-line\{[^}]*font-size:19px/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")) && /\.howto-card \.intro1__tag\{[^}]*clamp\(28px/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Imposter", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.history.events.map(e => e[1]).join(" | "), setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[1].left.join(","), setEs.sports[2].prompt, setEs.oddOneOut[0].prompt, liveEs.ThinkRiddle.on(D), liveEs.ReactionTap.on(D)].join(" | "), "Monte Kilimanjaro, Tanzania | La Calzada del Gigante, Irlanda del Norte | Álbumes históricos llegan a las tiendas | The Beatles lanzan Abbey Road | Fleetwood Mac lanza Rumours | Prince lanza Purple Rain | Eminem lanza The Marshall Mathers LP | Adele lanza 21 | ¿Qué quarterback de la NFL fue el primero en ganar un Super Bowl como titular con dos franquicias distintas? | Peyton Manning | Relaciona a cada actor con el personaje que interpreta. | Keanu Reeves,Christian Bale,Uma Thurman,Jodie Foster | Identifica a esta cantante por las pistas de su carrera. | ¿Cuál de estos NO es un gas noble? | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "-3.0674 | -6.5116 | 1969,1977,1984,2000,2011");
t("Spanish Rihanna clues never name Rihanna", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /\brihanna\b/i.test(s)), false);
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.ThinkRiddle.on(D), previewEs.EagleEye.on(D), previewEs.ReactionTap.on(D)].join(" | "), "Monte Kilimanjaro, Tanzania | false | false | true");
t("Spanish live Friday stays Aberdeen", liveEs.BCDaily.getDailySet(FRI).worldRush.pins[0].name, "Aberdeen, Escocia");

const A = live.Answers;
const rih = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Rihanna answers: name and close misspellings", ["Rihanna", "rihanna", "Rihana", "Rhianna", "Rihanna Fenty"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], rih)), [true, true, true, true, true]);
t("Rihanna rejects Beyonce and Fenty Beauty", ["Beyonce", "Fenty Beauty", "Nicki Minaj"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], rih)), [false, false, false]);

t("index loads the Saturday draft after the Friday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec26.js?v=dec26d") && index.includes("app.js?v=jan02a") && index.includes("think-riddle.js?v=jan02a") && index.includes("eagle-eye.js?v=jan02a") && index.includes("reaction-tap.js?v=jan02a") && index.includes("content.js?v=jan02a") && index.includes("style.css?v=dec30a") && index.indexOf("draft-dec26.js") > index.indexOf("draft-dec25.js") && index.indexOf("draft-dec26.js") < index.indexOf("app.js?");
})(), true);
t("Friday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec25.js?v=dec25o"), true);
t("live Friday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-25"\] = \{"worldRush":91,"history":92,"sports":90,"connections":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Saturday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-25"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  for (const item of live.RESERVE_BANK.worldRush || []) {
    for (const p of item.en.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return "reserve " + p.name;
    }
  }
  return "clear";
})(), "clear");
t("live timeline events are not in the archive used list", set.history.events.every(e => {
  const key = live.FallbackDay.norm(e[1]);
  return live.RESERVE_USED.events.indexOf(key) < 0 && live.RESERVE_USED.events.indexOf(e[2] + "|" + key.slice(0, 18)) < 0;
}), true);
t("live Imposter word sets were not used on an earlier live Imposter day", (() => {
  const used = new Set();
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-25"; d = addDays(d, 1)) {
    const day = live.BCDaily.getDailySet(d);
    if (!day.oddOneOut) continue;
    day.oddOneOut.forEach(p => used.add((p.words || []).map(w => String(w).toLowerCase()).sort().join("|")));
  }
  (live.RESERVE_BANK.word.odd.en || []).forEach(p => used.add((p.words || []).map(w => String(w).toLowerCase()).sort().join("|")));
  ((live.RESERVE_BANK.word2 && live.RESERVE_BANK.word2.odd && live.RESERVE_BANK.word2.odd.en) || []).forEach(p => used.add((p.words || []).map(w => String(w).toLowerCase()).sort().join("|")));
  return set.oddOneOut.map(p => p.words.map(w => String(w).toLowerCase()).sort().join("|")).filter(k => used.has(k));
})(), []);

if (fail) process.exitCode = 1;
console.log("dec26.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
