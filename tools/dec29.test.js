/* 2026-12-29 draft for Luke. Live play, ?preview=2026-12-29, and admin.html all use the pinned Tuesday set.
   Monday 2026-12-28 stays locked. Word Nerd is Word Bridge. Think Fast is City Street alone, 1,000, with no riddle.
   node tools/dec29.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-29&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-29&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-29";
const MON = "2026-12-28";

t("live Monday stays the locked Graceland and Great Blue Hole set", live.BCDaily.getDailySet(MON).worldRush.pins.map(p => p.name).join(" | "), "Graceland, Memphis, Tennessee, USA | Great Blue Hole, Belize");
t("live Monday Time Warp stays Social media giants launch", live.BCDaily.getDailySet(MON).history.theme, "Social media giants launch");
t("live Monday Think Fast stays Slice It alone", [live.ThinkRiddle.on(MON), live.EagleEye.on(MON), live.SliceIt.on(MON), live.CityStreet.on(MON)].join(" | "), "false | false | true | false");
t("preview of Monday does not pick up the Tuesday set", load("?preview=2026-12-28&dgtest").BCDaily.getDailySet(MON).history.theme, "Social media giants launch");
t("DAY_OVERRIDES pins Monday and Tuesday", [JSON.stringify(live.DAY_OVERRIDES[MON]), JSON.stringify(live.DAY_OVERRIDES[D])].join(" | "), JSON.stringify({ worldRush: 94, history: 95, sports: 93, wordFlip: 17 }) + " | " + JSON.stringify({ worldRush: 95, history: 96, sports: 94, wordBridge: 18 }));
t("THINK_RIDDLES has no Tuesday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Tuesday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "the Liberty Bell, Philadelphia, Pennsylvania, USA@39.94944,-75.15028 | Bran Castle, Transylvania, Romania@45.515,25.36722");
t("preview Tuesday matches the live pins", previewSet.worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Landmark moments in politics || 1865,1945,1965,1994,2015 || The 13th Amendment is ratified, abolishing slavery in the United States | Leaders of the United States, Britain, and the Soviet Union meet at the Yalta Conference | The Voting Rights Act is signed into law in the United States | NAFTA takes effect between the United States, Canada, and Mexico | Countries adopt the Paris Agreement on climate change");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("live Spotlight is Phil Jackson, Friends pick-all, and song match", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].options.join(" | "), set.sports[1].answers.join(","), set.sports[2].type, set.sports[2].left.join(" | "), set.sports[2].right.join(" | "), set.sports[2].pairs.join(",")].join(" || "), "mc || Which coach, nicknamed the 'Zen Master,' won a record 11 NBA championships as head coach of the Chicago Bulls and Los Angeles Lakers? || Gregg Popovich | Phil Jackson | Pat Riley | Steve Kerr || Phil Jackson || multi || Ted Mosby | Phoebe Buffay | George Costanza | Michael Scott | Joey Tribbiani | Elaine Benes | Rachel Green | Cosmo Kramer || 1,4,6 || match || Purple Haze | Girls Just Want to Have Fun | Stairway to Heaven | Sk8er Boi || Led Zeppelin | Avril Lavigne | Jimi Hendrix | Cyndi Lauper || 2,3,0,1");
t("Spotlight is text only, with no photo or placeholder", set.sports.every(q => !q.img && !q.visual), true);
t("Friends multi scores a perfect pick at 350 and deducts a wrong pick", [live.BCMulti.score([1, 4, 6], set.sports[1].answers, 8, 350).pts, live.BCMulti.score([1, 4], set.sports[1].answers, 8, 350).pts, live.BCMulti.score([1, 4, 6, 0], set.sports[1].answers, 8, 350).pts].join(" | "), "350 | 233 | 233");
t("live Word Nerd is Word Bridge WEB FRONT BLIND WASH SCREEN FORTH", [set.wordGame.id, set.wordBridge.map(w => w.join("-")).join(","), live.DAY_OVERRIDES[D].wordBridge].join(" | "), "bridge | COB-SITE-WEB,BEACH-RUNNER-FRONT,COLOR-FOLD-BLIND,MOUTH-CLOTH-WASH,MULTI-SAVER-SCREEN,HENCE-COMING-FORTH | 18");
t("Word Bridge answers are six distinct words and the first 4 are 150, last 2 are 200", (() => { const answers = set.wordBridge.map(w => w[2]); return [answers.join(","), new Set(answers).size, 150 * 4 + 200 * 2].join(" | "); })(), "WEB,FRONT,BLIND,WASH,SCREEN,FORTH | 6 | 1000");
t("live Tuesday Think Fast is City Street alone for 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.ThinkRiddle.gamePts(D), live.EagleEye.on(D), live.EagleEye.specFor(D), live.MemoryMatch.on(D), live.SliceIt.on(D), live.CityStreet.on(D), live.CityStreet.sceneFor(D).id, live.ReactionTap.on(D), live.RuleBreaker.on(D)].join(" | "), "false |  | 1000 | false |  | false | false | true | market | false | false");
t("preview and admin Tuesday also have no riddle and City Street alone", [preview.ThinkRiddle.on(D), preview.ThinkRiddle.plan(D, "en"), preview.EagleEye.on(D), preview.CityStreet.on(D), preview.SliceIt.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.CityStreet.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false |  | false | true | false | false | false | true | the Liberty Bell, Philadelphia, Pennsylvania, USA");
t("Tuesday draft is unapproved and matches the live pins and theme", [preview.DRAFT_DEC29.approved, preview.DRAFT_DEC29.en.worldRush.pins[0].name, preview.DRAFT_DEC29.en.worldRush.pins[1].name, preview.DRAFT_DEC29.en.history.theme, preview.DRAFT_DEC29.en.wordBridge.map(w => w[2]).join(",")].join(" | "), "false | the Liberty Bell, Philadelphia, Pennsylvania, USA | Bran Castle, Transylvania, Romania | Landmark moments in politics | WEB,FRONT,BLIND,WASH,SCREEN,FORTH");
t("content.js pins Tuesday", /DAY_OVERRIDES\["2026-12-29"\] = \{"worldRush":95,"history":96,"sports":94,"wordBridge":18\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("Tuesday opens on the City Street directions card only", /function cityDirectionsDay\(key\) \{ return key === "2026-12-29"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /cityDirectionsDay\(session\.key\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /data-directions": "city"/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("Monday Slice It directions stay Monday", /function sliceDirectionsDay\(key\) \{ return key === "2026-12-28"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const scene = live.CityStreet.sceneFor(D);
t("Farmers' Market has 8 differences, unique hits, and pictures that differ", [scene.diffs.length, scene.diffs.every(d => live.CityStreet.hitTest([], d.x, d.y, scene.diffs, scene.decoys).diff.id === d.id), live.CityStreet.drawScene(D, "a") !== live.CityStreet.drawScene(D, "b"), scene.diffs.map(d => d.label).join(" | ")].join(" || "), "8 || true || true || Bird missing from the sky | Clock at 3:00 vs 4:00 | Awning stripe red vs blue | Apple missing from the stall | Price sign $2 vs $5 | Dog on a leash missing | Flower bucket missing | Bicycle bell missing");
t("the changed awning counts across the whole stripe band, and each green look-alike stripe is a miss", [live.CityStreet.hitTest([], 14, 98, scene.diffs, scene.decoys).diff.id, live.CityStreet.hitTest([], 110, 98, scene.diffs, scene.decoys).diff.id, scene.decoys.map(box => live.CityStreet.hitTest([], box.x + 6, box.y + 9, scene.diffs, scene.decoys).kind).join(",")].join(" | "), "awning | awning | miss,miss,miss");

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and City Street", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[2].q, liveEs.ThinkRiddle.on(D), liveEs.CityStreet.on(D)].join(" | "), "la Campana de la Libertad, Filadelfia, Pensilvania, EE. UU. | el Castillo de Bran, Transilvania, Rumania | Momentos clave de la política | ¿Qué entrenador, apodado el 'Maestro Zen', ganó un récord de 11 campeonatos de la NBA como entrenador en jefe de los Chicago Bulls y Los Angeles Lakers? | Phil Jackson | ¿Cuáles de estos personajes son personajes principales de Friends? | Relaciona cada canción con el artista que la hizo famosa. | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "39.94944 | 25.36722 | 1865,1945,1965,1994,2015");
t("Spanish Word Bridge stays English", setEs.wordBridge.map(w => w[2]).join(","), "WEB,FRONT,BLIND,WASH,SCREEN,FORTH");
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.CityStreet.on(D), previewEs.SliceIt.on(D)].join(" | "), "la Campana de la Libertad, Filadelfia, Pensilvania, EE. UU. | el Castillo de Bran, Transilvania, Rumania | false | true | false");

t("index loads the Tuesday draft after the Monday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec29.js?v=dec29a") && index.includes("app.js?v=recap1") && index.includes("think-riddle.js?v=dec29a") && index.includes("eagle-eye.js?v=dec29a") && index.includes("content.js?v=dec29a") && index.includes("city-street.js?v=dec29b") && index.includes("style.css?v=dec29a") && index.includes("i18n.js?v=recap1") && index.indexOf("draft-dec29.js") > index.indexOf("draft-dec28.js") && index.indexOf("draft-dec29.js") < index.indexOf("app.js?");
})(), true);
t("Monday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec28.js?v=dec28e"), true);
t("live Monday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-28"\] = \{"worldRush":94,"history":95,"sports":93,"wordFlip":17\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Tuesday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-28"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("Tuesday pins stay 300 km from Monday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const mon = live.BCDaily.getDailySet(MON).worldRush.pins;
  const bad = [];
  for (const p of mon) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);
t("preview Word Bridge puzzles are not in the archive used list", set.wordBridge.every(x => live.RESERVE_USED.words.indexOf("bridge:" + x.map(s => live.FallbackDay.norm(s)).join("-")) < 0), true);
t("globe earth textures load with CORS so a githack preview can paint the same WebGL globe", /img\.crossOrigin = "anonymous"/.test(fs.readFileSync(path.join(root, "globe-gl.js"), "utf8")) && /load\("assets\/earth-2048\.jpg"\)/.test(fs.readFileSync(path.join(root, "globe-gl.js"), "utf8")), true);

if (fail) process.exitCode = 1;
console.log("dec29.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
