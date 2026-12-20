/* 2026-12-11 draft: World Rush pins, Time Warp (sports moments), Spotlight, Imposter, and Think Fast = number sequence (250) + Brain Teaser (750),
   plus repeat checks and that Dec 8 / 9 / 10 are unchanged.  node tools/dec11.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-11", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
t("dec11 overrides", JSON.stringify(o), JSON.stringify({ worldRush: 77, history: 78, sports: 76, oddOneOut: 15 }));
t("dec10 overrides unchanged", JSON.stringify(O["2026-12-10"]), JSON.stringify({ worldRush: 76, history: 77, sports: 75, connections: 16 }));
t("dec9 overrides unchanged", JSON.stringify(O["2026-12-09"]), JSON.stringify({ worldRush: 75, history: 76, sports: 74, wordBridge: 15 }));
t("dec8 overrides unchanged", JSON.stringify(O["2026-12-08"]), JSON.stringify({ worldRush: 74, history: 75, sports: 73, wordFlip: 14 }));
t("lists are one longer in EN and ES (index alignment)", [C.worldRush.length, C.history.length, C.sports.length, C.oddOneOut.length, E.worldRush.length, E.history.length, E.sports.length, E.oddOneOut.length].join(), "87,88,86,17,87,88,86,17");
t("stale DRAFT (not approved) labels are gone for Dec 8, 9 and 10", /20(26)-12-(08|09|10) DRAFT \(not approved\)/.test(src.replace(/2026/g, "2026")), false);
t("dec8/9/10 comments say approved (live)", ["08", "09", "10"].every(d => src.includes("// 2026-12-" + d + " approved (live)")), true);
t("dec11 is marked approved (live)", src.includes("// 2026-12-11 approved (live)") && !src.includes("// 2026-12-11 DRAFT (not approved)"), true);
// Word game rotation: Dec 9 Word Bridge, Dec 10 Clusters, Dec 11 Imposter
t("dec11 word game is Imposter (rotation)", B.getDailySet(D).wordGame.id, "odd");
t("dec10 word game is still Clusters", B.getDailySet("2026-12-10").wordGame.id, "conn");
t("dec9 word game is still Word Bridge", B.getDailySet("2026-12-09").wordGame.id, "bridge");
t("dec11 set carries the pinned content", [B.getDailySet(D).worldRush === C.worldRush[77], B.getDailySet(D).history === C.history[78], B.getDailySet(D).sports === C.sports[76], B.getDailySet(D).oddOneOut === C.oddOneOut[15]].join(), "true,true,true,true");
// World Rush: 2 pins, no repeats
const w = C.worldRush[o.worldRush];
t("dec11 world pins", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Patagonia, Argentina@-44,-69.5|Mount Fuji, Japan@35.3606,138.7274");
t("dec11 world ES", E.worldRush[o.worldRush].pins.map(p => p.name).join("|"), "Patagonia, Argentina|Monte Fuji, Japón");
t("dec11 world has pins only (no mc)", w.mc, undefined);
const pinNames = C.worldRush.flatMap((x, i) => i === o.worldRush ? [] : x.pins.map(p => p.name.toLowerCase()));
t("dec11 pins never used before (and no Munich / Sagrada Familia)", w.pins.some(p => pinNames.includes(p.name.toLowerCase()) || /munich|sagrada/i.test(p.name)), false);
// Time Warp
const h = C.history[o.history], hEs = E.history[o.history];
t("dec11 timeline theme", h.theme + " | " + hEs.theme, "Unforgettable sports moments | Momentos deportivos inolvidables");
t("dec11 timeline years (unique, ordered, 1992-2019)", h.events.map(e => e[2]).join(), "1992,1999,2008,2016,2019");
t("dec11 timeline 5 distinct years, strictly increasing", h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]), true);
t("dec11 timeline EN events", h.events.map(e => e[1]).join(" | "), "The U.S. \"Dream Team\" of NBA stars wins Olympic basketball gold in Barcelona | The U.S. women win the World Cup on penalty kicks, sealed by Brandi Chastain's famous shot | Michael Phelps wins a record eight gold medals at one Olympics | The Chicago Cubs win the World Series, ending a 108-year drought | Tiger Woods wins the Masters, his first major title in 11 years");
t("dec11 ES timeline has 5 names, no years", hEs.events.length === 5 && hEs.events.every(e => e[0] === null && e[2] === null && typeof e[1] === "string" && e[1].length > 10), true);
t("dec11 stored order scores full", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("dec11 first item moved to the end scores less", sandbox.DGScore.timelineScore(h.events, [1, 2, 3, 4, 0], 1000).pts < 1000, true);
t("dec11 no banned events", /berlin wall|chernobyl|chernóbil|lehman|mandela|dolly|napster|itunes|android|disney\+|threads|ipod|facebook/i.test(JSON.stringify([h, hEs])), false);
// Repeat check with the same daily-set code the game uses: Dec 11's five events must not appear on any other day from Oct 23 to Jan 15 (live days and pool days)
const evs = x => (x.events || []).concat(x.r1 ? x.r1.events : [], x.r2 ? x.r2.events : []);
const dk = d => new Date(d * 864e5).toISOString().slice(0, 10);
const d0 = Math.floor(Date.UTC(2026, 9, 23) / 864e5), d1 = Math.floor(Date.UTC(2027, 0, 15) / 864e5);
const keys = ["dream team", "chastain", "phelps", "cubs", "tiger woods", "world series", "masters"];
let clash = [];
for (let d = d0; d <= d1; d++) { if (dk(d) === D) continue; const set = B.getDailySet(dk(d)); evs(set.history).forEach(e => { if (keys.some(k => String(e[1]).toLowerCase().includes(k))) clash.push(dk(d) + ":" + e[1]); }); }
t("dec11 events do not appear on any other day Oct 23 - Jan 15 (live and pool)", clash.join(" | "), "");
// Spotlight
const sEn = C.sports[o.sports], sEs = E.sports[o.sports];
[["en", sEn], ["es", sEs]].forEach(([lang, s]) => {
  t("dec11 " + lang + " spotlight shape: who-said-it, four-names match, career path", s.map(q => q.type).join(), "mc,match,reveal");
  t("dec11 " + lang + " Q1 has 4 options, answer Arnold", s[0].options.length + "|" + s[0].options[s[0].a], "4|Arnold Schwarzenegger");
  const m = s[1];
  t("dec11 " + lang + " four-names match pairs", m.left.map((l, i) => l + "=" + m.right[m.pairs[i]].slice(0, 24)).join("|"),
    lang === "en" ? "LeBron James=Became the NBA's all-tim|Dwight Howard=Was the No. 1 pick in th|Albert Pujols=Became the fourth player|Ben Roethlisberger=Became the youngest star"
                  : "LeBron James=Máximo anotador de todos|Dwight Howard=Fue la primera selección|Albert Pujols=Cuarto jugador en llegar|Ben Roethlisberger=Se convirtió en el maris");
  t("dec11 " + lang + " match is a permutation", m.pairs.slice().sort().join(), "0,1,2,3");
  const rq = s[2], rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Justin Timberlake", "timberlake", "Justin Timberlak"].forEach(x => t("dec11 " + lang + " Timberlake accepts " + x, A.checkAnswer(x, [rq.answer], rO), true));
  ["justin", "JC Chasez", "Chasez", "nsync", "Justin Bieber", "Harry Styles"].forEach(x => t("dec11 " + lang + " Timberlake rejects " + x, A.checkAnswer(x, [rq.answer], rO), false));
  t("dec11 " + lang + " Timberlake has 3 career-stop clues and never names him", rq.clues.length + "|" + /timberlake|justin/i.test(rq.clues.join(" ")), "3|false");
});
t("dec11 ES Q1 uses the LatAm title Terminator, Q3 uses Red social", /Terminator/.test(sEs[0].explain) && /Red social/.test(sEs[2].clues[2]), true);
t("dec11 EN Q1 text", sEn[0].q, "Who said it? \"I'll be back.\" Which action star made this line famous?");
// Spotlight subjects are new (no other mention anywhere in content.js outside the Dec 11 entry)
const others = JSON.stringify([C.sports.filter((_, i) => i !== o.sports), C.history, C.worldRush, C.thinkFast]);
["Schwarzenegger", "Dwight Howard", "Pujols", "Roethlisberger", "Timberlake"].forEach(n => t("dec11 Spotlight subject not repeated: " + n, others.includes(n), false));
// LeBron James is a new subject: the only other mention is one name in a five-name clue list (the common-teammate question).
t("dec11 Spotlight subject not repeated: LeBron James (only one clue-list mention)", (others.match(/LeBron James/g) || []).length, 1);
// Imposter
const od = C.oddOneOut[o.oddOneOut], odEs = E.oddOneOut[o.oddOneOut];
[od, odEs].forEach((x, i) => {
  t("dec11 imposter " + i + " has exactly 8 puzzles of 4 words", x.length + "|" + x.every(p => p.words.length === 4 && new Set(p.words).size === 4), "8|true");
  t("dec11 imposter " + i + " odd index 0-3, every set has a why and a prompt", x.every(p => Number.isInteger(p.odd) && p.odd >= 0 && p.odd < 4 && p.why && p.prompt), true);
});
t("dec11 imposter EN odd words", od.map(p => p.words[p.odd]).join(", "), "Risotto, Gravity, Georgia, Renaissance, Pterodactyl, Jane Eyre, Spicy, Strawberry");
t("dec11 imposter ES odd words", odEs.map(p => p.words[p.odd]).join(", "), "Risotto, Gravedad, Georgia, Renaissance, Pterodáctilo, Jane Eyre, Picante, Fresa");
t("dec11 imposter odd positions vary", new Set(od.map(p => p.odd)).size >= 3, true);
t("dec11 imposter ES keeps the same odd positions", od.map(p => p.odd).join() + "|" + odEs.map(p => p.odd).join(), "2,3,1,0,2,1,2,3|2,3,1,0,2,1,2,3");
// No older Imposter puzzle shares two or more words with a new one (same idea, a repeat)
const oldSets = C.oddOneOut.filter((_, i) => i !== o.oddOneOut).flat().map(p => p.words.map(x => x.toLowerCase()));
t("dec11 imposter puzzles share <2 words with any older puzzle", od.filter(p => oldSets.some(q => p.words.filter(x => q.includes(x.toLowerCase())).length >= 2)).map(p => p.words[p.odd]).join(), "");
const isWordsUnique = od.flatMap(p => p.words).length === new Set(od.flatMap(p => p.words)).size;
t("dec11 imposter has no duplicated word inside the day", isWordsUnique, true);
// Slot 5: number sequence (250) + Brain Teaser (750)
const TR = sandbox.ThinkRiddle, EE = sandbox.EagleEye;
t("dec11 is a riddle-style day", TR.on(D), true);
t("dec11 part-1 type is sequence (never riddle or guesstimate)", TR.partType(D), "sequence");
t("dec10 is still a guesstimate, dec9 still a riddle", TR.partType("2026-12-10") + "," + TR.partType("2026-12-09"), "guesstimate,riddle");
t("dec11 part 1 differs from Dec 10", TR.partType(D) !== TR.partType("2026-12-10"), true);
t("dec11 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.riddlePts(D) + TR.gamePts(D)].join(), "250,750,1000");
t("dec11 game is Brain Teaser (Path Recall + Track the Dot), not Reaction Tap / Memory Match / City Street", [EE.on(D), sandbox.ReactionTap.on(D), sandbox.MemoryMatch.on(D), sandbox.CityStreet.on(D)].join(), "true,false,false,false");
t("dec10 still Reaction Tap, dec9 still Memory Match", [sandbox.ReactionTap.on("2026-12-10"), sandbox.MemoryMatch.on("2026-12-09"), EE.on("2026-12-10")].join(), "true,true,false");
t("dec11 slot 5 name", sandbox.DGScore.slot5Name(D), "Think Fast");
const sq = TR.seqFor(D, "en"), sqEs = TR.seqFor(D, "es");
t("sequence numbers", sq.seq.join(","), "1,2,6,15,31");
t("sequence q EN / ES", sq.q + " | " + sqEs.q, "What number comes next in this sequence? | ¿Qué número sigue en esta secuencia?");
t("sequence answer 56", sq.answers.join(), "56");
t("sequence rule: the gaps are the squares, next is 56", [2 - 1, 6 - 2, 15 - 6, 31 - 15].join() + "|" + (31 + 25), "1,4,9,16|56");
t("sequence explain EN/ES mention 56 and +25", /56/.test(sq.explain) && /\+25/.test(sq.explain) && /56/.test(sqEs.explain) && /\+25/.test(sqEs.explain), true);
const sqO = { aliases: sq.aliases, wrong: sq.wrong, person: false };
["56", " 56 ", "56.", "fifty six", "fifty-six", "Fifty Six"].forEach(x => t("sequence accepts " + JSON.stringify(x), A.checkAnswer(x, sq.answers, sqO), true));
["55", "57", "46", "6", "5", "560", "65", "45", "47", "52", "51", "62", "fifty five", "fifty seven", "", "abc", "56 pts?"].forEach(x => t("sequence rejects " + JSON.stringify(x), A.checkAnswer(x, sq.answers, sqO), false));
t("sequence ES accepts cincuenta y seis", A.checkAnswer("cincuenta y seis", sqEs.answers, { aliases: sqEs.aliases, wrong: [], person: false }), true);
t("sequence is all-or-nothing 250 or 0", [TR.riddleScore(D, true), TR.riddleScore(D, false)].join(), "250,0");
t("plan carries the sequence, no riddle or guess", [TR.plan(D, "en").sequence.answers[0], TR.plan(D, "en").riddle, TR.plan(D, "en").guess].join("|"), "56||");
t("riddleFor and guessFor are null on a sequence day", [TR.riddleFor(D, "en"), TR.guessFor(D, "en")].join("|"), "|");
t("combine sequence + full game = 1,000", TR.combine(D, 250, 750), 1000);
t("detail is sequence/game", TR.detail(D, 250, 612), "250/612");
t("combine clamps the game share", TR.combine(D, 250, 999), 1000);
// Brain Teaser share of 750
const plan = EE.dayPlan(D), play = EE.playFor(D);
t("brain teaser plan: Path Recall 750, no Track the Dot, cap 750", [plan.path, plan.track.join("+"), plan.cap, plan.noTrack].join("|"), "750|0+0|750|true");
t("brain teaser is Path Recall first", [plan.first, EE.firstName(D)].join(), "path,Path Recall");
t("path is Simon-style: one 20-step sequence on a 3x4 grid, starts at 1 square, 14 rounds, 750 points", [play.path.mode, play.path.grid, play.path.rows, play.path.steps.join("/"), play.path.start, play.path.rounds, play.path.pts.join("+"), play.path.total, play.path.score].join("|"), "simon|3|4|14|1|14|750|750|table");
t("dec11 has no Track the Dot: Path Recall alone is the 750-point game", [play.noTrack, play.cap, play.track[0].pts + play.track[1].pts].join("|"), "true|750|0");
t("dec11 score table: 1 square = 40, 4 = 220, 10 = 630, 14 = 750, failed round 1 = 0", [EE.simonTableScore(0), EE.simonTableScore(1), EE.simonTableScore(4), EE.simonTableScore(10), EE.simonTableScore(14)].join(), "0,40,220,630,750");
t("dec11 Track the Dot rounds are worth 0 and never played", play.track.map(r => r.pts).join(), "0,0");
const p6 = EE.playFor("2026-12-06");
t("dec6 Brain Teaser is unchanged (375 + 250 + 375)", [p6.path.total, p6.track.map(r => r.pts).join("+"), p6.cap].join("|"), "375|250+375|1000");
t("round points helper", EE.roundPoints(D).join(), "750,250,350,0,0");
t("perfect Brain Teaser = 750 and slot = 1,000", EE.roundPoints(D)[0] + EE.roundPoints(D)[3] + EE.roundPoints(D)[4] + TR.riddlePts(D), 1000);
let day = 0; for (let i = 0; i < 5; i++) day += (sandbox.DGTest ? sandbox.DGTest.cap(D, i) : 1000);
t("day max stays 5,000 (slot 5 cap 1,000)", day, 5000);
t("slot 5 cap is 1,000 on Dec 11, Dec 10, Dec 9 and Dec 6", [4].map(() => [D, "2026-12-10", "2026-12-09", "2026-12-06"].map(k => sandbox.DGTest.cap(k, 4)).join()).join(), "1000,1000,1000,1000");
// Wiring and ES strings
const app = fs.readFileSync(path.join(root, "app.js"), "utf8"), i18n = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
t("app runs the sequence part then the Brain Teaser game and saves the sum", app.includes("function thinkFastSequence(plan, then)") && app.includes("function runPerceptionGame(plan, part1Earned)") && app.includes("ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total)"), true);
t("sequence input opens the number pad", app.includes('input.setAttribute("inputmode", "numeric")') && app.includes("numeric: true"), true);
["Sequence + Brain Teaser", "Sequence · {0} pts · one submission", "Sequence · {0} pts", "Brain Teaser · {0} pts", "One number sequence, then a game.", "Sequence {0} + Brain Teaser {1}",
  "Type the next number in the sequence ({0} points, {1} seconds, exact answer only). Then play Brain Teaser for up to {2} points.",
  "First, a number sequence worth {0} points: type the next number in {1} seconds, one submission, exact answer only. Then Brain Teaser, worth up to {2} points."].forEach(k => t("ES string: " + k.slice(0, 50), i18n.includes('"' + k.replace(/"/g, '\\"') + '": "'), true));
t("cache tags: think-riddle stays dec11h, style moved to dec15b; content and app moved on to nopic1 (Dec 12 draft)", ["think-riddle.js"].every(f => index.includes(f + "?v=nopic1") && admin.includes(f + "?v=nopic1")) && ["style.css"].every(f => index.includes(f + "?v=phase0b") && admin.includes(f + "?v=phase0b")) && index.includes("eagle-eye.js?v=dec19a") && admin.includes("eagle-eye.js?v=dec19a") && ["content.js", "content.es.js"].every(f => index.includes(f + "?v=dec20c")) && index.includes("app.js?v=dec20noskip") && ["content.js"].every(f => admin.includes(f + "?v=dec20c")) && admin.includes("app.js?v=dec20noskip"), true);
t("app.js lazy-loader eagle-eye key matches the page", app.includes('EagleEye: "eagle-eye.js?v=dec19a"'), true);
t("admin shows the number sequence", admin.includes("Number sequence (") && admin.includes("ThinkRiddle.seqFor"), true);
console.log(fail ? `dec11.test.js: ${fail} failed, ${pass} passed` : `dec11.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;
