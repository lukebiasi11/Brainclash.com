/* 2026-12-25 locked by Luke. Live Friday serves the pinned set in English and Spanish.
   ?preview=2026-12-25 and admin.html overlay the same locked questions.
   Thursday 2026-12-24 stays locked. Think Fast is Path Recall alone, 1,000, with no riddle.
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
t("live Friday serves the locked Aberdeen and Alexandria pins", live.BCDaily.getDailySet(D).worldRush.pins.map(p => p.name).join(" | "), "Aberdeen, Scotland | Alexandria, Egypt");
t("live Friday Time Warp is Christmas favorites arrive", live.BCDaily.getDailySet(D).history.theme, "Christmas favorites arrive");
t("preview of Thursday does not pick up the Friday set", load("?preview=2026-12-24&dgtest").BCDaily.getDailySet(THU).history.theme, "Famous snacks and drinks go on sale");
t("DAY_OVERRIDES pins Thursday and Friday", [JSON.stringify(live.DAY_OVERRIDES[THU]), JSON.stringify(live.DAY_OVERRIDES[D])].join(" | "), JSON.stringify({ worldRush: 90, history: 91, sports: 89, wordBridge: 17 }) + " | " + JSON.stringify({ worldRush: 91, history: 92, sports: 90, connections: 19 }));
t("THINK_RIDDLES still has no Friday live entry", live.THINK_RIDDLES[D] == null, true);
t("live Friday matches the preview overlay", live.BCDaily.getDailySet(D).sports[0].q, preview.BCDaily.getDailySet(D).sports[0].q);

const set = preview.BCDaily.getDailySet(D);
t("preview Friday pins", set.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Aberdeen, Scotland@57.1497,-2.0943 | Alexandria, Egypt@31.2001,29.9187");
t("preview timeline years and theme", [set.history.theme, set.history.events.map(e => e[2]).join(), set.history.events.map(e => e[1]).join(" | ")].join(" || "), "Christmas favorites arrive || 1931,1949,1965,1989,2004 || Rockefeller Center lights its first Christmas tree | Gene Autry releases \"Rudolph the Red-Nosed Reindeer\" | A Charlie Brown Christmas premieres on TV | National Lampoon's Christmas Vacation hits theaters | The Polar Express hits theaters");
t("preview Time Warp scores a perfect stored order at 1,000", preview.DGScore.timelineScore(set.history.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("Time Warp submit reads the visible card order before scoring", /function submit\(skipped\) \{[\s\S]*syncOrder\(\);[\s\S]*timelineScore\(rd\.events, order, rd\.max\)/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("preview timeline years strictly increase", set.history.events.every((e, i, all) => i === 0 || e[2] > all[i - 1][2]), true);
t("preview Spotlight is Max Verstappen, Emma Stone, and a singer-song match", [set.sports[0].type, set.sports[0].q, set.sports[0].options.join(" | "), set.sports[0].options[set.sports[0].a], set.sports[1].type, set.sports[1].answer, set.sports[2].type, set.sports[2].left.join(",")].join(" || "), "mc || Which Formula 1 driver won a record 19 races in a single season in 2023? || Lewis Hamilton | Max Verstappen | Charles Leclerc | Lando Norris || Max Verstappen || reveal || Emma Stone || match || John Legend,Sam Smith,Lana Del Rey,Shawn Mendes");
t("preview Spotlight Q1 is not baseball, Agassi, McEnroe, or Billie Jean King", /baseball|World Series|MLB|first baseman|Freddie Freeman|Andre Agassi|John McEnroe|McEnroe|Billie Jean King/i.test(set.sports[0].q + " " + set.sports[0].options.join(" ") + " " + set.sports[0].explain), false);
t("preview Spotlight has three distinct styles", set.sports.map(q => q.type).join(","), "mc,reveal,match");
t("preview Spotlight has no Which came first and no multi-select", set.sports.some(q => /which came first/i.test(q.q || q.prompt || "") || q.type === "multi"), false);
t("Emma Stone clues never name Emma or Stone", [set.sports[1].prompt].concat(set.sports[1].clues).some(s => /\bemma\b|\bstone\b/i.test(s)), false);
t("preview Word Nerd is 4 Clusters groups of 3", [set.wordGame.id, set.connections.groups.length, set.connections.groups.every(g => g.words.length === 3), set.connections.groups.map(g => g.name + ":" + g.words.join("/")).join(" | "), set.connections.groups.map(g => g.pts).join("+"), set.connections.groups.reduce((s, g) => s + g.pts, 0)].join(" || "), "conn || 4 || true || Slang for money:DOUGH/BREAD/BUCKS | Types of trees:PALM/MAPLE/BIRCH | Winter weather:SLEET/BLIZZARD/FROST | BLACK ___:MAIL/BELT/JACK || 250+250+250+250 || 1000");
t("preview Clusters keeps three clear categories and one wordplay finisher", set.connections.groups.map(g => g.name).join(" | "), "Slang for money | Types of trees | Winter weather | BLACK ___");
t("preview Clusters has exactly one solution under the four category rules", (() => {
  const fits = {
    "Slang for money": new Set(["DOUGH", "BREAD", "BUCKS"]),
    "Types of trees": new Set(["PALM", "MAPLE", "BIRCH"]),
    "Winter weather": new Set(["SLEET", "BLIZZARD", "FROST"]),
    "BLACK ___": new Set(["MAIL", "BELT", "JACK"])
  };
  const words = set.connections.groups.flatMap(g => g.words);
  const names = set.connections.groups.map(g => g.name);
  if (!words.every(w => names.filter(n => fits[n].has(w)).length === 1)) return false;
  return set.connections.groups.every(g => g.words.every(w => fits[g.name].has(w)));
})(), true);
t("preview Clusters has 12 distinct words", new Set(set.connections.groups.flatMap(g => g.words)).size, 12);
t("Clusters copy and grid follow the day's group count", /Find \{0\} groups of \{1\} · 90 seconds", groupCount, groupSize/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /groups\.length === 3/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && fs.readFileSync(path.join(root, "style.css"), "utf8").includes(".grid3.many"), true);
t("Friday Think Fast is Path Recall alone for 1,000, with no riddle", [live.ThinkRiddle.on(D), live.ThinkRiddle.plan(D, "en"), live.EagleEye.on(D), live.EagleEye.soloPath(D), live.EagleEye.dayPlan(D).cap, live.EagleEye.dayPlan(D).firstPts, live.ReactionTap.on(D), live.MemoryMatch.on(D), live.RuleBreaker.on(D)].join(" | "), "false |  | true | true | 1000 | 1000 | false | false | false");
t("Friday opens Think Fast on the Path Recall directions card only", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25" || key === "2027-01-01"; \}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /data-directions": "path"/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && !/broken before you can use it|egg riddle/i.test(fs.readFileSync(path.join(root, "draft-dec25.js"), "utf8")), true);
t("preview draft does not reuse the Dec 25 fallback lineup", /Patagonia|Mount Fuji|Unforgettable sports moments|I'll be back|1, 2, 6, 15, 31|Reaction Tap/i.test(JSON.stringify(preview.DRAFT_DEC25)), false);
t("preview Spotlight has no real photo, so no picture card is required", set.sports.every(q => !q.img), true);

const setEs = previewEs.BCDaily.getDailySet(D);
t("Spanish preview pins, theme, Spotlight and Clusters", [setEs.worldRush.pins[0].name, setEs.worldRush.pins[1].name, setEs.history.theme, setEs.sports[0].q, setEs.sports[0].options.join(" | "), setEs.sports[0].options[setEs.sports[0].a], setEs.sports[1].prompt, setEs.sports[1].clues[0], setEs.sports[1].clues[1], setEs.sports[1].clues[2], setEs.sports[2].left[3], setEs.connections.groups[0].name, setEs.connections.groups[1].name, setEs.connections.groups.map(g => g.words.join("/")).join(" | "), setEs.connections.groups.map(g => g.pts).join("/")].join(" | "), "Aberdeen, Escocia | Alejandría, Egipto | Llegan los favoritos de Navidad | ¿Qué piloto de Fórmula 1 ganó un récord de 19 carreras en una sola temporada en 2023? | Lewis Hamilton | Max Verstappen | Charles Leclerc | Lando Norris | Max Verstappen | Identifica a esta actriz por las pistas de su carrera. | Ganó el Óscar a mejor actriz por interpretar a Mia, una actriz aspirante, en el musical La La Land. | También actuó en la comedia adolescente Superbad, su papel revelación de secundaria. | Fue la actriz principal de Easy A, y más tarde protagonizó Poor Things. | Shawn Mendes | Jerga para dinero | Tipos de árboles | DOUGH/BREAD/BUCKS | PALM/MAPLE/BIRCH | SLEET/BLIZZARD/FROST | MAIL/BELT/JACK | 250/250/250/250");
t("Spanish live Friday serves the same locked Spotlight question", liveEs.BCDaily.getDailySet(D).sports[0].q, setEs.sports[0].q);
t("Spanish preview keeps English pin coordinates and timeline years", [setEs.worldRush.pins[0].lat, setEs.worldRush.pins[1].lon, setEs.history.events.map(e => e[2]).join()].join(" | "), "57.1497 | 29.9187 | 1931,1949,1965,1989,2004");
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
t("admin.html serves the Friday set without a preview query and without a riddle", [admin.BCDaily.getDailySet(D).worldRush.pins[0].name, admin.ThinkRiddle.on(D), admin.EagleEye.on(D), admin.EagleEye.dayPlan(D).cap, admin.ReactionTap.on(D)].join(" | "), "Aberdeen, Scotland | false | true | 1000 | false");
t("index loads the Friday draft after the Thursday draft and before the app", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  return index.includes("draft-dec25.js?v=dec25o") && index.includes("app.js?v=jan01a") && index.includes("style.css?v=dec30a") && index.includes("think-riddle.js?v=jan01a") && index.includes("eagle-eye.js?v=jan01a") && index.includes("reaction-tap.js?v=dec26f") && index.includes("content.js?v=jan01a") && index.indexOf("draft-dec25.js") > index.indexOf("draft-dec24.js") && index.indexOf("draft-dec25.js") < index.indexOf("app.js?");
})(), true);
t("Thursday draft file stays in the page load order", fs.readFileSync(path.join(root, "index.html"), "utf8").includes("draft-dec24.js?v=dec24i"), true);
t("Friday draft is marked approved and matches the locked set", preview.DRAFT_DEC25.approved, true);
t("live Thursday pin lock is unchanged in content.js", /DAY_OVERRIDES\["2026-12-24"\] = \{"worldRush":90,"history":91,"sports":89,"wordBridge":17\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);
t("content.js pins Friday", /DAY_OVERRIDES\["2026-12-25"\] = \{"worldRush":91,"history":92,"sports":90,"connections":19\}/.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), true);

t("Luke explicitly reused Alexandria, and every other new pin stays 25 km from previously used pins", (() => {
  const hav = preview.FallbackDay.hav;
  const pins = set.worldRush.pins;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-24"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) {
      for (const n of pins) if (n.name !== "Alexandria, Egypt" && hav(n.lat, n.lon, p.lat, p.lon) < 25) return d + " " + p.name;
    }
  }
  for (const q of live.RESERVE_USED.pins || []) {
    for (const n of pins) if (n.name !== "Alexandria, Egypt" && hav(n.lat, n.lon, q[0], q[1]) < 25) return "archive " + q[0] + "," + q[1];
  }
  for (const item of live.RESERVE_BANK.worldRush || []) {
    for (const p of item.en.pins || []) {
      for (const n of pins) if (n.name !== "Alexandria, Egypt" && hav(n.lat, n.lon, p.lat, p.lon) < 25) return "reserve " + p.name;
    }
  }
  return "clear";
})(), "clear");
t("the Alexandria override is the Nov 18 pin, and Aberdeen is still checked", (() => {
  const hav = preview.FallbackDay.hav;
  const alex = set.worldRush.pins[1];
  let reused = false;
  const { addDays } = require("./schedule-dump.js");
  for (let d = "2026-10-23"; d <= "2026-12-24"; d = addDays(d, 1)) {
    for (const p of live.BCDaily.getDailySet(d).worldRush.pins || []) if (hav(alex.lat, alex.lon, p.lat, p.lon) < 25) reused = d + " " + p.name;
  }
  return [alex.name, reused, set.worldRush.pins[0].name].join(" | ");
})(), "Alexandria, Egypt | 2026-11-18 Alexandria, Egypt | Aberdeen, Scotland");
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
    const friAt = text.indexOf("2026-12-25", start);
    const slice = text.slice(start, friAt > start ? friAt : start + 20000);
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
t("the Verstappen 19-wins question is unused, and Aberdeen stays unused; an earlier Verstappen mention does not block this exact question", (() => {
  const withoutFriday = text => text
    .replace(/Which Formula 1 driver won a record 19 races in a single season in 2023\?[\s\S]*?15 wins from 2022\./g, "")
    .replace(/¿Qué piloto de Fórmula 1 ganó un récord de 19 carreras en una sola temporada en 2023\?[\s\S]*?de 2022\./g, "")
    .replace(/Aberdeen, Scotland/g, "")
    .replace(/Aberdeen, Escocia/g, "");
  const earlier = ["content.js", "content.es.js"].map(f => withoutFriday(fs.readFileSync(path.join(root, f), "utf8"))).join("\n");
  const rest = fs.readFileSync(path.join(root, "reserve-used.js"), "utf8") + fs.readFileSync(path.join(root, "reserve.js"), "utf8");
  const questionUnused = !/record 19 races in a single season in 2023|19 carreras en una sola temporada en 2023/i.test(earlier + rest);
  return questionUnused && !/Aberdeen, Scotland|Aberdeen, Escocia/i.test(earlier) && !/Aberdeen/i.test(rest) && /Max Verstappen/.test(earlier);
})(), true);
t("the McEnroe outburst question is banked in reserve.js and is not Friday's Spotlight", (() => {
  const bank = fs.readFileSync(path.join(root, "reserve.js"), "utf8");
  const fri = JSON.stringify(set.sports);
  return /rsv-bank-mcenroe/.test(bank) && /You cannot be serious/.test(bank) && !/McEnroe|cannot be serious/i.test(fri);
})(), true);

if (fail) process.exitCode = 1;
console.log("dec25.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
