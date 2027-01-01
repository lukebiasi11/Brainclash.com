/* 2026-12-14 (approved by Luke Dec 13): World Rush (Bali, Salar de Uyuni), Time Warp (news stories the world followed), Spotlight (Taylor Swift Which came first?, Zendaya reveal ladder, Mohamed Salah Career Path),
   Word Nerd (Word Bridge wordBridge[0], unpinned: the rotation already schedules it), Think Fast = riddle "always in front of you, never seen" -> the future (250) + Track the Dot alone (750 = 375 + 375).
   All five categories, 5,000 max.  node tools/dec14.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-14", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const hav = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const EE = sandbox.EagleEye, TR = sandbox.ThinkRiddle, RT = sandbox.ReactionTap, MM = sandbox.MemoryMatch;
// Overrides and alignment
t("dec14 overrides (wordBridge deliberately unpinned: the rotation already gives Dec 14 wordBridge[0])", JSON.stringify(o), JSON.stringify({ worldRush: 80, history: 81, sports: 79 }));
t("dec13/12/11 overrides unchanged", [O["2026-12-13"], O["2026-12-12"], O["2026-12-11"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":79,"history":80,"sports":78}', '{"worldRush":78,"history":79,"sports":77}', '{"worldRush":77,"history":78,"sports":76,"oddOneOut":15}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "100,101,99|100,101,99");
const set = B.getDailySet(D);
t("dec14 set carries the pinned content", [set.worldRush === C.worldRush[80], set.history === C.history[81], set.sports === C.sports[79]].join(), "true,true,true");
t("dec14 set is NOT the old backup pool (Dakar/Ljubljana, Music/Exploration, golf holes)", [set.worldRush === C.worldRush[6], set.history === C.history[6], set.sports === C.sports[6]].join(), "false,false,false");
t("dec14 is labelled approved by Luke Dec 13 in the source", src.includes("2026-12-14 approved by Luke Dec 13") && !src.includes("2026-12-14 DRAFT"), true);
// ES day through the same schedule code
const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es" };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);
// World Rush
const w = C.worldRush[o.worldRush];
t("dec14 world pins and coordinates", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Bali, Indonesia@-8.409,115.189|Salar de Uyuni, Bolivia@-20.1338,-67.4891");
t("dec14 world ES names", setEs.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Bali, Indonesia@-8.409,115.189|Salar de Uyuni, Bolivia@-20.1338,-67.4891");
t("dec14 world: 2 pins, pins only, no mc", w.pins.length === 2 && w.mc === undefined, true);
const others = [];
C.worldRush.forEach((x, i) => { if (i !== o.worldRush) x.pins.forEach(p => others.push(p)); });
const drafts = fs.readFileSync(path.join(root, "drafts.js"), "utf8");
const dayPins = k => ((C.worldRush[O[k].worldRush] || {}).pins || []);
t("dec14 pins are 300+ km from the pins of the day before (Dec 13) and the day after (Dec 15); older pins only need to be a different place", [dayPins("2026-12-13"), dayPins("2026-12-15")].every(l => l.length === 2 && l.every(q => w.pins.every(p => hav(p.lat, p.lon, q.lat, q.lon) >= 300))), true);
t("dec14 no pin repeats any other pin in the pool (not within 25 km, not the same name)", w.pins.every(p => others.every(q => hav(p.lat, p.lon, q.lat, q.lon) >= 25 && q.name.split(",")[0].toLowerCase() !== p.name.split(",")[0].toLowerCase())), true);
t("dec14 pins never used before (name check)", others.some(p => /bali|uyuni/i.test(p.name)) || /bali|uyuni/i.test(drafts), false);
t("dec14 pins are far apart on different continents (Asia, South America)", hav(w.pins[0].lat, w.pins[0].lon, w.pins[1].lat, w.pins[1].lon) > 5000 && w.pins[0].lon > 0 && w.pins[1].lon < 0, true);
// Time Warp
const h = C.history[o.history];
t("dec14 timeline theme EN/ES", h.theme + " | " + setEs.history.theme, "News stories the world followed | Noticias que el mundo siguió");
t("dec14 timeline years", h.events.map(e => e[2]).join(), "1998,2003,2009,2011,2016");
t("dec14 timeline starts in the late 90s and runs to the 2020s", h.events[0][2] >= 1997 && h.events[0][2] <= 1999 && h.events[4][2] >= 2013, true);
t("dec14 timeline gaps are at least 2 years", h.events.slice(1).map((e, i) => e[2] - h.events[i][2]).every(g => g >= 2), true);
t("dec14 timeline EN events", h.events.map(e => e[1]).join(" | "), "President Bill Clinton is impeached by the House of Representatives | Saddam Hussein is captured by US forces | Michael Jackson dies | A huge earthquake and tsunami strike Japan | Donald Trump is elected US president for the first time");
t("dec14 timeline ES events", setEs.history.events.map(e => e[1]).join(" | "), "El presidente Bill Clinton es sometido a juicio político por la Cámara de Representantes | Saddam Hussein es capturado por las fuerzas de EE. UU. | Muere Michael Jackson | Un enorme terremoto y tsunami golpean Japón | Donald Trump es elegido presidente de EE. UU. por primera vez");
t("dec14 timeline ES keeps emoji and years", setEs.history.events.map(e => e[0] + e[2]).join(), h.events.map(e => e[0] + e[2]).join());
t("dec14 timeline has 5 events, increasing, no banned subjects", h.type === "timeline" && h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]) && !/berlin|lehman|mandela|movie|film|premiere|toy|space|meme|viral/i.test(h.theme + h.events.map(e => e[1]).join(" ")), true);
t("dec14 timeline explain EN/ES carries every exact date", /December 19, 1998/.test(h.explain) && /June 25, 2009/.test(h.explain) && /March 11, 2011/.test(h.explain) && /December 13, 2003/.test(h.explain) && /November 8, 2016/.test(h.explain) && /19 de diciembre de 1998/.test(setEs.history.explain) && /13 de diciembre de 2003/.test(setEs.history.explain) && /8 de noviembre de 2016/.test(setEs.history.explain), true);
const otherEvents = C.history.flatMap((x, i) => i === o.history ? [] : [].concat(x.events || [], x.r1 ? x.r1.events : [], x.r2 ? x.r2.events : [])).map(e => String(e[1]).toLowerCase()).join("\n");
t("dec14 timeline events never used before", /impeach|michael jackson dies|saddam|captured by us forces|trump is elected|ever given|titan submersible|thai cave|earthquake and tsunami|tohoku|fukushima|lolcat|nyan|doge|skibidi/.test(otherEvents), false);
t("dec14 stored order scores full, a swap scores less", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts === 1000 && sandbox.DGScore.timelineScore(h.events, [1, 0, 2, 3, 4], 1000).pts < 1000, true);
// Spotlight
const sEn = C.sports[o.sports], sEs = setEs.sports;
t("dec14 spotlight types EN/ES: pair, reveal, reveal", sEn.map(q => q.type).join() + "|" + sEs.map(q => q.type).join(), "pair,reveal,reveal|pair,reveal,reveal");
t("dec14 spotlight has none of the Dec 12/13 formats (order, match)", sEn.some(q => q.type === "order" || q.type === "match"), false);
const q1 = sEn[0], q1e = sEs[0];
t("dec14 Q1 prompt EN/ES", [q1.prompt.en, q1e.prompt].join(" | "), "Which came first? | ¿Cuál ocurrió primero?");
t("dec14 Q1 is 5 rounds", q1.rounds.length === 5 && q1e.rounds.length === 5, true);
const sides = q1.rounds.map(r => r.correct);
t("dec14 Q1 correct side is mixed (both left and right used, not all one side)", sides.includes("left") && sides.includes("right") && sides.join() !== "left,left,left,left,left", true);
t("dec14 Q1 correct sides", sides.join(), "left,right,right,left,right");
const txt = (v, l) => typeof v === "string" ? v : v[l];
const first = r => txt(r[r.correct], "en");
t("dec14 Q1 earlier events", q1.rounds.map(first).join(" | "), "Taylor Swift releases \"Love Story\" | Taylor Swift wins Album of the Year for Fearless | Taylor Swift releases the album Folklore | Taylor Swift releases the album Reputation | Taylor Swift announces her engagement to Travis Kelce");
t("dec14 Q1 later events", q1.rounds.map(r => txt(r[r.correct === "left" ? "right" : "left"], "en")).join(" | "), "Taylor Swift releases \"Shake It Off\" | Taylor Swift opens the Eras Tour | Taylor Swift releases the album Midnights | Taylor Swift releases the album Lover | Taylor Swift releases the album The Life of a Showgirl");
t("dec14 Q1 is 10 distinct events, no pair repeated or swapped", new Set(q1.rounds.flatMap(r => [txt(r.left, "en"), txt(r.right, "en")])).size, 10);
t("dec14 Q1 cards do not show the years", q1.rounds.some(r => /\b(19|20)\d\d\b/.test(txt(r.left, "en") + txt(r.right, "en"))), false);
t("dec14 Q1 ES rounds are Spanish strings in every round", q1e.rounds.every(r => /^Taylor Swift (lanza|comienza|gana|anuncia)/.test(txt(r.left, "es")) && /^Taylor Swift (lanza|comienza|gana|anuncia)/.test(txt(r.right, "es"))), true);
t("dec14 Q1 ES keeps song and album titles in English", /"Love Story"/.test(txt(q1e.rounds[0].left, "es")) && /Folklore/.test(txt(q1e.rounds[2].right, "es")) && /Midnights/.test(txt(q1e.rounds[2].left, "es")), true);
t("dec14 Q1 every round note carries an exact date", q1.rounds.every(r => (txt(r.note, "en").match(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, (19|20)\d\d/g) || []).length === 2) && q1e.rounds.every(r => (txt(r.note, "es").match(/\d{1,2} de [a-z]+ de (19|20)\d\d/g) || []).length === 2), true);
t("dec14 Q1 explain is in date order EN/ES", (() => { const ds = [["Love Story", 0], ["Fearless", 0], ["Shake It Off", 0], ["Reputation", 0], ["Lover", 0], ["Folklore", 0], ["Midnights", 0], ["Eras Tour", 0], ["engagement", 0], ["Showgirl", 0]]; const ord = s => ds.map(([k]) => s.indexOf(k)); const e = ord(q1.explain), s = ord(q1e.explain.replace("compromiso", "engagement")); return e.every((x, i) => x > 0 && (i === 0 || x > e[i - 1])) && s.every((x, i) => x > 0 && (i === 0 || x > s[i - 1])); })(), true);
t("dec14 Q1 explain has the dates", /September 12, 2008/.test(q1.explain) && /January 31, 2010/.test(q1.explain) && /August 18, 2014/.test(q1.explain) && /November 10, 2017/.test(q1.explain) && /August 23, 2019/.test(q1.explain) && /July 24, 2020/.test(q1.explain) && /October 21, 2022/.test(q1.explain) && /March 17, 2023/.test(q1.explain) && /August 26, 2025/.test(q1.explain) && /October 3, 2025/.test(q1.explain), true);
t("dec14 Q1 pair scoring is proportional (3 of 5 = 150)", A.pairScore(3, 5, 250), 150);
const q2 = sEn[1], q2e = sEs[1];
t("dec14 Q2 prompt and clue order (EN)", q2.prompt + " || " + q2.clues.join(" || "), "Name this star from her career clues. || She got her start on Disney Channel sitcoms, including Shake It Up and K.C. Undercover. || She won two Emmys for playing Rue on the HBO drama Euphoria. || She plays MJ in the Spider-Man movies and starred in the tennis drama Challengers.");
t("dec14 Q2 has no Dune and never names the answer", !/dune/i.test(q2.clues.join(" ") + q2e.clues.join(" ")) && !/zendaya/i.test(q2.clues.join(" ") + q2e.clues.join(" ")), true);
t("dec14 Q2 ES has 3 Spanish clues in the same order", q2e.clues.length === 3 && /Disney Channel/.test(q2e.clues[0]) && /Emmy/.test(q2e.clues[1]) && /Spider-Man/.test(q2e.clues[2]), true);
const q3 = sEn[2], q3e = sEs[2];
t("dec14 Q3 prompt and clues (EN)", q3.prompt + " || " + q3.clues.join(" || "), "Name this soccer star from his career stops, in order. || He began his senior career in Egypt, then moved to Basel in Switzerland in 2012 and won two Swiss league titles. || He joined Chelsea in 2014, was loaned to Fiorentina and then Roma, and starred for Roma before moving to Liverpool in 2017. || The Premier League's all-time top foreign scorer, a former Liverpool star who signed with Trabzonspor in August 2026.");
t("dec14 Q3 never names him, ES has 3 clues with Trabzonspor", !/salah|mohamed/i.test(q3.clues.join(" ") + q3e.clues.join(" ")) && q3e.clues.length === 3 && /Trabzonspor/.test(q3e.clues[2]) && /2026/.test(q3e.clues[2]), true);
[["en", q2, ["Zendaya", "zendaya", "Zendaya Coleman", "Zendya", "Zendayah", "Zendaya."], ["Tom Holland", "Rue", "MJ", "Coleman", "Zenday", "Zendaya Smith", "Sydney Sweeney", "Florence Pugh", "Emma Stone", "Ariana Grande", ""]],
 ["es", q2e, ["Zendaya", "zendaya", "Zendaya Coleman", "Zendya"], ["Tom Holland", "Rue", "MJ", "Coleman", "Zenday", ""]],
 ["en", q3, ["Mohamed Salah", "mohamed salah", "Salah", "salah", "Mo Salah", "mo salah", "Mohammed Salah", "Muhammad Salah", "Salah."], ["Mohamed", "mohamed", "Mo", "mo", "Mohammed", "Sadio Mane", "Sadio Mané", "Firmino", "Liverpool", "Egypt", "Mohamed Ali", "Salahuddin", "Cristiano Ronaldo", "Lionel Messi", "Erling Haaland", ""]],
 ["es", q3e, ["Mohamed Salah", "Salah", "Mo Salah", "Mohammed Salah", "Muhammad Salah"], ["Mohamed", "Mo", "Sadio Mane", "Liverpool", ""]]
].forEach(([lang, rq, good, bad], k) => {
  const rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: true, wrong: rq.wrong };
  good.forEach(x => t("dec14 " + lang + " " + rq.answer + " accepts " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  bad.forEach(x => t("dec14 " + lang + " " + rq.answer + " rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
});
t("dec14 reveal scoring: Q3 400 -> clue 1 400, clue 2 267, clue 3 133", [1, 2, 3].map(k => A.revealScore(k, 400)).join(), "400,267,133");
const textAll = JSON.stringify(C.sports.filter((_, i) => i !== o.sports)) + JSON.stringify(C.history.filter((_, i) => i !== o.history));
t("dec14 spotlight subjects never used before (Taylor Swift checked against all past Spotlight items)", /Zendaya|Salah|Trabzonspor|Euphoria|Challengers/.test(textAll) || JSON.stringify(C.sports.filter((_, k) => k !== o.sports)).includes("Taylor Swift") || /Love Story|Fearless|Folklore|Midnights|Eras Tour/.test(JSON.stringify(C.sports.filter((_, k) => k !== o.sports))), false);
t("dec14 spotlight: one musician, one film/TV, one sports figure", [q1.kind, q2.kind, q3.kind].join(), "singer,celebrity,celebrity");
// Word Nerd: Word Bridge wordBridge[0], not pinned
t("dec14 word game is Word Bridge wordBridge[0], unpinned and exactly the rotation pick", [set.wordGame.id, C.wordBridge.indexOf(set.wordBridge), o.wordBridge].join(), "bridge,0,");
t("dec14 Word Bridge set (FIRST ? SECOND = ANSWER)", set.wordBridge.map(p => p[0] + " ? " + p[1] + " = " + p[2]).join(" | "), "HOT ? HOUSE = DOG | OVER ? PHONE = HEAD | SUN ? HOUSE = LIGHT | LAND ? DOWN = MARK | FOOT ? POINT = BALL | TOOTH ? POCKET = PICK");
t("dec14 Word Bridge set has never been scheduled since launch (Oct 23 .. Dec 13)", (() => { let n = 0; for (let d = Date.parse("2026-10-23T00:00:00Z") / 864e5; d < Date.parse(D + "T00:00:00Z") / 864e5; d++) { const g = B.getDailySet(new Date(d * 864e5).toISOString().slice(0, 10)); if (g.wordGame.id === "bridge" && g.wordBridge === C.wordBridge[0]) n++; } return n; })(), 0);
t("dec14 ES day serves the same English Word Bridge set (stays English by design)", JSON.stringify(setEs.wordBridge) === JSON.stringify(set.wordBridge), true);
// Think Fast part 1: a riddle (Dec 11 was the last sequence, Dec 12 the last riddle)
t("dec14 is a riddle day (not a sequence/guesstimate) with part-2 game on the same day", [TR.on(D), TR.partType(D), TR.partType("2026-12-11"), TR.partType("2026-12-13")].join(), "true,riddle,sequence,guesstimate");
const rd = TR.riddleFor(D, "en"), rdEs = TR.riddleFor(D, "es");
t("dec14 riddle q / answers", rd.q + "|" + rd.answers.join(), "What is always in front of you, but you can never see it?|the future,future,your future,my future,tomorrow");
t("dec14 riddle ES q / answers", rdEs.q + "|" + rdEs.answers.join(), "¿Qué tienes siempre delante de ti, pero nunca puedes ver?|el futuro,futuro,tu futuro,mi futuro,mañana,el mañana");
t("dec14 riddle explain EN/ES", /^The future\./.test(rd.explain) && /^El futuro\./.test(rdEs.explain), true);
t("dec14 riddle is not any other THINK_RIDDLES entry or old Think Fast question", Object.keys(sandbox.THINK_RIDDLES).filter(k => k !== D && (sandbox.THINK_RIDDLES[k].q || "") === rd.q).length === 0 && !/always in front of you/i.test(JSON.stringify(C.thinkFast)), true);
const rO = r => ({ aliases: r.aliases, wrong: r.wrong, person: false });
["the future", "The Future", "future", "Future", " the future ", "your future", "my future", "tomorrow", "Tomorrow", "The future."].forEach(x => t("dec14 riddle accepts " + JSON.stringify(x), A.checkAnswer(x, rd.answers, rO(rd)), true));
["past", "the past", "present", "today", "yesterday", "air", "nothing", "wind", "a mirror", "my nose", "", "abc"].forEach(x => t("dec14 riddle rejects " + JSON.stringify(x), A.checkAnswer(x, rd.answers, rO(rd)), false));
["el futuro", "El Futuro", "futuro", "tu futuro", "mi futuro", "mañana", "el mañana", "the future", "future"].forEach(x => t("dec14 ES riddle accepts " + JSON.stringify(x), A.checkAnswer(x, rdEs.answers, rO(rdEs)), true));
["el pasado", "pasado", "ayer", "hoy", "aire", "nada", ""].forEach(x => t("dec14 ES riddle rejects " + JSON.stringify(x), A.checkAnswer(x, rdEs.answers, rO(rdEs)), false));
t("dec14 riddle is all-or-nothing 250 or 0", [TR.riddleScore(D, true), TR.riddleScore(D, false)].join(), "250,0");
t("dec14 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750), TR.detail(D, 250, 612)].join("|"), "250|750|1000|250/612");
// Think Fast part 2: Track the Dot ALONE (750 = 375 + 375), hardened Dec 6 difficulty. No Path Recall (ran Dec 11), no Cup Shuffle.
const plan = EE.dayPlan(D), play = EE.playFor(D), p6 = EE.playFor("2026-12-06");
t("dec14 part 2 is Track the Dot alone: dotsOnly, no Path Recall, no cups, cap 750", [plan.first, plan.dotsOnly, plan.path, plan.cups, play.path, play.cups, plan.cap, EE.dotsOnly(D)].join("|"), "dots|true|0|0|||750|true");
t("dec14 Track the Dot rounds are 375 + 375", plan.track.join("+") + "|" + play.track.map(r => r.pts).join("+"), "375+375|375+375");
t("dec14 Track the Dot keeps the hardened Dec 6 difficulty (dots, targets, speed, seconds, turns)", play.track.map(r => [r.dots, r.targets, r.speed, r.secs, r.turnSecs, r.weave].join()).join("|"), p6.track.map(r => [r.dots, r.targets, r.speed, r.secs, r.turnSecs, r.weave].join()).join("|"));
t("dec14 difficulty numbers", play.track.map(r => [r.dots, r.targets, r.speed, r.secs].join()).join("|"), "11,2,340,6|13,2,370,6.5");
t("dec14 game name is Track the Dot, not Path Recall", EE.firstName(D), "Track the Dot");
t("dec14 how-to lines EN/ES are the Track the Dot lines", EE.firstHow(D).join(" ") + " | " + EE.firstHow(D, true).join(" "), "Follow the orange dots. Tap them when they stop. | Sigue los puntos naranjas. Tócalos cuando se detengan.");
t("dec14 is not a solo Path Recall day and Dec 11 is unchanged", [EE.soloPath(D), EE.soloPath("2026-12-11"), EE.firstName("2026-12-11"), EE.dotsOnly("2026-12-11"), EE.dotsOnly("2026-12-06")].join(), "false,true,Path Recall,false,false");
t("dec14 round points helper: Path Recall 0, Track the Dot 375 + 375", EE.roundPoints(D).slice(0, 1).concat(EE.roundPoints(D).slice(3)).join(), "0,375,375");
t("dec14 eagle-eye run skips Path Recall and Cup Shuffle on a dots-only day", /if \(play\.dotsOnly\) \{/.test(fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8")), true);
t("dec14 slot 5 resolves to the Eagle Eye module in the app", /if \(key !== "2026-12-22" && key && window\.EagleEye && typeof EagleEye\.on === "function" && EagleEye\.on\(key\)\) return "eagle";/.test(app), true);
t("dec14 preview skip=part1 exists for the slot 5 game", /skip=part1/.test(app), true);
// Earlier and later days
t("earlier days unchanged: Reaction Tap Dec 13, Memory Match Dec 12, Path Recall Dec 11 only", [RT.on("2026-12-13"), MM.on("2026-12-12"), EE.on("2026-12-11"), RT.on(D), MM.on(D), EE.on("2026-12-13"), EE.on("2026-12-12")].join(), "true,true,true,false,false,false,false");
t("earlier days unchanged: part types Dec 11-14", ["2026-12-11", "2026-12-12", "2026-12-13", D].map(k => TR.partType(k)).join(), "sequence,riddle,guesstimate,riddle");
t("earlier days unchanged: Dec 13 content", [B.getDailySet("2026-12-13").worldRush.pins[0].name, B.getDailySet("2026-12-13").history.theme, B.getDailySet("2026-12-13").wordGame.id].join("|"), "Great Wall of China (Badaling), China|Toy crazes|flip");
t("earlier days unchanged: Dec 12 content", [B.getDailySet("2026-12-12").worldRush.pins[0].name, B.getDailySet("2026-12-12").history.theme].join("|"), "Taj Mahal, India|Modern space milestones");
t("dec15+ keep their rotation picks (Dec 16 pins its own Imposter set, Dec 19 Word Bridge 16)", [B.getDailySet("2026-12-15").connections === C.connections[0], B.getDailySet("2026-12-16").oddOneOut === C.oddOneOut[0], B.getDailySet("2026-12-19").wordBridge === C.wordBridge[16], B.getDailySet("2026-12-15").wordGame.id, B.getDailySet("2026-12-19").wordGame.id].join(), "false,false,true,conn,bridge");
// Five categories and 5,000 max
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap(D, i);
t("dec14 day max is 5,000 (5 categories x 1,000)", day, 5000);
t("dec14 slot caps all 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("dec14 set (EN and ES) has all five categories", ["worldRush", "history", "sports", "wordGame", "thinkFast"].every(k => set[k] != null && setEs[k] != null), true);
// Cache tags
t("cache tags: content/app/reaction-tap/memory-match/eagle-eye nopic1 on index and admin", ["content.js", "content.es.js"].every(f => index.includes(f + "?v=jan02a")) && index.includes("reaction-tap.js?v=jan02a") && index.includes("memory-match.js?v=dec31b") && index.includes("eagle-eye.js?v=jan02a") && index.includes("app.js?v=jan02a") && admin.includes("content.js?v=jan02a") && admin.includes("reaction-tap.js?v=jan02a") && admin.includes("memory-match.js?v=dec31b") && admin.includes("eagle-eye.js?v=jan02a") && admin.includes("app.js?v=jan02a") && app.includes('EagleEye: "eagle-eye.js?v=jan02a"') && app.includes('MemoryMatch: "memory-match.js?v=dec31b"') && app.includes('ReactionTap: "reaction-tap.js?v=jan02a"'), true);
t("no dec13a tags left", /dec13a/.test(index + admin + app), false);
// Track the Dot partial credit (Dec 14 only): both dots 375, one dot 150, none 0
t("dec14 plan carries partial [150]", JSON.stringify(EE.dayPlan(D).partial) + "|" + JSON.stringify(play.partial), "[150]|[150]");
t("dec14 round 1 partial credit: 0 -> 0, 1 -> 150, 2 -> 375", [0, 1, 2].map(hh => EE.scoreTrack(hh, 0, play)).join(), "0,150,375");
t("dec14 round 2 partial credit: 0 -> 0, 1 -> 150, 2 -> 375", [0, 1, 2].map(hh => EE.scoreTrack(hh, 1, play)).join(), "0,150,375");
t("dec14 best possible part 2 is 750", EE.scoreTrack(2, 0, play) + EE.scoreTrack(2, 1, play), 750);
t("other days stay all-or-nothing (Dec 6 Track the Dot, Dec 2)", [EE.playFor("2026-12-06").partial, EE.scoreTrack(1, 0, EE.playFor("2026-12-06")), EE.scoreTrack(1, 1, EE.playFor("2026-12-06")), EE.scoreTrack(2, 0, EE.playFor("2026-12-06")), EE.scoreTrack(1, 1, EE.playFor("2026-12-02")), EE.scoreTrack(2, 1, EE.playFor("2026-12-02"))].join(), ",0,0,250,0,375");
t("dec14 round result uses scoreTrack and shows a partial-credit line", /const pts = scoreTrack\(hits, idx, play\);/.test(fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8")) && /Found \{1\} of \{2\}/.test(fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8")), true);
t("dec14 partial-credit strings have Spanish", (() => { const I = require(path.join(root, "i18n.js")); return /^Dos rondas/.test(I.ES["Two rounds. In each round, finding both orange dots scores {0}, finding one scores {1}, and finding none scores 0."] || "") && /^Ronda/.test(I.ES["Round {0} · Found {1} of {2} · +{3}"] || ""); })(), true);
console.log(fail ? "dec14.test.js: " + fail + " failed, " + pass + " passed" : "dec14.test.js: all pass (" + pass + ")");
if (fail) process.exitCode = 1;
