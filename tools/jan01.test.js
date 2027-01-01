/* 2027-01-01 draft for Luke. Live play, ?preview=2027-01-01, and admin.html all use the pinned Friday set.
   Thursday 2026-12-31 stays locked. Word Nerd is Anagram Rush CLOSET. Think Fast is Path Recall alone, 1,000, with no riddle.
   node tools/jan01.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "draft-dec26.js", "draft-dec27.js", "draft-dec28.js", "draft-dec29.js", "draft-dec30.js", "draft-dec31.js", "draft-jan01.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2027-01-01&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2027-01-01&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2027-01-01";
const THU = "2026-12-31";

t("live Thursday stays the locked Napa Valley and Ephesus set", live.BCDaily.getDailySet(THU).worldRush.pins.map(p => p.name).join(" | "), "Napa Valley, California, USA | Ephesus, Turkey");
t("live Thursday Think Fast stays Memory Match alone", [live.ThinkRiddle.on(THU), live.EagleEye.on(THU), live.MemoryMatch.on(THU)].join(" | "), "false | false | true");
t("preview of Thursday does not pick up the Friday set", load("?preview=2026-12-31&dgtest").BCDaily.getDailySet(THU).history.theme, "Party songs that filled the dance floor");
t("DAY_OVERRIDES pins Friday World Rush, Time Warp, Spotlight, and Anagram Rush", JSON.stringify(live.DAY_OVERRIDES[D]), JSON.stringify({ worldRush: 98, history: 99, sports: 97, anagram: 20 }));
t("THINK_RIDDLES has no Friday entry", live.THINK_RIDDLES[D] == null, true);
t("Word Nerd cycle: Dec 30 Clusters, Dec 31 Imposter, Jan 1 Anagram Rush", ["2026-12-30", "2026-12-31", D].map(d => live.BCDaily.getDailySet(d).wordGame.id).join(" | "), "conn | odd | anag");

const set = live.BCDaily.getDailySet(D);
const previewSet = preview.BCDaily.getDailySet(D);
t("live Friday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Walt Disney World, Florida, USA@28.41767,-81.58124 | Meteora, Greece@39.71667,21.63333");
t("preview Friday matches the live pins", previewSet.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "));
t("admin Friday matches the live pins", admin.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), set.worldRush.pins.map(p => p.name).join(" | "));
t("live timeline years, theme, and pinned display order", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.show.join(","), set.history.show.map(i => set.history.events[i][1]).join(" | ")].join(" || "), "Famous New Year's moments || 1863,1892,1907,1972,2002 || 3,0,4,1,2 || Dick Clark's New Year's Rockin' Eve premieres | The Emancipation Proclamation takes effect on New Year's Day | Euro coins and notes go into circulation on New Year's Day | Ellis Island opens on New Year's Day | The first ball drops in Times Square");
t("live Time Warp scores a perfect stored order at 1,000", live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("historyPlan keeps the pinned Friday display order", (live.DGScore.historyPlan(set.history)[0].show || []).join(","), "3,0,4,1,2");
t("live timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("Spotlight is Green Bay Packers, actor and character match, and Elvis Presley songs", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].left.join(" | "), set.sports[1].right.join(" | "), set.sports[1].pairs.join(","), set.sports[2].type, set.sports[2].q, set.sports[2].options.join(" | "), set.sports[2].answers.join(",")].join(" || "), "mc || Which NFL team plays its home games at Lambeau Field? || Chicago Bears | Green Bay Packers | Detroit Lions | Minnesota Vikings || Green Bay Packers || match || Brad Pitt | Samuel L. Jackson | Anne Hathaway | Leonardo DiCaprio || Benjamin Button | Andy Sachs | Mace Windu | Frank Abagnale Jr. || 0,2,1,3 || multi || Which of these songs did Elvis Presley record? || Hound Dog | Like a Prayer | Jailhouse Rock | Thriller | Can't Help Falling in Love | Billie Jean || 0,2,4");
t("Spotlight has no photo, placeholder, icon, or question mark", set.sports.every(q => !q.img && !q.visual), true);
t("Spotlight has no clue reveal and no Which came first", [set.sports.filter(q => q.type === "reveal").length, set.sports.some(q => /which came first/i.test(q.q || q.prompt || ""))].join(" | "), "0 | false");
t("Friday set has no backup pins, Y2K, Selina Kyle, Mystique, Ed Sheeran, BTS, Agassi, Yogi Berra, Breakfast at Tiffany's, or Doctor Strange", /Patagonia|Mount Fuji|Uluru|Yellowstone|Iguazu|Easter Island|Terracotta|Teotihuacan|Y2K|Selina Kyle|Mystique|Portman|Padmé|Padme|Depp|Scissorhands|Cobb|Sheeran|BTS|Agassi|Yogi Berra|Breakfast at Tiffany|Doctor Strange/i.test(JSON.stringify({ pins: set.worldRush.pins, history: set.history, sports: set.sports, anagram: set.anagram })), false);
t("preview and live Friday content match, with no fallback ids", [JSON.stringify(previewSet.worldRush.pins) === JSON.stringify(set.worldRush.pins), previewSet.history.theme === set.history.theme, previewSet.sports[0].q === set.sports[0].q, previewSet.anagram.letters === set.anagram.letters, !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid, !set.anagram.__rid].join(" | "), "true | true | true | true | true | true | true | true");
t("live Friday Word Nerd is Anagram Rush CLOSET", [set.wordGame.id, set.anagram.letters, live.DAY_OVERRIDES[D].anagram, set.anagram.common.indexOf("closet") >= 0, set.anagram.valid.indexOf("close") >= 0].join(" | "), "anag | CLOSET | 20 | true | true");
t("Jan 1 Anagram Rush intro uses the current 10/30/70/150 weights and the 60% curve", (() => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  return [live.Answers.anagramMode(D), live.Answers.anagramPoints(4, "jan01"), live.Answers.anagramPoints(5, "jan01"), live.Answers.anagramPoints(6, "jan01"), /mode === "dec22" \|\| mode === "dec27" \|\| mode === "jan01"/.test(app), /Answers\.anagramMode\(session\.key\) === "jan01"/.test(app)].join(" | ");
})(), "jan01 | 30 | 70 | 150 | true | true");
t("CLOSET common words are all valid and a full common set scores 1,000 at the 60% raw target", (() => {
  const A = live.Answers, mode = A.anagramMode(D);
  const raw = A.anagramCommonRaw(set.anagram.common, mode);
  const allValid = set.anagram.common.every(w => set.anagram.valid.indexOf(w) >= 0);
  return [allValid, mode, A.anagramScore(raw, raw, mode), A.anagramScore(Math.round(0.6 * raw), raw, mode)].join(" | ");
})(), "true | jan01 | 1000 | 1000");
t("live Friday Think Fast is Path Recall alone for 1,000, with no riddle, Memory Match, Reaction Tap, or Track the Dot", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.EagleEye.dayPlan(D).cap, live.EagleEye.dayPlan(D).noTrack, live.EagleEye.dayPlan(D).dotsOnly, live.EagleEye.simonTableScore(14, 1000), live.MemoryMatch.on(D), live.ReactionTap.on(D), live.RuleBreaker.on(D), live.SliceIt.on(D), live.CityStreet.on(D)].join(" | "), "false |  | true | 1000 | true | false | 1000 | false | false | false | false | false");
t("preview and admin Friday also have no riddle and Path Recall alone", [preview.ThinkRiddle.on(D), preview.EagleEye.on(D), preview.MemoryMatch.on(D), admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.MemoryMatch.on(D), admin.BCDaily.getDailySet(D).worldRush.pins[0].name].join(" | "), "false | true | false | false | true | false | Walt Disney World, Florida, USA");
t("Friday draft is not approved and matches the pinned set", [preview.DRAFT_JAN01.approved, preview.DRAFT_JAN01.en.worldRush.pins[0].name, preview.DRAFT_JAN01.en.worldRush.pins[1].name, preview.DRAFT_JAN01.en.history.theme, preview.DRAFT_JAN01.en.anagram.letters].join(" | "), "false | Walt Disney World, Florida, USA | Meteora, Greece | Famous New Year's moments | CLOSET");
t("Friday opens on the Path Recall directions card only", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25" \|\| key === "2027-01-01"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /Watch the squares light up, then tap them back in the same order/.test(fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8")), true);
t("a perfect Friday run scores 5,000", (() => {
  const pin = 500 + 500;
  const timeline = live.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts;
  const sports = 250 + 350 + 400;
  const A = live.Answers, mode = A.anagramMode(D), raw = A.anagramCommonRaw(set.anagram.common, mode);
  const words = A.anagramScore(raw, raw, mode);
  const pathPts = live.EagleEye.simonTableScore(14, 1000);
  return pin + timeline + sports + words + pathPts;
})(), 5000);

const setEs = liveEs.BCDaily.getDailySet(D);
t("Spanish live pins, theme, Spotlight, and Path Recall", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].q, setEs.sports[2].q, liveEs.ThinkRiddle.on(D), liveEs.EagleEye.on(D)].join(" | "), "Walt Disney World, Florida, EE. UU. | Meteora, Grecia | Momentos famosos de Año Nuevo | ¿Qué equipo de la NFL juega sus partidos de local en Lambeau Field? | Green Bay Packers | Relaciona a cada actor con el personaje que interpreta. | ¿Cuáles de estas canciones grabó Elvis Presley? | false | true");
t("Spanish live keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "28.41767 | 21.63333 | 1863,1892,1907,1972,2002");
t("Spanish preview matches the live Spanish pins and has no riddle", [previewEs.BCDaily.getDailySet(D).worldRush.pins[0].name, previewEs.BCDaily.getDailySet(D).worldRush.pins[1].name, previewEs.ThinkRiddle.on(D), previewEs.EagleEye.on(D)].join(" | "), "Walt Disney World, Florida, EE. UU. | Meteora, Grecia | false | true");

t("index loads the Friday draft after the Thursday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-jan01.js?v=jan01d") && index.includes("app.js?v=jan01e") && index.includes("think-riddle.js?v=jan01a") && index.includes("eagle-eye.js?v=jan01a") && index.includes("content.js?v=jan01d") && index.includes("anagrams.js?v=jan01a") && index.indexOf("draft-jan01.js") > index.indexOf("draft-dec31.js") && index.indexOf("draft-jan01.js") < index.indexOf("app.js?");
})(), true);
t("Thursday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec31.js?v=dec31b"), true);
t("live Thursday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-31"\] = \{"worldRush":97,"history":98,"sports":96,"oddOneOut":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("New Year theme files stay on the current tags", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("newyear.css?v=ny11") && index.includes("newyear.js?v=ny6") && index.includes("newyear-fx.js?v=ny8");
})(), true);

t("Friday pins stay 25 km from previously used pins", (() => {
  const hav = live.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-31"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  return "clear";
})(), "clear");
t("Friday pins stay 300 km from Thursday's pins", (() => {
  const hav = live.FallbackDay.hav;
  const thu = live.BCDaily.getDailySet(THU).worldRush.pins;
  const bad = [];
  for (const p of thu) for (const q of set.worldRush.pins) if (hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(p.name + " / " + q.name);
  return bad;
})(), []);

if (fail) process.exitCode = 1;
console.log("jan01.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
