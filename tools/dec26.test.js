/* 2026-12-26 DRAFT, not approved by Luke. ?preview=2026-12-26 and admin.html overlay the draft.
   Live play stays on the fallback day, and Friday 2026-12-25 stays locked.
   Word Nerd is Imposter. Think Fast is Track the Dot alone, 1,000, with no riddle.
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
t("live Saturday is not pinned and still uses the fallback Taj Mahal set", [live.DAY_OVERRIDES[D] == null, live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), live.ThinkRiddle.plan(D, "en").riddle.q].join(" | "), "true | Taj Mahal, India | Dubrovnik, Croatia | The more of me there is, the less you see. What am I?");
t("preview of Friday does not pick up the Saturday draft", load("?preview=2026-12-25&dgtest").BCDaily.getDailySet(FRI).history.theme, "Christmas favorites arrive");
t("DAY_OVERRIDES still pins Friday and does not pin Saturday", [JSON.stringify(live.DAY_OVERRIDES[FRI]), live.DAY_OVERRIDES[D] == null].join(" | "), JSON.stringify({ worldRush: 91, history: 92, sports: 90, connections: 19 }) + " | true");
t("THINK_RIDDLES still has no Saturday live entry", live.THINK_RIDDLES[D] == null, true);

const set = preview.BCDaily.getDailySet(D);
t("preview Saturday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Mount Kilimanjaro, Tanzania@-3.0674,37.3556 | Giant's Causeway, Northern Ireland@55.2408,-6.5116");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Landmark albums hit record stores || 1969,1977,1984,2000,2011 || The Beatles release Abbey Road | Fleetwood Mac release Rumours | Prince releases Purple Rain | Eminem releases The Marshall Mathers LP | Adele releases 21");
t("preview Time Warp scores a perfect stored order at 1,000", preview.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("preview timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("preview Time Warp is not movies", /hits theaters|premieres on TV|Christmas Vacation|Polar Express/i.test(set.history.theme + " " + set.history.events.map(e => e[1]).join(" ")), false);
t("Baby One More Time stays off this timeline because Dec 5 already used it", /Baby One More Time|Pearl Jam|Nevermind/i.test(set.history.events.map(e => e[1]).join(" ")), false);
t("preview Spotlight is Peyton Manning multiple choice, a movie-character match, and Rihanna", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].left.join(","), set.sports[2].type, set.sports[2].answer].join(" || "), "mc || Which NFL quarterback was the first to win a Super Bowl as a starter with two different franchises? || Tom Brady | Peyton Manning | Joe Montana | Brett Favre || Peyton Manning || match || Keanu Reeves,Christian Bale,Uma Thurman,Jodie Foster || reveal || Rihanna");
t("preview Spotlight has one reveal only, and no Which came first", [set.sports.filter(q => q.type === "reveal").length, set.sports.some(q => /which came first/i.test(q.q || q.prompt || ""))].join(" | "), "1 | false");
t("preview Spotlight has no real photo, so no picture card is required", set.sports.every(q => !q.img), true);
t("Rihanna clues never name Rihanna", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /\brihanna\b/i.test(s)), false);
t("actor match pairs are Neo, Patrick Bateman, Mia Wallace, and Clarice Starling", set.sports[1].left.map((name, i) => name + "=" + set.sports[1].right[set.sports[1].pairs[i]]).join(" | "), "Keanu Reeves=Neo | Christian Bale=Patrick Bateman | Uma Thurman=Mia Wallace | Jodie Foster=Clarice Starling");
t("actor and character names do not overlap", set.sports[1].left.every(name => set.sports[1].right.every(role => name.toLowerCase().indexOf(role.toLowerCase()) < 0 && role.toLowerCase().indexOf(name.toLowerCase()) < 0)), true);
t("preview Word Nerd is Imposter with 8 Which is NOT prompts", [set.wordGame.id, set.oddOneOut.length, set.oddOneOut.every(p => /^Which /.test(p.prompt) && /NOT/.test(p.prompt)), set.oddOneOut.map(p => p.words[p.odd]).join(" | ")].join(" || "), "odd || 8 || true || Nitrogen | Caribbean | Yellow | Twelfth Night | Winnipeg | Mars | Oboe | Panama");
t("preview Imposter does not reuse the Dec 11, Dec 16, or Dec 21 sets", /Risotto|Gravity|Taylor Swift|Nolan|Dickens|Security Council|fat-soluble|Hitchcock|NATO|Muses|euro/i.test(JSON.stringify(set.oddOneOut)), false);
t("Saturday preview Think Fast is Track the Dot alone for 1,000, with no riddle", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.EagleEye.on(D), preview.EagleEye.dayPlan(D).dotsOnly, preview.EagleEye.dayPlan(D).cap, preview.EagleEye.dayPlan(D).track.join("+"), preview.EagleEye.scoreTrack(2, 0, preview.EagleEye.playFor(D)), preview.EagleEye.scoreTrack(1, 0, preview.EagleEye.playFor(D)), preview.EagleEye.scoreTrack(0, 1, preview.EagleEye.playFor(D)), preview.MemoryMatch.on(D), preview.ReactionTap.on(D), preview.RuleBreaker.on(D)].join(" | "), "false |  | true | true | 1000 | 500+500 | 500 | 200 | 0 | false | false | false");
t("live Saturday still uses the fallback Track the Dot plan at 750, not the draft 1,000 plan", [live.ThinkRiddle.on(D), live.EagleEye.dayPlan(D).cap, live.EagleEye.dayPlan(D).track.join("+")].join(" | "), "true | 750 | 375+375");
t("preview draft does not reuse the darkness riddle, coin riddle, Dec 12 pins, or Reaction Tap", /more of me there is|head and a tail|Taj Mahal|Dubrovnik|Reaction Tap/i.test(JSON.stringify(preview.DRAFT_DEC26)), false);
t("Saturday preview opens on the Track the Dot directions card only", /function dotsDirectionsDay\(key\) \{/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /data-directions": "dots"/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /dotsDirectionsDay\(session\.key\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Saturday draft is marked unapproved", preview.DRAFT_DEC26.approved, false);
t("content.js does not pin Saturday", !/DAY_OVERRIDES\["2026-12-26"\]/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Friday Path Recall directions stay Friday-only", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("larger How to play cards stay in place", /\.howto-line\{[^}]*font-size:19px/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")) && /\.howto-card \.intro1__tag\{[^}]*clamp\(28px/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")), true);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight, and Imposter", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.history.events.map(e => e[1]).join(" | "), setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[1].left.join(","), setEs.sports[2].prompt, setEs.oddOneOut[0].prompt, previewEs.ThinkRiddle.on(D)].join(" | "), "Monte Kilimanjaro, Tanzania | La Calzada del Gigante, Irlanda del Norte | Álbumes históricos llegan a las tiendas | The Beatles lanzan Abbey Road | Fleetwood Mac lanza Rumours | Prince lanza Purple Rain | Eminem lanza The Marshall Mathers LP | Adele lanza 21 | ¿Qué quarterback de la NFL fue el primero en ganar un Super Bowl como titular con dos franquicias distintas? | Peyton Manning | Relaciona a cada actor con el personaje que interpreta. | Keanu Reeves,Christian Bale,Uma Thurman,Jodie Foster | Identifica a esta cantante por las pistas de su carrera. | ¿Cuál de estos NO es un gas noble? | false");
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "-3.0674 | -6.5116 | 1969,1977,1984,2000,2011");
t("Spanish Rihanna clues never name Rihanna", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /\brihanna\b/i.test(s)), false);
t("Spanish preview Track the Dot is alone for 1,000", [previewEs.EagleEye.dayPlan(D).cap, previewEs.EagleEye.dayPlan(D).dotsOnly, previewEs.EagleEye.firstHow(D, true).join(" ")].join(" | "), "1000 | true | Sigue los puntos naranjas. Tócalos cuando se detengan.");
t("Spanish live Friday stays Aberdeen", liveEs.BCDaily.getDailySet(FRI).worldRush.pins[0].name, "Aberdeen, Escocia");
t("Spanish live Saturday still uses the fallback darkness riddle", liveEs.ThinkRiddle.plan(D, "es").riddle.q, "Cuanto más hay de mí, menos ves. ¿Qué soy?");

const A = preview.Answers;
const rih = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Rihanna answers: name and close misspellings", ["Rihanna", "rihanna", "Rihana", "Rhianna", "Rihanna Fenty"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], rih)), [true, true, true, true, true]);
t("Rihanna rejects Beyonce and Fenty Beauty", ["Beyonce", "Fenty Beauty", "Nicki Minaj"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], rih)), [false, false, false]);

t("admin.html serves the Saturday draft without a preview query and without a riddle", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.EagleEye.dayPlan(D).dotsOnly, admin.EagleEye.dayPlan(D).cap, admin.ReactionTap.on(D)].join(" | "), "Mount Kilimanjaro, Tanzania | false | true | true | 1000 | false");
t("index loads the Saturday draft after the Friday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec26.js?v=dec26c") && index.includes("app.js?v=dec26b") && index.includes("think-riddle.js?v=dec26b") && index.includes("eagle-eye.js?v=dec26b") && index.includes("style.css?v=dec25g") && index.indexOf("draft-dec26.js") > index.indexOf("draft-dec25.js") && index.indexOf("draft-dec26.js") < index.indexOf("app.js?");
})(), true);
t("Friday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec25.js?v=dec25o"), true);
t("live Friday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-25"\] = \{"worldRush":91,"history":92,"sports":90,"connections":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Saturday pins stay 25 km from previously used pins", (() => {
  const hav = preview.FallbackDay.hav;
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
t("preview timeline events are not in the archive used list", set.history.events.every(e => {
  const key = preview.FallbackDay.norm(e[1]);
  return live.RESERVE_USED.events.indexOf(key) < 0 && live.RESERVE_USED.events.indexOf(e[2] + "|" + key.slice(0, 18)) < 0;
}), true);
t("preview Imposter word sets were not used on an earlier live Imposter day", (() => {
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
t("preview does not reuse the Dec 25 fallback sports or space timeline", /Tony Romo|Parks and Recreation|Modern space milestones|Curiosity rover/i.test(JSON.stringify(set)), false);

if (fail) process.exitCode = 1;
console.log("dec26.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
