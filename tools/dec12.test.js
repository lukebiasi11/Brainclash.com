/* 2026-12-12 draft: World Rush (Taj Mahal, Dubrovnik), Time Warp (modern space milestones), Spotlight (hit songs order, TV-comedy match, Tony Romo),
   Word Nerd (Anagram Rush WINTER, unpinned), Think Fast = riddle (250) + Memory Match (750). All five categories, 5,000 max.  node tools/dec12.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-12", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
// Overrides and alignment
t("dec12 overrides (anagram deliberately unpinned: rotation already schedules WINTER)", JSON.stringify(o), JSON.stringify({ worldRush: 78, history: 79, sports: 77 }));
t("dec11/10/9/8 overrides unchanged", [O["2026-12-11"], O["2026-12-10"], O["2026-12-09"], O["2026-12-08"]].map(x => JSON.stringify(x)).join("|"),
  ['{"worldRush":77,"history":78,"sports":76,"oddOneOut":15}', '{"worldRush":76,"history":77,"sports":75,"connections":16}', '{"worldRush":75,"history":76,"sports":74,"wordBridge":15}', '{"worldRush":74,"history":75,"sports":73,"wordFlip":14}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "100,101,99|100,101,99");
t("dec12 is marked approved (live), no DRAFT label left", src.includes("// 2026-12-12 approved (live)") && !src.includes("2026-12-12 DRAFT (not approved)"), true);
const set = B.getDailySet(D);
t("dec12 set carries the pinned content", [set.worldRush === C.worldRush[78], set.history === C.history[79], set.sports === C.sports[77]].join(), "true,true,true");
// World Rush
const w = C.worldRush[o.worldRush];
t("dec12 world pins and coordinates", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Taj Mahal, India@27.1751,78.0421|Dubrovnik, Croatia@42.6408,18.11");
t("dec12 world ES names", E.worldRush[o.worldRush].pins.map(p => p.name).join("|"), "Taj Mahal, India|Dubrovnik, Croacia");
t("dec12 world: 2 pins, pins only, no mc", w.pins.length === 2 && w.mc === undefined, true);
const pinNames = C.worldRush.flatMap((x, i) => i === o.worldRush ? [] : x.pins.map(p => p.name.toLowerCase()));
t("dec12 pins never used before", w.pins.some(p => pinNames.includes(p.name.toLowerCase())), false);
// Time Warp
const h = C.history[o.history], hEs = E.history[o.history];
t("dec12 timeline theme", h.theme + " | " + hEs.theme, "Modern space milestones | Hitos espaciales modernos");
t("dec12 timeline years", h.events.map(e => e[2]).join(), "2000,2006,2012,2019,2022");
t("dec12 timeline is one 5-event timeline, increasing years", h.type === "timeline" && h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]), true);
t("dec12 timeline EN events", h.events.map(e => e[1]).join(" | "), "The International Space Station welcomes its first crew | Pluto is reclassified as a dwarf planet | NASA's Curiosity rover lands on Mars | The first image of a black hole is released | The James Webb Space Telescope releases its first deep-field image");
t("dec12 JWST wording is singular in EN and ES", /first deep-field image$/.test(h.events[4][1]) && /primera imagen de campo profundo$/.test(hEs.events[4][1]), true);
t("dec12 ES timeline: 5 names, no years", hEs.events.length === 5 && hEs.events.every(e => e[0] === null && e[2] === null && typeof e[1] === "string" && e[1].length > 10), true);
t("dec12 stored order scores full, a swap scores less", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts === 1000 && sandbox.DGScore.timelineScore(h.events, [1, 0, 2, 3, 4], 1000).pts < 1000, true);
// Spotlight
const sEn = C.sports[o.sports], sEs = E.sports[o.sports];
t("dec12 spotlight shape EN/ES: order, match, reveal", sEn.map(q => q.type).join() + "|" + sEs.map(q => q.type).join(), "order,match,reveal|order,match,reveal");
const q1 = sEn[0], q1e = sEs[0];
t("dec12 Q1 wording and items (EN)", q1.q + " || " + q1.items.join(" || "), "Put these hit songs in order of release, earliest first. || \"Livin' on a Prayer\" by Bon Jovi || \"Hey, Soul Sister\" by Train || \"Moves Like Jagger\" by Maroon 5");
t("dec12 Q1 is stored earliest-first with pairScoring in EN and ES (same format as Dec 10)", [q1.pairScoring, q1e.pairScoring, q1.kind, C.sports[o.sports - 2][2].pairScoring, q1.items.length, q1e.items.length].join(), "true,true,singer,true,3,3");
t("dec12 Q1 explain has the 3 years", /1986/.test(q1.explain) && /2009/.test(q1.explain) && /2011/.test(q1.explain) && /1986/.test(q1e.explain) && /2009/.test(q1e.explain) && /2011/.test(q1e.explain), true);
[["en", sEn], ["es", sEs]].forEach(([lang, s]) => {
  const m = s[1];
  t("dec12 " + lang + " match is a permutation, 4 names", m.left.length === 4 && m.pairs.slice().sort().join() === "0,1,2,3", true);
  t("dec12 " + lang + " match left names", m.left.join("|"), "Amy Poehler|Tina Fey|Andy Samberg|Jim Parsons");
  const shows = lang === "en" ? ["Parks and Recreation", "30 Rock", "Brooklyn Nine-Nine", "The Big Bang Theory"] : null;
  if (shows) t("dec12 en match pairs the right shows", m.left.map((l, i) => m.right[m.pairs[i]]).join("|"), shows.join("|"));
  const rq = s[2], rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Tony Romo", "Romo", "tony romo", "Anthony Romo", "Tony Romoe", "Tony Ramo", "Toni Romo", "ony romo", "Romoe", "Romoo", "Rommo", "Tony Romo."].forEach(x => t("dec12 " + lang + " Romo accepts " + x, A.checkAnswer(x, [rq.answer], rO), true));
  ["tony", "Tony Stark", "Troy Aikman", "Romeo", "Tony Romeo", "Tom Brady", "Peyton Manning", "Jason Witten", "", "romp"].forEach(x => t("dec12 " + lang + " Romo rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
  t("dec12 " + lang + " Romo has clues and never names him", rq.clues.length >= 3 && !/romo|tony/i.test(rq.clues.join(" ")), true);
});
// Word Nerd
t("dec12 word game is Anagram Rush set 10 WINTER, unpinned and unchanged from the rotation", [set.wordGame.id, set.anagram.letters, o.anagram].join(), "anag,WINTER,");
// Think Fast
const TR = sandbox.ThinkRiddle, MM = sandbox.MemoryMatch, EE = sandbox.EagleEye;
t("dec12 is a riddle day with Memory Match (not Reaction Tap, Brain Teaser, City Street)", [TR.on(D), TR.partType(D), MM.on(D), sandbox.ReactionTap.on(D), EE.on(D), sandbox.CityStreet.on(D)].join(), "true,riddle,true,false,false,false");
t("dec12 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750)].join(), "250,750,1000");
t("dec12 riddle q / answers", TR.riddleFor(D, "en").q + "|" + TR.riddleFor(D, "en").answers.join(), "The more of me there is, the less you see. What am I?|darkness,dark,the dark,the darkness,fog,the fog");
const rd = TR.riddleFor(D, "en"), rdEs = TR.riddleFor(D, "es");
const rO = r => ({ aliases: r.aliases, wrong: r.wrong, person: false });
["darkness", "Darkness", "dark", "the dark", "The Darkness", " darkness ", "fog", "Fog", "the fog", "The Fog"].forEach(x => t("dec12 riddle accepts " + JSON.stringify(x), A.checkAnswer(x, rd.answers, rO(rd)), true));
["light", "night", "shadow", "", "a clue"].forEach(x => t("dec12 riddle rejects " + JSON.stringify(x), A.checkAnswer(x, rd.answers, rO(rd)), false));
["oscuridad", "la oscuridad", "obscuridad", "darkness", "dark", "niebla", "la niebla", "fog", "La Niebla"].forEach(x => t("dec12 ES riddle accepts " + x, A.checkAnswer(x, rdEs.answers, rO(rdEs)) , true));
t("dec12 Romo ES clue 1 uses elegido", E.sports[o.sports][2].clues[0], "Fue un mariscal de campo que no fue elegido en el draft, de una universidad pequeña, que firmó como agente libre en 2003.");
t("dec12 ES riddle q", rdEs.q, "Cuanto más hay de mí, menos ves. ¿Qué soy?");
t("dec12 riddle all-or-nothing 250 or 0", [TR.riddleScore(D, true), TR.riddleScore(D, false)].join(), "250,0");
t("dec11/10/9 part types unchanged", [TR.partType("2026-12-11"), TR.partType("2026-12-10"), TR.partType("2026-12-09")].join(), "sequence,guesstimate,riddle");
// Memory Match
t("dec12 Memory Match is scheduled; Dec 10/11 not", [MM.on(D), MM.on("2026-12-10"), MM.on("2026-12-11"), MM.DAYS.join()].join("|"), "true|false|false|2026-12-01,2026-12-05,2026-12-09,2026-12-12,2026-12-17,2026-12-24,2026-12-27,2026-12-31");
t("dec12 hard scoring (2 free misses, -100 each, no time bonus, pair = cap/8)", [MM.hardOn(D), MM.scoreOf(8, 2, 30000, true, 750, D), MM.scoreOf(8, 3, 30000, true, 750, D), MM.scoreOf(8, 5, 0, true, 750, D), MM.scoreOf(4, 0, 0, false, 750, D)].join(), "true,750,650,450,375");
const deal12 = MM.deal(MM.seedFor(D)), deal9 = MM.deal(MM.seedFor("2026-12-09"));
t("dec12 board: 16 cards, 8 pairs", deal12.length === 16 && new Set(deal12.map(c => c.id || c)).size === 8, true);
t("dec12 board is a fresh deal (differs from Dec 9 and Dec 5)", JSON.stringify(deal12) !== JSON.stringify(deal9) && JSON.stringify(deal12) !== JSON.stringify(MM.deal(MM.seedFor("2026-12-05"))), true);
t("dec12 board has no pair side by side or stacked", deal12.every((c, i) => !((i % 4 < 3 && (deal12[i + 1].id || deal12[i + 1]) === (c.id || c)) || (i < 12 && (deal12[i + 4].id || deal12[i + 4]) === (c.id || c)))), true);
t("dec12 earlier Memory Match days keep their old rules", [MM.hardOn("2026-12-05"), MM.hardOn("2026-12-01"), MM.hardOn("2026-12-09")].join(), "false,false,true");
t("dec12 slot 5 name", sandbox.DGScore.slot5Name(D), "Think Fast");
// Preview skip: Memory Match only, inert without ?preview=
t("preview skip=part1 is wired for Memory Match and gated on PREVIEW_KEY", /PREVIEW_KEY && \/\[\?&\]skip=part1\\b\/\.test\(location\.search\)\) return runMemoryGame\(plan, 0\)/.test(app), true);
t("preview skip=part1 for Brain Teaser still present", app.includes("return runPerceptionGame(plan, 0);"), true);
// Five categories and 5,000 max
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap(D, i);
t("dec12 day max is 5,000 (5 categories x 1,000)", day, 5000);
t("dec12 slot caps all 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("dec12 set has all five categories", ["worldRush", "history", "sports", "wordGame", "thinkFast"].every(k => set[k] != null), true);
// Cache tags
t("cache tags: content/app/memory-match nopic1 on index and admin", ["content.js", "content.es.js"].every(f => index.includes(f + "?v=jan02b")) && ["memory-match.js"].every(f => index.includes(f + "?v=dec31b")) && index.includes("app.js?v=jan02b") && ["content.js"].every(f => admin.includes(f + "?v=jan02b")) && ["memory-match.js"].every(f => admin.includes(f + "?v=dec31b")) && admin.includes("app.js?v=jan02b") && app.includes('MemoryMatch: "memory-match.js?v=dec31b"'), true);
console.log(fail ? `dec12.test.js: ${fail} failed, ${pass} passed` : `dec12.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;
