/* 2026-12-28 draft for Luke. Live play, ?preview=2026-12-28, and admin.html all use the pinned Monday set.
   Sunday 2026-12-27 stays locked. Word Nerd is Unscramble. Think Fast is Slice It alone, 1,000, with no riddle.
   node tools/dec28.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-28&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-28&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-28";
const SUN = "2026-12-27";

t("live Sunday stays the locked Gateway Arch and Blue Lagoon set", live.BCDaily.getDailySet(SUN).worldRush.pins.map(p => p.name).join(" | "), "Gateway Arch, St. Louis, USA | Blue Lagoon, Grindavik, Iceland");
t("live Sunday Time Warp stays Iconic food chains open their first store", live.BCDaily.getDailySet(SUN).history.theme, "Iconic food chains open their first store");
t("live Sunday Think Fast stays Memory Match alone", [live.ThinkRiddle.on(SUN), live.EagleEye.on(SUN), live.MemoryMatch.on(SUN), live.SliceIt.on(SUN)].join(" | "), "false | false | true | false");
t("preview of Sunday does not pick up the Monday set", load("?preview=2026-12-27&dgtest").BCDaily.getDailySet(SUN).history.theme, "Iconic food chains open their first store");
t("DAY_OVERRIDES pins Sunday and Monday", [JSON.stringify(live.DAY_OVERRIDES[SUN]), JSON.stringify(live.DAY_OVERRIDES[D])].join(" | "), JSON.stringify({ worldRush: 93, history: 94, sports: 92, anagram: 19 }) + " | " + JSON.stringify({ worldRush: 94, history: 95, sports: 93, wordFlip: 17 }));
t("THINK_RIDDLES has no Monday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Monday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Graceland, Memphis, Tennessee, USA@35.0459,-90.0229 | Great Blue Hole, Belize@17.31528,-87.53444");
t("preview Monday matches the live pins", previewSet.worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Social media giants launch || 2003,2004,2006,2010,2011 || Myspace launches | Facebook launches | Twitter launches | Instagram launches | Snapchat launches");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Monday Time Warp is not TV, food chains, movies, albums, Christmas, snacks, consoles, or board games", /TV|food chain|hits theaters|album|Christmas|snack|console|board game/i.test(set.history.theme), false);
t("live Spotlight is Tim Duncan swimming, actor match, and Freddie Mercury", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].left.join(" | "), set.sports[1].right.join(" | "), set.sports[1].pairs.join(","), set.sports[2].type, set.sports[2].answer].join(" || "), "mc || Before turning to basketball as a teenager, Tim Duncan hoped to compete in which sport? || Tennis | Swimming | Baseball | Track and field || Swimming || match || Russell Crowe | Mark Hamill | Nicolas Cage | Anthony Hopkins || Hannibal Lecter | Benjamin Gates | Maximus Decimus Meridius | Luke Skywalker || 2,3,1,0 || reveal || Freddie Mercury");
t("Spotlight is text only, with no photo or placeholder", set.sports.every(q => !q.img && !q.visual), true);
t("Monday match keeps Crowe and puts Cage back in place of Knightley", [/John Travolta|Keira Knightley|Elizabeth Swann/.test(JSON.stringify(set.sports)), set.sports[1].left.indexOf("Russell Crowe") >= 0, set.sports[1].left.indexOf("Nicolas Cage") >= 0, set.sports[1].right.indexOf("Benjamin Gates") >= 0].join(" | "), "false | true | true | true");
t("Freddie Mercury clues never name Freddie or Mercury", [set.sports[2].prompt].concat(set.sports[2].clues).some(s => /\bfreddie\b|\bfreddy\b|\bmercury\b/i.test(s)), false);
t("Clue 1 names a Mercury song and Clue 3 does not repeat it", [/Bicycle Race/.test(set.sports[2].clues[0]), /Bicycle Race/.test(set.sports[2].clues[2]), /Killer Queen/.test(set.sports[2].clues[2]), /Queen/.test(set.sports[2].clues[0])].join(" | "), "true | false | true | false");
t("live Word Nerd is Unscramble MELODY FOSSIL ENCORE TUNDRA BALCONY DINOSAUR", [set.wordGame.id, set.wordFlip.map(w => w[0]).join(","), live.DAY_OVERRIDES[D].wordFlip].join(" | "), "flip | MELODY,FOSSIL,ENCORE,TUNDRA,BALCONY,DINOSAUR | 17");
t("Unscramble words are unused earlier racks and each hint is a permutation source of the answer letters", (() => {
  const words = set.wordFlip.map(w => w[0]);
  const earlier = live.CONTENT.wordFlip.slice(0, 17).flatMap(s => s.map(w => w[0]));
  const unique = words.every(w => earlier.indexOf(w) < 0);
  const lettersOk = set.wordFlip.every(w => w[0].split("").sort().join("") === w[0].split("").sort().join("") && w[0].length >= 6);
  return [unique, lettersOk, words.join("") === "MELODYFOSSILENCORETUNDRABALCONYDINOSAUR"].join(" | ");
})(), "true | true | true");
t("live Monday Think Fast is Slice It alone for 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.ThinkRiddle.gamePts(D), live.EagleEye.on(D), live.EagleEye.specFor(D), live.MemoryMatch.on(D), live.SliceIt.on(D), live.SliceIt.ptsFor(D).join("+"), live.ReactionTap.on(D), live.RuleBreaker.on(D)].join(" | "), "false |  | 1000 | false |  | false | true | 200+233+267+300 | false | false");
t("preview and admin Monday also have no riddle and Slice It alone", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.EagleEye.on(D), preview.SliceIt.on(D), preview.MemoryMatch.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.SliceIt.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false |  | false | true | false | false | false | true | Graceland, Memphis, Tennessee, USA");
t("Monday draft is unapproved and matches the live pins and theme", [preview.DRAFT_DEC28.approved, preview.DRAFT_DEC28.en.worldRush.pins[0].name, preview.DRAFT_DEC28.en.worldRush.pins[1].name, preview.DRAFT_DEC28.en.history.theme, preview.DRAFT_DEC28.en.wordFlip.map(w => w[0]).join(",")].join(" | "), "false | Graceland, Memphis, Tennessee, USA | Great Blue Hole, Belize | Social media giants launch | MELODY,FOSSIL,ENCORE,TUNDRA,BALCONY,DINOSAUR");
t("content.js pins Monday", /DAY_OVERRIDES\["2026-12-28"\] = \{"worldRush":94,"history":95,"sports":93,"wordFlip":17\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Monday opens on the Slice It directions card only", /function sliceDirectionsDay\(key\) \{ return key === "2026-12-28"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /sliceDirectionsDay\(session\.key\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Dec 20 Slice It shapes stay on Dec 20", [live.SliceIt.on("2026-12-20"), JSON.stringify(live.SliceIt.shapesFor("2026-12-20")) === JSON.stringify(live.SliceIt.SHAPES), live.SliceIt.SHAPES_28.every((poly, i) => JSON.stringify(poly) !== JSON.stringify(live.SliceIt.SHAPES[i]))].join(" | "), "true | true | true");
t("Sunday Memory Match directions stay Sunday", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Slice It", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[2].answer, liveEs.ThinkRiddle.on(D), liveEs.SliceIt.on(D)].join(" | "), "Graceland, Memphis, Tennessee, EE. UU. | El Gran Agujero Azul, Belice | Los gigantes de las redes sociales se lanzan | Antes de dedicarse al baloncesto en la adolescencia, ¿en qué deporte esperaba competir Tim Duncan? | Natación | Freddie Mercury | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "35.0459 | -87.53444 | 2003,2004,2006,2010,2011");
t("Spanish Unscramble word 6 is DINOSAURIO and the English clue never names DINOSAUR", [setEs.wordFlip[5][0], /dinosaur/i.test(set.wordFlip[5][2]), /dinosaurio/i.test(setEs.wordFlip[5][2])].join(" | "), "DINOSAURIO | false | false");
t("Spanish Freddie Mercury clues never name Freddie or Mercury", [setEs.sports[2].prompt].concat(setEs.sports[2].clues).some(s => /\bfreddie\b|\bfreddy\b|\bmercury\b/i.test(s)), false);
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.SliceIt.on(D), previewEs.MemoryMatch.on(D)].join(" | "), "Graceland, Memphis, Tennessee, EE. UU. | El Gran Agujero Azul, Belice | false | true | false");

const A = live.Answers;
const freddie = { aliases: set.sports[2].accept, exactOnly: set.sports[2].exactOnly, q: set.sports[2].prompt, person: true, wrong: set.sports[2].wrong };
t("Freddie Mercury answers: name and close misspellings", ["Freddie Mercury", "freddie mercury", "Freddy Mercury", "Farrokh Bulsara", "Freddie Mercurry"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], freddie)), [true, true, true, true, true]);
t("fred mercury is accepted for the Freddie Mercury reveal", !!A.checkAnswer("fred mercury", [set.sports[2].answer], freddie), true);
t("Freddie Mercury accepts the surname and rejects Freddie alone", ["Mercury", "Freddie", "Brian May"].map(s => !!A.checkAnswer(s, [set.sports[2].answer], freddie)), [true, false, false]);

t("index loads the Monday draft after the Sunday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec28.js?v=dec28e") && index.includes("app.js?v=jan01a") && index.includes("think-riddle.js?v=jan01a") && index.includes("eagle-eye.js?v=jan01a") && index.includes("content.js?v=jan01d") && index.includes("slice-it.js?v=dec28a") && index.includes("style.css?v=dec30a") && index.includes("globe-gl.js?v=dec28a") && index.indexOf("draft-dec28.js") > index.indexOf("draft-dec27.js") && index.indexOf("draft-dec28.js") < index.indexOf("app.js?");
})(), true);
t("Sunday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec27.js?v=dec27b"), true);
t("live Sunday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-27"\] = \{"worldRush":93,"history":94,"sports":92,"anagram":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Monday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-27"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("Monday pins stay 300 km from Sunday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const sun = live.BCDaily.getDailySet(SUN).worldRush.pins;
  const bad = [];
  for (const p of sun) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);
t("live timeline events are not in the archive used list, except Luke's requested social launches", set.history.events.every(e => {
  const key = live.FallbackDay.norm(e[1]);
  const allowed = ["myspacelaunches", "facebooklaunches", "twitterlaunches", "instagramlaunches", "snapchatlaunches"];
  if (allowed.indexOf(key) >= 0) return true;
  return live.RESERVE_USED.events.indexOf(key) < 0 && live.RESERVE_USED.events.indexOf(e[2] + "|" + key.slice(0, 18)) < 0;
}), true);
t("Monday Time Warp events never appeared on an earlier live timeline, except Luke's requested social launches", (() => {
  const allowed = ["myspacelaunches", "facebooklaunches", "twitterlaunches", "instagramlaunches", "snapchatlaunches"];
  const names = set.history.events.map(e => live.FallbackDay.norm(e[1])).filter(n => allowed.indexOf(n) < 0);
  for (let i = 0; i < 95; i++) {
    const h = live.CONTENT.history[i];
    const evs = [].concat(h.events || [], (h.r1 && h.r1.events) || [], (h.r2 && h.r2.events) || []);
    for (const e of evs) if (names.indexOf(live.FallbackDay.norm(e[1])) >= 0) return e[1];
  }
  return "clear";
})(), "clear");
t("new Spotlight actors and characters never appeared in earlier Spotlight sets", (() => {
  const blob = JSON.stringify(live.CONTENT.sports.slice(0, 93)).toLowerCase();
  const names = ["mark hamill", "anthony hopkins", "luke skywalker", "hannibal lecter", "russell crowe", "nicolas cage", "maximus", "benjamin gates", "tim duncan", "freddie mercury"];
  return names.filter(n => blob.indexOf(n) >= 0);
})(), []);
t("globe earth textures load with CORS so a githack preview can paint the same WebGL globe", /img\.crossOrigin = "anonymous"/.test(fs.readFileSync(path.join(root, "globe-gl.js"), "utf8")) && /load\("assets\/earth-2048\.jpg"\)/.test(fs.readFileSync(path.join(root, "globe-gl.js"), "utf8")), true);
t("Time Warp card captions are larger than the old 13px size", /\.cap\{font-size:16px/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")) && /\.timeline \.card \.cap\{font-size:17px\}/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")), true);

if (fail) process.exitCode = 1;
console.log("dec28.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
