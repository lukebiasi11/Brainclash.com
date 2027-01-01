/* 2026-12-13: World Rush (Great Wall at Badaling, Milford Sound), Time Warp (toy crazes), Spotlight (hit songs order, movie/show match, Kawhi Leonard NBA career path),
   Word Nerd (Unscramble wordFlip[0], unpinned: the rotation already schedules it; CLEATS also counts for CASTLE), Think Fast = Statue of Liberty guesstimate (250) + Reaction Tap (750).
   All five categories, 5,000 max.  node tools/dec13.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const A = require("../answers.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (got === exp) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const document = {
  documentElement: { lang: "en", classList: { add() {}, remove() {}, contains() { return false; } }, style: { setProperty() {} } },
  body: { classList: { add() {}, remove() {}, contains() { return false; } }, append() {} },
  querySelector() { return null; }, getElementById() { return { style: {} }; }, addEventListener() {},
  createElement() { return { style: {}, classList: { add() {}, remove() {}, contains() { return false; } }, append() {}, setAttribute() {} }; }
};
const sandbox = {
  console, document, location: { search: "?dgtest", protocol: "file:", href: "file:///index.html?dgtest" },
  localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: "node" },
  MutationObserver: class { observe() {} disconnect() {} },
  addEventListener() {}, requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
  setTimeout, clearTimeout, setInterval, clearInterval, performance: { now: () => 0 }, Intl, Date, Math, JSON, Map, Set, Object, Array, String, Number, RegExp, Error,
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 667, innerWidth: 375,
  matchMedia: () => ({ matches: false, addEventListener() {} })
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
vm.createContext(sandbox);
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "think-riddle.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-13", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
// Overrides and alignment
t("dec13 overrides (wordFlip deliberately unpinned: pinning it would shift Dec 18+ Unscramble days)", JSON.stringify(o), JSON.stringify({ worldRush: 79, history: 80, sports: 78 }));
t("dec12/11/10/9/8 overrides unchanged", [O["2026-12-12"], O["2026-12-11"], O["2026-12-10"], O["2026-12-09"], O["2026-12-08"]].map(x => JSON.stringify(x)).join("|"),
  ['{"worldRush":78,"history":79,"sports":77}', '{"worldRush":77,"history":78,"sports":76,"oddOneOut":15}', '{"worldRush":76,"history":77,"sports":75,"connections":16}', '{"worldRush":75,"history":76,"sports":74,"wordBridge":15}', '{"worldRush":74,"history":75,"sports":73,"wordFlip":14}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "100,101,99|100,101,99");
t("dec13 is marked approved, no DRAFT label left", src.includes("// 2026-12-13 approved (Luke)") && !src.includes("2026-12-13 DRAFT"), true);
const set = B.getDailySet(D);
t("dec13 set carries the pinned content", [set.worldRush === C.worldRush[79], set.history === C.history[80], set.sports === C.sports[78]].join(), "true,true,true");
t("dec13 set is NOT the old backup pool (Muscat/Hobart, Space race, old MVP)", [set.worldRush === C.worldRush[5], set.history === C.history[5], set.sports === C.sports[5]].join(), "false,false,false");
// World Rush
const w = C.worldRush[o.worldRush];
t("dec13 world pins and coordinates", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Great Wall of China (Badaling), China@40.3542,116.0069|Milford Sound, New Zealand@-44.6481,167.9056");
t("dec13 world ES names", E.worldRush[o.worldRush].pins.map(p => p.name).join("|"), "Gran Muralla China (Badaling), China|Milford Sound, Nueva Zelanda");
t("dec13 world: 2 pins, pins only, no mc", w.pins.length === 2 && w.mc === undefined, true);
const otherPins = C.worldRush.flatMap((x, i) => i === o.worldRush ? [] : x.pins.map(p => p.name.toLowerCase()));
t("dec13 pins never used before", w.pins.some(p => otherPins.some(n => /great wall|badaling|milford/.test(n))), false);
t("dec13 pins are on different continents (Asia, Oceania) and far apart", Math.abs(w.pins[0].lon - w.pins[1].lon) > 40 && w.pins[0].lat > 0 && w.pins[1].lat < 0, true);
// Time Warp
const h = C.history[o.history], hEs = E.history[o.history];
t("dec13 timeline theme", h.theme + " | " + hEs.theme, "Toy crazes | Furores de juguetes");
t("dec13 timeline years", h.events.map(e => e[2]).join(), "2001,2005,2009,2016,2023");
t("dec13 timeline is one 5-event timeline, increasing years", h.type === "timeline" && h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]), true);
t("dec13 timeline EN events", h.events.map(e => e[1]).join(" | "), "Bratz dolls hit stores | Webkinz plush pets launch | Zhu Zhu Pets robotic hamsters launch | Hatchimals sell out for the holidays | Bitzee digital pets launch");
t("dec13 ES timeline: 5 names, no years", hEs.events.length === 5 && hEs.events.every(e => e[0] === null && e[2] === null && typeof e[1] === "string" && e[1].length > 10), true);
t("dec13 timeline has no movies or TV and none of the banned subjects", /movie|film|theaters|premiere|berlin|lehman|mandela/i.test(h.events.map(e => e[1]).join(" ") + h.theme), false);
const otherEvents = C.history.flatMap((x, i) => i === o.history ? [] : [].concat(x.events || [], x.r1 ? x.r1.events : [], x.r2 ? x.r2.events : [])).map(e => String(e[1]).toLowerCase()).join("\n");
t("dec13 timeline events never used before", /bratz|webkinz|zhu zhu|hatchimal|bitzee|toy crazes/.test(otherEvents), false);
t("dec13 stored order scores full, a swap scores less", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts === 1000 && sandbox.DGScore.timelineScore(h.events, [1, 0, 2, 3, 4], 1000).pts < 1000, true);
// Spotlight
const sEn = C.sports[o.sports], sEs = E.sports[o.sports];
t("dec13 spotlight shape EN/ES: order, match, reveal", sEn.map(q => q.type).join() + "|" + sEs.map(q => q.type).join(), "order,match,reveal|order,match,reveal");
const q1 = sEn[0], q1e = sEs[0];
t("dec13 Q1 wording and items (EN)", q1.q + " || " + q1.items.join(" || "), "Put these hit songs in order of release, earliest first. || \"Before He Cheats\" by Carrie Underwood || \"Firework\" by Katy Perry || \"Sunflower\" by Post Malone and Swae Lee");
t("dec13 Q1 is stored earliest-first with pairScoring in EN and ES (same format as Dec 12)", [q1.pairScoring, q1e.pairScoring, q1.kind, C.sports[o.sports - 1][0].pairScoring, q1.items.length, q1e.items.length].join(), "true,true,singer,true,3,3");
t("dec13 Q1 explain has the 3 years", [q1, q1e].every(q => /2006/.test(q.explain) && /2010/.test(q.explain) && /2018/.test(q.explain)), true);
const q2 = sEn[1];
t("dec13 Q2 wording and hint (EN)", q2.q + " || " + q2.hint.en, "Match each star to the movie or show they're famous for. || Tap a star, then their movie or show, to pair them.");
[["en", sEn], ["es", sEs]].forEach(([lang, s]) => {
  const m = s[1];
  t("dec13 " + lang + " match is a permutation, 4 names", m.left.length === 4 && m.pairs.slice().sort().join() === "0,1,2,3", true);
  t("dec13 " + lang + " match left names", m.left.join("|"), "Tom Holland|Jenna Ortega|Timothée Chalamet|Adam Sandler");
  t("dec13 " + lang + " match right column is not in the same order as the left", m.pairs.join() !== "0,1,2,3", true);
  if (lang === "en") t("dec13 en match pairs the right movies/shows", m.left.map((l, i) => m.right[m.pairs[i]]).join("|"), "Spider-Man|Wednesday|Dune|Happy Gilmore");
  else t("dec13 es match pairs line up with EN", m.left.map((l, i) => m.right[m.pairs[i]]).join("|"), "Spider-Man|Merlina (Wednesday)|Dune|Happy Gilmore");
  const rq = s[2], rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Kawhi Leonard", "kawhi leonard", "Leonard", "leonard", "The Klaw", "the claw", "claw", "Kawai Leonard", "Kawhi Lenard", "Kawhi", "kawhi", "Kawhi Leonard."].forEach(x => t("dec13 " + lang + " Kawhi accepts " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  ["Paul George", "paul george", "Raptors", "Sugar Ray Leonard", "Meyers Leonard", "Leonard Cohen", "Kawhi Walker", "LeBron James", "Kevin Durant", "Tim Duncan", "Kyle Lowry", "", "clay", "claws"].forEach(x => t("dec13 " + lang + " Kawhi rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
  t("dec13 " + lang + " Kawhi has 3 clues and never names him", rq.clues.length === 3 && !/kawhi|leonard|klaw|claw/i.test(rq.clues.join(" ")), true);
});
t("dec13 Kawhi clues (EN)", sEn[2].prompt + " || " + sEn[2].clues.join(" || "), "Name this NBA star from his career stops, in order. || He was picked 15th overall in the 2011 NBA draft by the Indiana Pacers, then traded to the San Antonio Spurs on draft night. || He won NBA Finals MVP with the Spurs in 2014, then was traded to the Toronto Raptors in 2018 and won the title and Finals MVP again in 2019. || In July 2019 he signed with the Los Angeles Clippers as a free agent, back in his native Los Angeles.");
t("dec13 spotlight is one sports figure, one film/TV, one musician and the career path is NBA (not NFL)", [sEn[0].items.length, /NBA/.test(sEn[2].prompt), /NFL/.test(sEn[2].prompt)].join(), "3,true,false");
const textAll = JSON.stringify(C.sports.filter((_, i) => i !== o.sports)) + JSON.stringify(C.history.filter((_, i) => i !== o.history));
t("dec13 spotlight subjects never used before", /Kawhi|Before He Cheats|Firework|Sunflower|Jenna Ortega|Chalamet|Tom Holland|Happy Gilmore/.test(textAll), false);
// Word Nerd: Unscramble wordFlip[0], plus CLEATS
t("dec13 word game is Unscramble wordFlip[0], unpinned and unchanged from the rotation", [set.wordGame.id, C.wordFlip.indexOf(set.wordFlip), o.wordFlip].join(), "flip,0,");
t("dec13 Unscramble words, styles and hints (EN)", set.wordFlip.map(x => x.join("/")).join(" | "), "CASTLE/definition/A large fortified building with towers | BRIGHT/synonym/Vivid, luminous | SILENT/antonym/Opposite of noisy | GARDEN/riddle/I have beds but no one sleeps in me | JOURNEY/definition/Traveling from one place to another | FORTUNE/synonym/Wealth, luck");
t("dec13 Unscramble set has never been scheduled on another date before Dec 13 (launch..Dec 12)", (() => { let n = 0; for (let d = Date.parse("2026-10-23T00:00:00Z") / 864e5; d < Date.parse(D + "T00:00:00Z") / 864e5; d++) { const k = new Date(d * 864e5).toISOString().slice(0, 10); const g = B.getDailySet(k); if (g.wordGame.id === "flip" && g.wordFlip === C.wordFlip[0]) n++; } return n; })(), 0);
const esFlip = E.wordFlip[0];
t("dec13 ES Unscramble: 6 Spanish words with a style and a hint, no hint leaks the word", Array.isArray(esFlip) && esFlip.length === 6 && esFlip.every(w => Array.isArray(w) && w.length === 3 && /^[A-ZÁÉÍÓÚÑ]+$/.test(w[0]) && ["definition", "synonym", "antonym", "riddle"].includes(w[1]) && w[2].length > 8 && !w[2].toUpperCase().normalize("NFD").replace(/\p{M}/gu, "").includes(w[0].normalize("NFD").replace(/\p{M}/gu, ""))), true);
t("dec13 ES Unscramble words", esFlip.map(w => w[0]).join(), "CASTILLO,BRILLANTE,SILENCIOSO,JARDÍN,VIAJE,FORTUNA");
t("dec13 ES Unscramble styles match the EN set", esFlip.map(w => w[1]).join() === set.wordFlip.map(w => w[1]).join(), true);
const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es" };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);
t("dec13 ES day serves the Spanish Unscramble words", setEs.wordFlip.map(w => w[0]).join(), "CASTILLO,BRILLANTE,SILENCIOSO,JARDÍN,VIAJE,FORTUNA");
t("dec13 ES day serves the Spanish pins, timeline and Spotlight", [setEs.worldRush.pins[0].name, setEs.history.theme, setEs.sports[1].left.join()].join("|"), "Gran Muralla China (Badaling), China|Furores de juguetes|Tom Holland,Jenna Ortega,Timothée Chalamet,Adam Sandler");
const i0 = app.indexOf("function flipFold("), j0 = app.indexOf("function wordFlip(");
const fctx = {}; vm.runInNewContext(app.slice(i0, j0) + "\nthis.flipAccept = flipAccept;", fctx);
const dictSrc = /const dict = new Set\((.*)\);/.exec(app.slice(j0, j0 + 4000));
t("dec13 Unscramble dictionary includes window.FLIP_EXTRA_WORDS", !!dictSrc && /FLIP_EXTRA_WORDS/.test(dictSrc[1]), true);
const dict = vm.runInNewContext(dictSrc[0].replace("const dict = ", "(") .replace(/;$/, ")"), { window: sandbox, Object, Set });
t("dec13 FLIP_EXTRA_WORDS is exactly CLEATS", sandbox.FLIP_EXTRA_WORDS.join(), "CLEATS");
t("dec13 CLEATS counts for CASTLE", fctx.flipAccept("CASTLE", "CLEATS", dict), true);
t("dec13 CASTLE itself still counts", fctx.flipAccept("CASTLE", "CASTLE", dict), true);
t("dec13 other same-letter dictionary words still count (LISTEN for SILENT)", fctx.flipAccept("SILENT", "LISTEN", dict), true);
["CLEAT", "CASTLES", "CLEATZ", "SCATTER", "ECLATS", "CLEATSS", "BRIGHT"].forEach(x => t("dec13 CASTLE rejects " + x, fctx.flipAccept("CASTLE", x, dict), false));
t("dec13 CLEATS does not count for other words", fctx.flipAccept("BRIGHT", "CLEATS", dict) || fctx.flipAccept("GARDEN", "CLEATS", dict), false);
// Think Fast: Statue of Liberty guesstimate (250) + Reaction Tap (750)
const TR = sandbox.ThinkRiddle, RT = sandbox.ReactionTap, MM = sandbox.MemoryMatch, EE = sandbox.EagleEye;
t("dec13 is a guesstimate day with Reaction Tap (not Memory Match, Brain Teaser, City Street)", [TR.on(D), TR.partType(D), RT.on(D), MM.on(D), EE.on(D), sandbox.CityStreet.on(D)].join(), "true,guesstimate,true,false,false,false");
t("dec13 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750)].join(), "250,750,1000");
const gEn = TR.guessFor(D, "en"), gEs = TR.guessFor(D, "es");
t("dec13 guesstimate EN q", gEn.q, "Guesstimate: How tall is the Statue of Liberty from the ground to the tip of the torch, including its pedestal, in feet?");
t("dec13 guesstimate ES q", gEs.q, "Estimación: ¿Qué altura tiene la Estatua de la Libertad, desde el suelo hasta la punta de la antorcha, incluido su pedestal, en pies?");
t("dec13 guesstimate answer 305 feet", [gEn.answer, gEn.unit, gEs.unit].join("|"), "305|feet|pies (ft)");
t("dec13 guesstimate source", [gEn.source, gEs.source].join("|"), "National Park Service|Servicio de Parques Nacionales de EE. UU. (NPS)");
t("dec13 guesstimate slider 0-600 step 1, typed, start 0", [gEn.min, gEn.max, gEn.step, gEn.typed, gEn.start].join("|"), "0|600|1|true|0");
t("dec13 guesstimate band 5% / 60%", [gEn.fullWithinPct, gEn.zeroAtPct].join("|"), "5|60");
t("dec13 explain has both heights EN/ES", /305 feet 1 inch/.test(gEn.explain) && /151 feet 1 inch/.test(gEn.explain) && /305 pies y 1 pulgada/.test(gEs.explain) && /151 pies y 1 pulgada/.test(gEs.explain), true);
const gs = x => TR.guessScore(x, gEn, 250);
const curve = x => { const p = Math.abs(x - 305) / 305 * 100; return p <= 5 + 1e-9 ? 250 : p >= 60 - 1e-9 ? 0 : Math.round(250 * (60 - p) / 55); };
t("exact 305 = 250", gs(305), 250);
[290, 300, 310, 320].forEach(x => t("within 5% " + x + " = 250", gs(x), 250));
[321, 289, 280, 250, 200, 151, 183, 400, 450, 480].forEach(x => t("partial credit " + x + " follows the curve", gs(x), curve(x)));
t("151 (the statue alone, a trap answer) earns only partial credit", gs(151) < 250 && gs(151) > 0, true);
[0, 122, 488, 600].forEach(x => t("0 points at " + x, gs(x), 0));
t("no guess = 0", gs(null), 0);
t("slider start 0 is not near the answer", Math.abs(0 - 305) > 0.1 * 600, true);
t("plan carries guess", TR.plan(D, "en").guess.answer, 305);
t("detail guesstimate/game", TR.detail(D, 250, 612), "250/612");
// Reaction Tap
t("dec13 Reaction Tap is scheduled with standard timing", [RT.on(D), RT.DAYS.join()].join("|"), "true|2026-11-29,2026-12-03,2026-12-07,2026-12-10,2026-12-13,2026-12-18,2026-12-26,2027-01-02");
t("dec13 Reaction Tap rounds scale to 750", [0, 1, 2].map(i => RT.roundPts({ gamePts: 750 }, i)).join(), "187.5,281.25,281.25");
t("dec13 Reaction Tap perfect total = 750", RT.scoreTotal([0, 1, 2].map(i => RT.scoreRound(16, 16, 0, RT.roundPts({ gamePts: 750 }, i)))), 750);
t("dec13 timing is standard (same as Dec 10)", JSON.stringify(RT.timingFor ? RT.timingFor(D) : RT.TIMING_FOR_DAY ? RT.TIMING_FOR_DAY(D) : "n/a") === JSON.stringify(RT.timingFor ? RT.timingFor("2026-12-10") : RT.TIMING_FOR_DAY ? RT.TIMING_FOR_DAY("2026-12-10") : "n/a"), true);
t("earlier days unchanged: Reaction Tap Dec 3/7/10 yes; Dec 11/12 no", ["2026-12-03", "2026-12-07", "2026-12-10", "2026-12-11", "2026-12-12"].map(k => RT.on(k)).join(), "true,true,true,false,false");
t("earlier days unchanged: part types Dec 9-12", ["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"].map(k => TR.partType(k)).join(), "riddle,guesstimate,sequence,riddle");
t("earlier days unchanged: Memory Match days", MM.DAYS.join(), "2026-12-01,2026-12-05,2026-12-09,2026-12-12,2026-12-17,2026-12-24,2026-12-27,2026-12-31");
t("dec13 slot 5 name", sandbox.DGScore.slot5Name(D), "Think Fast");
// Dec 12 and earlier content is untouched
const s12 = B.getDailySet("2026-12-12");
t("dec12 still serves Taj Mahal / Dubrovnik, space timeline, Romo, WINTER", [s12.worldRush.pins[0].name, s12.history.theme, s12.sports[2].answer, s12.anagram.letters].join("|"), "Taj Mahal, India|Modern space milestones|Tony Romo|WINTER");
t("dec11 still serves Patagonia + sports timeline", B.getDailySet("2026-12-11").history.theme, "Unforgettable sports moments");
t("dec14+ keep their rotation picks (Dec 14 Word Bridge 0, Dec 18 Unscramble 15, the Dec 18 draft set); Dec 15 now pins the new harder Clusters set connections[17], Luke Dec 14)", [B.getDailySet("2026-12-14").wordBridge === C.wordBridge[0], B.getDailySet("2026-12-15").connections === C.connections[0], B.getDailySet("2026-12-18").wordFlip === C.wordFlip[15]].join(), "true,false,true");
// Five categories and 5,000 max
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap(D, i);
t("dec13 day max is 5,000 (5 categories x 1,000)", day, 5000);
t("dec13 slot caps all 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("dec13 set has all five categories", ["worldRush", "history", "sports", "wordGame", "thinkFast"].every(k => set[k] != null), true);
// Cache tags
t("cache tags: content/app/reaction-tap/memory-match nopic1 on index and admin", ["content.js", "content.es.js"].every(f => index.includes(f + "?v=jan02a")) && index.includes("reaction-tap.js?v=jan02a") && ["memory-match.js"].every(f => index.includes(f + "?v=dec31b")) && index.includes("app.js?v=jan02a") && admin.includes("content.js?v=jan02a") && admin.includes("reaction-tap.js?v=jan02a") && ["memory-match.js"].every(f => admin.includes(f + "?v=dec31b")) && admin.includes("app.js?v=jan02a") && app.includes('MemoryMatch: "memory-match.js?v=dec31b"') && app.includes('ReactionTap: "reaction-tap.js?v=jan02a"'), true);
t("no dec12a tags left", /dec12a/.test(index + admin + app), false);
console.log(fail ? "dec13.test.js: " + fail + " failed, " + pass + " passed" : "dec13.test.js: all pass (" + pass + ")");
if (fail) process.exitCode = 1;
