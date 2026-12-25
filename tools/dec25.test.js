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
t("live Friday is not pinned and does not serve the draft pins", [!!live.DAY_OVERRIDES[D], live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | ") !== "Loch Ness, Scotland | Sharm El Sheikh, Egypt"].join(" | "), "false | true");
t("live Friday does not serve the draft Christmas timeline", live.BCDaily.getDailySet(D).history.theme !== "Christmas favorites arrive", true);
t("preview of Thursday does not pick up the Friday draft", load("?preview=2026-12-24&dgtest").BCDaily.getDailySet(THU).history.theme, "Famous snacks and drinks go on sale");
t("DAY_OVERRIDES still pins Thursday and leaves Friday unpinned", [JSON.stringify(live.DAY_OVERRIDES[THU]), live.DAY_OVERRIDES[D] == null].join(" | "), JSON.stringify({ worldRush: 90, history: 91, sports: 89, wordBridge: 17 }) + " | true");
t("THINK_RIDDLES still has no Friday live entry", live.THINK_RIDDLES[D] == null, true);

const set = preview.BCDaily.getDailySet(D);
t("preview Friday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Loch Ness, Scotland@57.3229,-4.4244 | Sharm El Sheikh, Egypt@27.9158,34.33");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Christmas favorites arrive || 1931,1949,1965,1989,2004 || Rockefeller Center lights its first Christmas tree | Gene Autry releases \"Rudolph the Red-Nosed Reindeer\" | A Charlie Brown Christmas premieres on TV | National Lampoon's Christmas Vacation hits theaters | The Polar Express hits theaters");
t("preview Time Warp scores a perfect stored order at 1,000", preview.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("Time Warp submit reads the visible card order before scoring", /function submit\(skipped\) \{[\s\S]*syncOrder\(\);[\s\S]*timelineScore\(rd\.events, order, rd\.max\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("preview timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("preview Spotlight is Andre Agassi, Emma Stone, and a singer-song match", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].answer, set.sports[2].type, set.sports[2].left.join(",")].join(" || "), "mc || Which tennis star won Wimbledon in 1992 and later married Steffi Graf? || Pete Sampras | Andre Agassi | Boris Becker | Jim Courier || Andre Agassi || reveal || Emma Stone || match || John Legend,Sam Smith,Lana Del Rey,Shawn Mendes");
t("preview Spotlight Q1 is not baseball", /baseball|World Series|MLB|first baseman|Freddie Freeman/i.test(set.sports[0].q + " " + set.sports[0].options.join(" ") + " " + set.sports[0].explain), false);
t("preview Spotlight has three distinct styles", set.sports.map(q => q.type).join(","), "mc,reveal,match");
t("preview Spotlight has no Which came first and no multi-select", set.sports.some(q => /which came first/i.test(q.q || q.prompt || "") || q.type === "multi"), false);
t("Emma Stone clues never name Emma or Stone", [set.sports[1].prompt].concat(set.sports[1].clues).some(s => /\bemma\b|\bstone\b/i.test(s)), false);
t("preview Word Nerd is 4 Clusters groups of 3", [set.wordGame.id, set.connections.groups.length, set.connections.groups.every(g => g.words.length === 3), set.connections.groups.map(g => g.name + ":" + g.words.join("/")).join(" | "), set.connections.groups.map(g => g.pts).join("+"), set.connections.groups.reduce((s, g) => s + g.pts, 0)].join(" || "), "conn || 4 || true || Slang for money:DOUGH/BREAD/BUCKS | Types of trees:PALM/MAPLE/BIRCH | COLD ___:SHOULDER/TURKEY/SNAP | BLACK ___:MAIL/BELT/JACK || 200+250+250+300 || 1000");
t("preview Clusters ramps from two foothold categories to two wordplay groups", set.connections.groups.map(g => g.name).join(" | "), "Slang for money | Types of trees | COLD ___ | BLACK ___");
t("preview Clusters red herrings are only apparent", (() => {
  const food = new Set(["TURKEY", "DOUGH", "BREAD"]);
  const body = new Set(["SHOULDER", "PALM"]);
  const cards = new Set(["SNAP", "JACK"]);
  const words = set.connections.groups.flatMap(g => g.words);
  const groupOf = w => set.connections.groups.find(g => g.words.includes(w)).name;
  return [...food].every(w => words.includes(w)) && new Set([...food].map(groupOf)).size === 2 && [...body].every(w => words.includes(w)) && new Set([...body].map(groupOf)).size === 2 && [...cards].every(w => words.includes(w)) && new Set([...cards].map(groupOf)).size === 2;
})(), true);
t("preview Clusters has exactly one solution under the four category rules", (() => {
  const fits = {
    "Slang for money": new Set(["DOUGH", "BREAD", "BUCKS"]),
    "Types of trees": new Set(["PALM", "MAPLE", "BIRCH"]),
    "COLD ___": new Set(["SHOULDER", "TURKEY", "SNAP"]),
    "BLACK ___": new Set(["MAIL", "BELT", "JACK"])
  };
  const words = set.connections.groups.flatMap(g => g.words);
  const names = set.connections.groups.map(g => g.name);
  if (!words.every(w => names.filter(n => fits[n].has(w)).length === 1)) return false;
  return set.connections.groups.every(g => g.words.every(w => fits[g.name].has(w)));
})(), true);
t("preview Clusters has 12 distinct words", new Set(set.connections.groups.flatMap(g => g.words)).size, 12);
t("Clusters copy and grid follow the day's group count", /Find \{0\} groups of \{1\} · 90 seconds", groupCount, groupSize/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /groups\.length === 3/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && fs.readFileSync(path.join(root, "style.css"), "utf8").includes(".grid3.many"), true);
t("preview Think Fast is the egg riddle plus Path Recall, not Reaction Tap or a number sequence", [preview.ThinkRiddle.partType(D), preview.ThinkRiddle.riddlePts(D), preview.ThinkRiddle.gamePts(D), preview.ThinkRiddle.plan(D, "en").riddle.q, preview.ThinkRiddle.plan(D, "en").riddle.answers[0], preview.EagleEye.on(D), preview.EagleEye.soloPath(D), preview.EagleEye.dayPlan(D).cap, preview.ReactionTap.on(D), preview.MemoryMatch.on(D), preview.RuleBreaker.on(D)].join(" | "), "riddle | 250 | 750 | What has to be broken before you can use it? | an egg | true | true | 750 | false | false | false");
t("preview draft does not reuse the Dec 25 fallback lineup", /Patagonia|Mount Fuji|Unforgettable sports moments|I'll be back|1, 2, 6, 15, 31|Reaction Tap/i.test(JSON.stringify(preview.DRAFT_DEC25) + preview.ThinkRiddle.plan(D, "en").riddle.q), false);
t("preview Spotlight has no real photo, so no picture card is required", set.sports.every(q => !q.img), true);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight, Clusters and riddle", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options.join(" | "), setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].prompt, setEs.sports[1].clues[0], setEs.sports[1].clues[1], setEs.sports[1].clues[2], setEs.sports[2].left[3], setEs.connections.groups[0].name, setEs.connections.groups[1].name, setEs.connections.groups.map(g => g.words.join("/")).join(" | "), previewEs.ThinkRiddle.plan(D, "es").riddle.q].join(" | "), "Lago Ness, Escocia | Sharm El Sheikh, Egipto | Llegan los favoritos de Navidad | ¿Qué estrella del tenis ganó Wimbledon en 1992 y más tarde se casó con Steffi Graf? | Pete Sampras | Andre Agassi | Boris Becker | Jim Courier | Andre Agassi | Identifica a esta actriz por las pistas de su carrera. | Ganó el Óscar a mejor actriz por interpretar a Mia, una actriz aspirante, en el musical La La Land. | También actuó en la comedia adolescente Superbad, su papel revelación de secundaria. | Fue la actriz principal de Easy A, y más tarde protagonizó Poor Things. | Shawn Mendes | Jerga para dinero | Tipos de árboles | DOUGH/BREAD/BUCKS | PALM/MAPLE/BIRCH | SHOULDER/TURKEY/SNAP | MAIL/BELT/JACK | ¿Qué hay que romper antes de poder usarlo?");
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "57.3229 | 34.33 | 1931,1949,1965,1989,2004");
t("Spanish Time Warp scores a perfect stored order at 1,000", previewEs.DGScore.timelineScore(setEs.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("Spanish Emma Stone clues never name Emma or Stone", [setEs.sports[1].prompt].concat(setEs.sports[1].clues).some(s => /\bemma\b|\bstone\b/i.test(s)), false);
t("English Emma Stone clues follow La La Land, Superbad, then Easy A", set.sports[1].clues.join(" | "), "She won the Academy Award for Best Actress for playing Mia, an aspiring actress, in the musical La La Land. | She also starred in the teen comedy Superbad, her breakout high-school role. | She was the main actress in Easy A, and later starred in Poor Things.");
t("Spanish live Thursday stays Pisa", liveEs.BCDaily.getDailySet(THU).worldRush.pins[0].name, "La Torre inclinada de Pisa, Pisa, Italia");

const A = preview.Answers;
const opts = { aliases: set.sports[1].accept, exactOnly: set.sports[1].exactOnly, q: set.sports[1].prompt, person: true, wrong: set.sports[1].wrong };
t("Emma Stone answers: full name, first name, and close misspellings", ["Emma Stone", "Emma", "emma stone", "Emily Stone", "Emma Stonne", "Ema Stone", "Emma Stnoe", "Emma Stome", "Emma Ston"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [true, true, true, true, true, true, true, true, true]);
t("Emma Stone exact-only matching applies only to the first name Emma", set.sports[1].exactOnly.join(","), "Emma");
t("Spanish Emma Stone accepts the same close misspellings", ["Emma Stone", "Ema Stone", "Emma Stnoe", "Emma Stome"].map(s => !!previewEs.Answers.checkAnswer(s, [setEs.sports[1].answer], { aliases: setEs.sports[1].accept, exactOnly: setEs.sports[1].exactOnly, q: setEs.sports[1].prompt, person: true, wrong: setEs.sports[1].wrong })), [true, true, true, true]);
t("Emma Stone rejects Emma Watson and a nearby wrong name", ["Emma Watson", "Ryan Gosling", "Jennifer Lawrence"].map(s => !!A.checkAnswer(s, [set.sports[1].answer], opts)), [false, false, false]);
t("egg riddle accepts egg and rejects a promise", ["an egg", "egg", "a promise"].map(s => !!A.checkAnswer(s, preview.ThinkRiddle.plan(D, "en").riddle.answers, { aliases: preview.ThinkRiddle.plan(D, "en").riddle.aliases, q: preview.ThinkRiddle.plan(D, "en").riddle.q, wrong: preview.ThinkRiddle.plan(D, "en").riddle.wrong })), [true, true, false]);

t("admin.html serves the Friday draft without a preview query", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.partType(D), admin.EagleEye.on(D), admin.ReactionTap.on(D)].join(" | "), "Loch Ness, Scotland | riddle | true | false");
t("index loads the Friday draft after the Thursday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec25.js?v=dec25h") && index.includes("app.js?v=dec25e") && index.includes("style.css?v=dec25e") && index.includes("think-riddle.js?v=dec25a") && index.includes("eagle-eye.js?v=dec25a") && index.includes("reaction-tap.js?v=dec25a") && index.indexOf("draft-dec25.js") > index.indexOf("draft-dec24.js") && index.indexOf("draft-dec25.js") < index.indexOf("app.js?");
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
t("preview Clusters words were not used on an earlier live or reserve Clusters set in English or Spanish", (() => {
  const used = new Set();
  const add = groups => (groups || []).forEach(g => (g.words || []).forEach(w => used.add(String(w).toUpperCase())));
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-24"; d = addDays(d, 1)) {
    add(live.BCDaily.getDailySet(d).connections && live.BCDaily.getDailySet(d).connections.groups);
    add(liveEs.BCDaily.getDailySet(d).connections && liveEs.BCDaily.getDailySet(d).connections.groups);
  }
  const pull = (file, marker) => {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const start = text.indexOf(marker);
    const slice = text.slice(start, start + 20000);
    for (const m of slice.matchAll(/"?words"?\s*:\s*\[([^\]]+)\]/g)) {
      for (const w of m[1].matchAll(/"([^"]+)"/g)) used.add(w[1].toUpperCase());
    }
  };
  pull("content.js", "  connections: [");
  pull("content.es.js", ' "connections": [');
  add(live.RESERVE_BANK.word.conn.en.groups);
  add(live.RESERVE_BANK.word.conn.es.groups);
  return set.connections.groups.flatMap(g => g.words).filter(w => used.has(w));
})(), []);
t("preview does not reuse Iguazu, Easter Island, Patagonia or Mount Fuji", /Iguazu|Iguazú|Easter Island|Isla de Pascua|Patagonia|Mount Fuji|Monte Fuji/i.test(JSON.stringify(set.worldRush)), false);
t("Andre Agassi and the 1992 Wimbledon question were unused on earlier live days, reserve, and the archive", (() => {
  const blob = ["content.js", "content.es.js", "reserve.js", "reserve-used.js"].map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
  return !/Andre Agassi|Pete Sampras|Boris Becker|Jim Courier|Agassi won Wimbledon/i.test(blob);
})(), true);

if (fail) process.exitCode = 1;
console.log("dec25.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
