/* 2026-12-30 locked by Luke. Live play, ?preview=2026-12-30, and admin.html all use the pinned Wednesday set.
   Tuesday 2026-12-29 stays locked. Word Nerd is Clusters. Think Fast is Rule Breaker alone, 1,000, with no riddle.
   node tools/dec30.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "draft-dec30.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-30&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-30&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-30";
const TUE = "2026-12-29";

t("live Tuesday stays the locked Liberty Bell and Bran Castle set", live.BCDaily.getDailySet(TUE).worldRush.pins.map(p => p.name).join(" | "), "the Liberty Bell, Philadelphia, Pennsylvania, USA | Bran Castle, Transylvania, Romania");
t("live Tuesday Think Fast stays City Street alone", [live.ThinkRiddle.on(TUE), live.EagleEye.on(TUE), live.CityStreet.on(TUE), live.RuleBreaker.on(TUE)].join(" | "), "false | false | true | false");
t("preview of Tuesday does not pick up the Wednesday set", load("?preview=2026-12-29&dgtest").BCDaily.getDailySet(TUE).history.theme, "Landmark moments in politics");
t("DAY_OVERRIDES pins Wednesday World Rush, Time Warp, Spotlight, and Clusters", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 96, history: 97, sports: 95, connections: 20 }));
t("THINK_RIDDLES has no Wednesday entry", live.THINK_RIDDLES[D] == null, true);

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Wednesday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Lake Como, Lombardy, Italy@46,9.26667 | Tikal, the ancient Maya city in Guatemala@17.22194,-89.62361");
t("preview Wednesday matches the live pins", previewSet.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "));
t("admin Wednesday matches the live pins", admin.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years, theme, and pinned display order", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.show.join(","), set.history.show.map(i => set.history.events[i][1]).join(" | ")].join(" || "), "Famous books || 1883,1911,1941,1960,2003 || 1,4,2,0,3 || Frances Hodgson Burnett's The Secret Garden is first published as a book | Dan Brown's The Da Vinci Code is published | The first Curious George book, by H. A. Rey and Margret Rey, is published | Robert Louis Stevenson's Treasure Island is first published as a book | Dr. Seuss's Green Eggs and Ham is published");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("historyPlan keeps the pinned Wednesday display order", (live.DGScore.historyPlan(set.history)[0].show || []).join(","), "1,4,2,0,3");
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Spotlight is March Madness, Knives Out pick-all, and Ray Charles", [set.sports[0].type, set.sports[0].q, set.sports[0].answers[0], set.sports[1].type, set.sports[1].q, set.sports[1].options.join(" | "), set.sports[1].answers.join(","), set.sports[1].hint.en, set.sports[2].type, set.sports[2].answer, set.sports[2].clues.join(" | ")].join(" || "), "text || What two-word nickname is given to the NCAA's annual college basketball tournament, when fans fill out brackets? || march madness || multi || Which of these actors appeared in the 2019 movie Knives Out? || Chris Evans | Ryan Reynolds | Jamie Lee Curtis | Channing Tatum | Ana de Armas | Anna Kendrick || 0,2,4 || You can select more than one. Tap every actor that fits, then tap Submit. || reveal || Ray Charles || He helped pioneer soul music by combining gospel, blues, and jazz. | He lost his sight as a child and became known for wearing dark sunglasses. | His hits include \"Hit the Road Jack\" and \"Georgia on My Mind.\"");
t("Doctor Strange content is gone", !/Doctor Strange|Rachel McAdams|Tilda Swinton|Mads Mikkelsen/i.test(JSON.stringify(set.sports) + JSON.stringify(preview.DRAFT_DEC30)), true);
t("Spotlight has no photo, placeholder, icon, or question mark", set.sports.every(q => !q.img && !q.visual), true);
t("rejected Spotlight and Clusters copy is not in the Wednesday set", [/Yogi Berra|Breakfast at Tiffany|Audrey Hepburn|RELISH|HOODIE|FUTON/i.test(JSON.stringify(set.sports) + JSON.stringify(set.connections))], [false]);
t("Q2 partial credit: two correct and no wrong scores part of 350; one wrong deducts", [live.BCMulti.score([0, 2], set.sports[1].answers, 6, 350).pts, live.BCMulti.score([0, 2, 4], set.sports[1].answers, 6, 350).pts, live.BCMulti.score([0, 2, 1], set.sports[1].answers, 6, 350).pts].join(" | "), "233 | 350 | 117");
t("Word Nerd is 4 Clusters groups of 3 in the pinned tile order", [set.wordGame.id, set.connections.groups.length, set.connections.order.join(","), set.connections.groups.map(g => g.name + ":" + g.words.join("/")).join(" | "), set.connections.groups.map(g => g.pts).join("+")].join(" || "), "conn || 4 || SPOKE,WISH,METAL,CHAT,SADDLE,CHEEK,PATCH,SPEAK,BRAKE,JAW,FRAME,TALK || Add BONE to the end:CHEEK/JAW/WISH | Add WORK to the end:PATCH/FRAME/METAL | Parts of a bicycle:SADDLE/BRAKE/SPOKE | Ways to talk:TALK/CHAT/SPEAK || 250+250+250+250");
t("preview and live Wednesday content match, with no fallback ids", [JSON.stringify(previewSet.worldRush.pins) === JSON.stringify(set.worldRush.pins), previewSet.history.theme === set.history.theme, previewSet.sports[0].q === set.sports[0].q, previewSet.sports[1].q === set.sports[1].q, previewSet.connections.order.join() === set.connections.order.join(), !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid, !set.connections.__rid].join(" | "), "true | true | true | true | true | true | true | true | true");
t("live Wednesday Think Fast is Rule Breaker alone for 1,000, with no riddle or Path Recall", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.MemoryMatch.on(D), live.SliceIt.on(D), live.CityStreet.on(D), live.ReactionTap.on(D), live.RuleBreaker.on(D), live.RuleBreaker.plan(D, "en").slot1, live.RuleBreaker.plan(D, "en").rounds.map(r => r.pts).join("+")].join(" | "), "false |  | false | false | false | false | false | true | 1000 | 100+150+200+250+300");
t("preview and admin Wednesday also have no riddle and Rule Breaker alone", [preview.ThinkRiddle.on(D), preview.EagleEye.on(D), preview.RuleBreaker.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.RuleBreaker.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false | false | true | false | false | true | Lake Como, Lombardy, Italy");
t("Wednesday draft is approved and matches the locked set", [preview.DRAFT_DEC30.approved, preview.DRAFT_DEC30.pending == null, preview.DRAFT_DEC30.en.sports[1].q].join(" | "), "true | true | Which of these actors appeared in the 2019 movie Knives Out?");
t("Wednesday opens on the Rule Breaker directions card only", /ruleBreakerAloneDay\(session\.key\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /if \(ruleBreakerDay\(key\)\) return thinkFastRuleBreaker\(\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, Clusters, and Ray Charles clues", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[1].q, setEs.sports[1].hint.es, setEs.connections.groups.map(g => g.name).join(" | "), setEs.connections.groups[0].words.join(","), setEs.sports[2].answer, setEs.sports[2].clues[0], liveEs.ThinkRiddle.on(D), liveEs.RuleBreaker.on(D)].join(" | "), "el lago de Como, Lombardía, Italia | Tikal, la antigua ciudad maya en Guatemala | Libros famosos | ¿Qué apodo de dos palabras se le da al torneo anual de baloncesto universitario de la NCAA, cuando los aficionados llenan brackets? | ¿Cuáles de estos actores aparecieron en la película Knives Out de 2019? | Puedes elegir más de uno. Toca a cada actor que corresponda y luego toca Enviar. | Añade BONE al final | Añade WORK al final | Partes de una bicicleta | Formas de hablar | CHEEK,JAW,WISH | Ray Charles | Ayudó a crear la música soul al combinar gospel, blues y jazz. | false | true");
t("Spanish live keeps English pin coordinates, timeline years, and Clusters tile order", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join(), setEs.connections.order.join(",")].join(" | "), "46 | -89.62361 | 1883,1911,1941,1960,2003 | SPOKE,WISH,METAL,CHAT,SADDLE,CHEEK,PATCH,SPEAK,BRAKE,JAW,FRAME,TALK");
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.RuleBreaker.on(D)].join(" | "), "el lago de Como, Lombardía, Italia | Tikal, la antigua ciudad maya en Guatemala | false | true");

t("index loads the Wednesday draft after the Tuesday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec30.js?v=dec30b") && index.includes("app.js?v=snap1a") && index.includes("think-riddle.js?v=jan02a") && index.includes("eagle-eye.js?v=jan02a") && index.includes("content.js?v=jan02c") && index.includes("rule-breaker.js?v=dec30a") && index.includes("style.css?v=snap1a") && index.indexOf("draft-dec30.js") > index.indexOf("draft-dec29.js") && index.indexOf("draft-dec30.js") < index.indexOf("app.js?");
})(), true);
t("Tuesday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec29.js?v=dec29b"), true);
t("live Tuesday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-29"\] = \{"worldRush":95,"history":96,"sports":94,"wordBridge":18\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Wednesday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-29"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  return "clear";
})(), "clear");
t("Wednesday pins stay 300 km from Tuesday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const tue = live.BCDaily.getDailySet(TUE).worldRush.pins;
  const bad = [];
  for (const p of tue) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);

if (fail) process.exitCode = 1;
console.log("dec30.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
