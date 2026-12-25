/* 2026-12-25 unapproved Friday draft. Live play stays on Thursday 2026-12-24.
   ?preview=2026-12-25 and admin.html overlay the draft. A normal visit never reads it.
   node tools/dec25.test.js */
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
  const files = ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "draft-dec21.js", "draft-dec22.js", "draft-dec23.js", "draft-dec24.js", "draft-dec25.js", "answers.js", lang === "es" ? null : "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "crowd-guess.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"];
  for (const f of files) { if (!f) continue; vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f }); }
  return sandbox;
}

const live = load("?dgtest");
const preview = load("?preview=2026-12-25&dgtest");
const liveEs = load("?dgtest", "es");
const previewEs = load("?preview=2026-12-25&dgtest&lang=es", "es");
const admin = load("", "en", "/admin.html");
const D = "2026-12-25";
const THU = "2026-12-24";

t("live Thursday stays the locked Pisa and Petra set", live.BCDaily.getDailySet(THU).worldRush.pins.map(p => p.name).join(" | "), "Leaning Tower of Pisa, Pisa, Italy | Petra, Jordan");
t("live Thursday Time Warp stays snacks and drinks", live.BCDaily.getDailySet(THU).history.theme, "Famous snacks and drinks go on sale");
t("live Thursday Think Fast stays Memory Match alone", [live.ThinkRiddle.on(THU), live.MemoryMatch.on(THU), live.EagleEye.on(THU), live.ReactionTap.on(THU)].join(" | "), "false | true | false | false");
t("live Friday is not pinned and does not serve the draft pins", [!!live.DAY_OVERRIDES[D], live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | ") !== "Loch Ness, Scotland | Abu Simbel, Egypt"].join(" | "), "false | true");
t("live Friday does not serve the draft sneaker timeline", live.BCDaily.getDailySet(D).history.theme !== "Famous sneakers go on sale", true);
t("preview of Thursday does not pick up the Friday draft", load("?preview=2026-12-24&dgtest").BCDaily.getDailySet(THU).history.theme, "Famous snacks and drinks go on sale");
t("DAY_OVERRIDES still pins Thursday and leaves Friday unpinned", [JSON.stringify(live.DAY_OVERRIDES[THU]), live.DAY_OVERRIDES[D] == null].join(" | "), JSON.stringify({ worldRush: 90, history: 91, sports: 89, wordBridge: 17 }) + " | true");
t("THINK_RIDDLES still has no Friday live entry", live.THINK_RIDDLES[D] == null, true);

const set = preview.BCDaily.getDailySet(D);
t("preview Friday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Loch Ness, Scotland@57.3229,-4.4244 | Abu Simbel, Egypt@22.3372,31.6258");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Famous sneakers go on sale || 1917,1969,1982,1985,1987 || Converse All Star sneakers go on sale | Adidas Superstar sneakers go on sale | Nike Air Force 1 sneakers go on sale | Air Jordan 1 sneakers go on sale | Nike Air Max 1 sneakers go on sale");
t("preview timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("preview Spotlight is A'ja Wilson, Emma Stone, and a singer-song match", [set.sports[0].type, set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].answer, set.sports[2].type, set.sports[2].left.join(",")].join(" | "), "mc | A'ja Wilson | reveal | Emma Stone | match | John Legend,Sam Smith,Lana Del Rey,Shawn Mendes");
t("preview Spotlight has three distinct styles", set.sports.map(q => q.type).join(","), "mc,reveal,match");
t("preview Spotlight has no Which came first and no multi-select", set.sports.some(q => /which came first/i.test(q.q || q.prompt || "") || q.type === "multi"), false);
t("Emma Stone clues never name Emma or Stone", [set.sports[1].prompt].concat(set.sports[1].clues).some(s => /\bemma\b|\bstone\b/i.test(s)), false);
t("preview Word Nerd is 4 Clusters groups of 4", [set.wordGame.id, set.connections.groups.length, set.connections.groups.every(g => g.words.length === 4), set.connections.groups.map(g => g.words.join("/")).join(" | "), set.connections.groups.map(g => g.pts).join("+")].join(" || "), "conn || 4 || true || DASHER/DANCER/PRANCER/CUPID | STRAWBERRY/BLUEBERRY/BLACKBERRY/RASPBERRY | KING/QUEEN/KNIGHT/BISHOP | FLASH/SPOT/HEAD/MOON || 200+250+250+300");
t("preview Clusters has 16 distinct words", new Set(set.connections.groups.flatMap(g => g.words)).size, 16);
t("preview Think Fast is the egg riddle plus Path Recall, not Reaction Tap or a number sequence", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").riddle.q, preview.ThinkRiddle.plan(D, "en").riddle.answers[0], preview.EagleEye.on(D), preview.EagleEye.soloPath(D), preview.EagleEye.dayPlan(D).cap, preview.ReactionTap.on(D), preview.MemoryMatch.on(D), preview.RuleBreaker.on(D)].join(" | "), "riddle | 250 | 750 | What has to be broken before you can use it? | an egg | true | true | 750 | false | false | false");
t("preview draft does not reuse the Dec 25 fallback lineup", /Patagonia|Mount Fuji|Unforgettable sports moments|I'll be back|1, 2, 6, 15, 31|Reaction Tap/i.test(JSON.stringify(preview.DRAFT_DEC25) + preview.ThinkRiddle.plan(D, "en").riddle.q), false);
t("preview Spotlight has no real photo, so no picture card is required", set.sports.every(q => !q.img), true);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight, Clusters and riddle", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[1].prompt, setEs.sports[2].left[3], setEs.connections.groups[0].name, previewEs.ThinkRiddle.plan(D, "es").riddle.q].join(" | "), "Lago Ness, Escocia | Abu Simbel, Egipto | Famosos tenis salen a la venta | ¿Qué estrella de Las Vegas Aces fue nombrada MVP de la WNBA en 2020, 2022 y 2024? | Identifica a esta actriz por las pistas de su carrera. | Shawn Mendes | Renos de Santa | ¿Qué hay que romper antes de poder usarlo?");
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "57.3229 | 31.6258 | 1917,1969,1982,1985,1987");
t("Spanish Emma Stone clues never name Emma or Stone", [setEs.sports[1].prompt].concat(setEs.sports[1].clues).some(s => /\bemma\b|\bstone\b/i.test(s)), false);
t("Spanish live Thursday stays Pisa", liveEs.BCDaily.getDailySet(THU).worldRush.pins[0].name, "La Torre inclinada de Pisa, Pisa, Italia");

const A = preview.Answers;
const opts = { aliases: set.sports[1].accept, exactOnly: set.sports[1].exactOnly, q: set.sports[1].prompt, person: true, wrong: set.sports[1].wrong };
t("Emma Stone answers: full name, first name, and a close misspelling", ["Emma Stone", "Emma", "emma stone", "Emily Stone", "Emma Stonne"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [true, true, true, true, true]);
t("Emma Stone rejects Emma Watson and a nearby wrong name", ["Emma Watson", "Ryan Gosling", "Jennifer Lawrence"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [false, false, false]);
t("egg riddle accepts egg and rejects a promise", ["an egg", "egg", "a promise"].map(s => !!A.checkAnswer(s, preview.ThinkRiddle.plan(D, "en").riddle.answers, { aliases: preview.ThinkRiddle.plan(D, "en").riddle.aliases, q: preview.ThinkRiddle.plan(D, "en").riddle.q, wrong: preview.ThinkRiddle.plan(D, "en").riddle.wrong })), [true, true, false]);

t("admin.html serves the Friday draft without a preview query", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.partType(D), admin.EagleEye.on(D), admin.ReactionTap.on(D)].join(" | "), "Loch Ness, Scotland | riddle | true | false");
t("index loads the Friday draft after the Thursday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec25.js?v=dec25a") && index.includes("app.js?v=dec25a") && index.includes("think-riddle.js?v=dec25a") && index.includes("eagle-eye.js?v=dec25a") && index.includes("reaction-tap.js?v=dec25a") && index.indexOf("draft-dec25.js") > index.indexOf("draft-dec24.js") && index.indexOf("draft-dec25.js") < index.indexOf("app.js?");
})(), true);
t("Thursday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec24.js?v=dec24i"), true);
t("Friday draft is marked unapproved", preview.DRAFT_DEC25.approved, false);
t("live Thursday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-24"\] = \{"worldRush":90,"history":91,"sports":89,"wordBridge":17\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("content.js has no Friday pin", /DAY_OVERRIDES\["2026-12-25"\]/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), false);

t("new pins stay 25 km from every previously used live pin and archive pin", (() => {
  const hav = preview.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-24"; d = addDays(d, 1)) {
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
t("preview Clusters words were not used on an earlier live Clusters day", (() => {
  const used = new Set();
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-24"; d = addDays(d, 1)) {
    const groups = (live.BCDaily.getDailySet(d).connections && live.BCDaily.getDailySet(d).connections.groups) || [];
    groups.forEach(g => (g.words || []).forEach(w => used.add(String(w).toUpperCase())));
  }
  (live.RESERVE_BANK.word.conn.en.groups || []).forEach(g => (g.words || []).forEach(w => used.add(String(w).toUpperCase())));
  return set.connections.groups.flatMap(g => g.words).filter(w => used.has(w));
})(), []);
t("preview does not reuse Iguazu, Easter Island, Patagonia or Mount Fuji", /Iguazu|Iguazú|Easter Island|Isla de Pascua|Patagonia|Mount Fuji|Monte Fuji/i.test(JSON.stringify(set.worldRush)), false);

if (fail) process.exitCode = 1;
console.log("dec25.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
