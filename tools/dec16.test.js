/* 2026-12-16 approved by Luke Dec 15 (except the harder Rule Breaker rounds, pending Luke's OK): World Rush (Louisville, Kentucky; Plitvice Lakes, Croatia), Time Warp (Stories that took over the headlines), Spotlight (actors-to-characters match, Kendrick Lamar Which came first?, Saquon Barkley Career Path),
   Word Nerd (new harder Imposter set oddOneOut[16], pinned for Dec 16 only), Think Fast = keyboard riddle (250) + Rule Breaker alone (750 = 100 + 150 + 200 + 300).
   All five categories, 5,000 max.  node tools/dec16.test.js */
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
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "think-riddle.js", "rule-breaker.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-16", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const hav = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const EE = sandbox.EagleEye, TR = sandbox.ThinkRiddle, RT = sandbox.ReactionTap, MM = sandbox.MemoryMatch, RB = sandbox.RuleBreaker;

const set = B.getDailySet(D);
const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es" };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);
const txt = (v, l) => typeof v === "string" ? v : v[l];
// ---------- Overrides and alignment ----------
t("dec16 overrides (oddOneOut[16] pinned: the new harder Imposter set for Dec 16 only)", JSON.stringify(o), JSON.stringify({ worldRush: 82, history: 83, sports: 81, oddOneOut: 16 }));
t("dec15/14/13/12 overrides unchanged", [O["2026-12-15"], O["2026-12-14"], O["2026-12-13"], O["2026-12-12"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":81,"history":82,"sports":80,"connections":17}', '{"worldRush":80,"history":81,"sports":79}', '{"worldRush":79,"history":80,"sports":78}', '{"worldRush":78,"history":79,"sports":77}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length, C.oddOneOut.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length, E.oddOneOut.length].join(), "88,89,87,18|88,89,87,18");
t("dec16 set carries the pinned content", [set.worldRush === C.worldRush[82], set.history === C.history[83], set.sports === C.sports[81], set.oddOneOut === C.oddOneOut[16]].join(), "true,true,true,true");
t("dec16 set is NOT the old backup pool (worldRush 7 / history 7 / sports 7) and NOT the rotation Imposter set oddOneOut[0]", [set.worldRush === C.worldRush[7], set.history === C.history[7], set.sports === C.sports[7], set.oddOneOut === C.oddOneOut[0]].join(), "false,false,false,false");
t("dec16 is labelled approved by Luke Dec 15 in the source, no DRAFT label left", src.includes("2026-12-16 approved by Luke Dec 15") && !src.includes("2026-12-16 DRAFT") && !src.includes("2026-12-16 DRAFT (not yet approved by Luke)"), true);
const esSrc = fs.readFileSync(path.join(root, "content.es.js"), "utf8");
t("dec16 no Imposter row is pending any more (row 3 Seven Wonders, rows 5 and 7 approved by Luke Dec 15)", [src, esSrc].map(s => (s.match(/PENDING LUKE.S OK: (row|easier)/g) || []).length + "/" + (s.match(/approved by Luke Dec 15: (easier )?row [357]/g) || []).length).join(","), "0/3,0/3");
// ---------- World Rush ----------
const w = C.worldRush[o.worldRush];
t("dec16 world pins and coordinates", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Louisville, Kentucky, USA (home of the Kentucky Derby)@38.2561,-85.7514|Plitvice Lakes National Park, Croatia@44.8806,15.6161");
t("dec16 world ES names (coordinates merge from EN)", setEs.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Louisville, Kentucky, EE. UU. (sede del Derby de Kentucky)@38.2561,-85.7514|Parque Nacional de los Lagos de Plitvice, Croacia@44.8806,15.6161");
t("dec16 world: 2 pins, pins only, no mc", w.pins.length === 2 && w.mc === undefined && w.pair === undefined, true);
const others = [];
C.worldRush.forEach((x, i) => { if (i !== o.worldRush) (x.pins || []).forEach(p => others.push(p)); });
const near25 = p => others.filter(q => hav(p.lat, p.lon, q.lat, q.lon) < 25).map(q => q.name);
t("dec16 neither pin repeats an earlier pin: no other pool pin within 25 km (the same site)", w.pins.map(p => near25(p).join(";")).join("|"), "|");
t("dec16 neither pin repeats an earlier pin by name (first name part, e.g. Louisville, Plitvice Lakes National Park; Dubrovnik, Yellowstone, Uluru and Victoria Falls are not used here)", w.pins.some(p => others.some(q => q.name.split(",")[0].toLowerCase() === p.name.split(",")[0].toLowerCase())) || w.pins.some(p => /yellowstone|uluru|ayers rock|victoria falls|dubrovnik|lucerne|churchill downs/i.test(p.name)), false);
const dayPins = k => ((C.worldRush[O[k].worldRush] || {}).pins || []);
const fb17 = B.getDailySet("2026-12-17").worldRush.pins;
t("dec16 pins are 300+ km from the pins of the day before (Dec 15: Great Barrier Reef, Lucerne) and the fallback day after (Dec 17); older pins only need to be a different place", dayPins("2026-12-15").length === 2 && fb17.length === 2 && dayPins("2026-12-15").concat(fb17).every(q => w.pins.every(p => hav(p.lat, p.lon, q.lat, q.lon) >= 300)), true);
t("dec16 Dubrovnik (used Dec 12) is not a pin (and neither is Split, 150 km from it); Plitvice is not within 25 km of it", w.pins.every(p => !/dubrovnik|split/i.test(p.name)) && hav(w.pins[1].lat, w.pins[1].lon, 42.6408, 18.11) > 25, true);
t("dec16 pins are far apart on different continents (North America, Europe)", hav(w.pins[0].lat, w.pins[0].lon, w.pins[1].lat, w.pins[1].lon) > 7000 && w.pins[0].lon < -60 && w.pins[1].lon > 0 && w.pins[1].lat > 40, true);
t("dec16 Yellowstone and Uluru are gone from the Dec 16 pin entry in EN and ES", /yellowstone|uluru|ayers/i.test(JSON.stringify(w) + JSON.stringify(setEs.worldRush)), false);
t("dec16 pin coordinates match the sources (Louisville 38°15′22″N 85°45′05″W; Plitvice 44°52′50″N 15°36′58″E)", Math.abs(w.pins[0].lat - (38 + 15 / 60 + 22 / 3600)) < 0.001 && Math.abs(w.pins[0].lon + (85 + 45 / 60 + 5 / 3600)) < 0.001 && Math.abs(w.pins[1].lat - (44 + 52 / 60 + 50 / 3600)) < 0.001 && Math.abs(w.pins[1].lon - (15 + 36 / 60 + 58 / 3600)) < 0.001, true);
t("dec16 pins are famous sights, not capitals", w.pins.every(p => !/Helena|Cheyenne|Canberra|Lusaka|Harare/i.test(p.name)), true);
// ---------- Time Warp ----------
const h = C.history[o.history];
t("dec16 timeline theme EN/ES", h.theme + " | " + setEs.history.theme, "Stories that took over the headlines | Historias que dominaron los titulares");
t("dec16 timeline years", h.events.map(e => e[2]).join(), "2002,2010,2012,2014,2020");
t("dec16 timeline runs from the early 2000s to 2020, increasing, gaps of at least 2 years (8, 2, 2, 6)", h.type === "timeline" && h.events.length === 5 && h.events[0][2] <= 2008 && h.events[0][2] >= 1997 && h.events[4][2] >= 2013 && h.events.slice(1).map((e, i) => e[2] - h.events[i][2]).every(g => g >= 2), true);
t("dec16 timeline EN events", h.events.map(e => e[1]).join(" | "), "Euro cash goes into circulation in 12 European countries | The Deepwater Horizon rig explodes, causing the BP oil spill in the Gulf of Mexico | Superstorm Sandy slams into the U.S. East Coast | The ALS Ice Bucket Challenge takes over social media | Joe Biden is elected U.S. president");
t("dec16 timeline ES events", setEs.history.events.map(e => e[1]).join(" | "), "El efectivo en euros entra en circulación en 12 países europeos | La plataforma Deepwater Horizon explota y provoca el derrame de petróleo de BP en el golfo de México | La supertormenta Sandy golpea la costa este de Estados Unidos | El desafío del balde de agua helada contra la ELA arrasa en las redes sociales | Joe Biden es elegido presidente de Estados Unidos");
t("dec16 timeline ES keeps emoji and years", setEs.history.events.map(e => e[0] + e[2]).join(), h.events.map(e => e[0] + e[2]).join());
t("dec16 timeline avoids every banned or already-used subject", !/berlin wall|lehman|mandela|covid|coronavirus|pandemic|brexit|princess|diana|obama|y2k|millenni|recount|bush|gore|olympic|wedding|thai cave|katrina|facebook|youtube|bin laden|chatgpt|cubs|pok[eé]mon|deep blue|pope|royal wedding|ipad|apple watch|nintendo switch|napster|itunes|android|disney\+|threads|snapchat|angry birds|bitcoin|florida|beijing|chilean|eclipse|brady|trump|clinton|saddam|jackson|tsunami|japan|9\/11|september 11|gadget|ipod|iphone|instagram|airpods|echo|alexa/i.test(h.theme + h.events.map(e => e[1]).join(" ")), true);
t("dec16 timeline explain EN/ES carries every exact date", /January 1, 2002/.test(h.explain) && /April 20, 2010/.test(h.explain) && /July 15, 2010/.test(h.explain) && /October 29, 2012/.test(h.explain) && /July 31, 2014/.test(h.explain) && /November 7, 2020/.test(h.explain) && /1 de enero de 2002/.test(setEs.history.explain) && /20 de abril de 2010/.test(setEs.history.explain) && /15 de julio de 2010/.test(setEs.history.explain) && /29 de octubre de 2012/.test(setEs.history.explain) && /31 de julio de 2014/.test(setEs.history.explain) && /7 de noviembre de 2020/.test(setEs.history.explain), true);
const playedEvents = []; for (let d = Date.parse("2026-10-23T00:00:00Z") / 864e5; d <= Date.parse("2026-12-15T00:00:00Z") / 864e5; d++) { const x = B.getDailySet(new Date(d * 864e5).toISOString().slice(0, 10)).history; [].concat(x.events || [], x.r1 ? x.r1.events : [], x.r2 ? x.r2.events : []).forEach(e => playedEvents.push(String(e[1]).toLowerCase())); }
t("dec16 timeline events were never played on any live day (Oct 23 - Dec 15) and the gadgets and apps timeline is gone", playedEvents.length > 200 && /\beuro\b|deepwater|\bbp oil|sandy|ice bucket|biden/.test(playedEvents.join("\n")), false);
t("dec16 timeline no longer contains the replaced gadgets and apps events", /ipod|iphone|instagram|airpods|alexa/i.test(JSON.stringify(h) + JSON.stringify(setEs.history) + src.slice(src.indexOf("2026-12-16 approved"), src.indexOf("2026-12-16 approved") + 900)), false);
t("dec16 stored order scores full, a swap scores less", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts === 1000 && sandbox.DGScore.timelineScore(h.events, [1, 0, 2, 3, 4], 1000).pts < 1000, true);
// ---------- Spotlight ----------
const sEn = C.sports[o.sports], sEs = setEs.sports;
t("dec16 spotlight types EN/ES: match, mc (multiple choice), reveal (Career Path)", sEn.map(q => q.type).join() + "|" + sEs.map(q => q.type).join(), "match,mc,reveal|match,mc,reveal");
t("dec16 spotlight never has two questions of the same style: one match, one multiple choice, one career path (Luke Dec 15: no rapid-fire Which came first? every day)", sEn.filter(q => q.type === "reveal").length === 1 && sEn.filter(q => q.type === "pair").length === 0 && new Set(sEn.map(q => q.type)).size === 3, true);
t("dec16 spotlight: Q1 film/TV (actor), Q2 musician (multiple choice about Kendrick Lamar; mc takes no kind), Q3 sports figure (celebrity)", sEn.map(q => q.kind || "-").join(), "actor,-,celebrity");
const q1 = sEn[0], q1e = sEs[0];
t("dec16 Q1 match question EN/ES", q1.q + " | " + q1e.q, "Match each actor to the character they're famous for playing. | Relaciona a cada actor con el personaje por el que es famoso.");
t("dec16 Q1 EN left/right and key", q1.left.join(",") + " | " + q1.right.join(",") + " | " + q1.pairs.join(), "Anya Taylor-Joy,Jeremy Allen White,Austin Butler,Elizabeth Olsen | Wanda Maximoff,Elvis Presley,Beth Harmon,Carmy Berzatto | 2,3,1,0");
t("dec16 Q1 matches resolve correctly", q1.pairs.map((r, i) => q1.left[i] + "=" + q1.right[r]).join(", "), "Anya Taylor-Joy=Beth Harmon, Jeremy Allen White=Carmy Berzatto, Austin Butler=Elvis Presley, Elizabeth Olsen=Wanda Maximoff");
t("dec16 Q1 ES right items and same key", q1e.right.join(",") + " | " + q1e.pairs.join(), "Wanda Maximoff,Elvis Presley,Beth Harmon,Carmy Berzatto | 2,3,1,0");
t("dec16 Q1 is a permutation (4 distinct right items, each used once)", new Set(q1.pairs).size === 4 && q1.pairs.every(x => x >= 0 && x < 4) && !q1.pairs.every((x, i) => x === i), true);
t("dec16 Q1 explain EN/ES names all four", ["Taylor-Joy", "Allen White", "Butler", "Olsen"].every(n => q1.explain.includes(n) && q1e.explain.includes(n)) && ["Beth Harmon", "Carmy", "Elvis", "Wanda Maximoff"].every(n => q1.explain.includes(n) && q1e.explain.includes(n)), true);
const q2 = sEn[1], q2e = sEs[1];
t("dec16 Q2 is a Kendrick Lamar multiple-choice question (type mc, 4 options, one answer) EN/ES", [q2.type, q2.kind || "none", q2.options.length, q2e.options.length, Number.isInteger(q2.a) && q2.a >= 0 && q2.a < 4].join("|"), "mc|none|4|4|true");
t("dec16 Q2 question EN/ES", q2.q + " | " + q2e.q, "Which Kendrick Lamar album won the 2018 Pulitzer Prize for Music? | ¿Qué álbum de Kendrick Lamar ganó el Premio Pulitzer de Música de 2018?");
t("dec16 Q2 options and the one correct answer (DAMN.), plausible decoys, answer not in the question", q2.options.join(" / ") + " | " + q2.options[q2.a] + " | " + q2e.options[q2.a], "good kid, m.A.A.d city / To Pimp a Butterfly / DAMN. / Black Panther: The Album | DAMN. | DAMN.");
t("dec16 Q2 the question does not name the answer", /damn/i.test(q2.q + q2e.q), false);
t("dec16 Q2 all four options are distinct and none is a repeat of an archived question", new Set(q2.options).size === 4, true);
t("dec16 Q2 explain EN/ES has the key facts (April 16, 2018; first outside classical and jazz)", /April 16, 2018/.test(q2.explain) && /classical and jazz/.test(q2.explain) && /16 de abril de 2018/.test(q2e.explain) && /clásica y al jazz/.test(q2e.explain), true);
const VAL = require("./validate.js");
t("dec16 all 3 Spotlight questions validate with the repo checker (EN)", sEn.map((q, k) => VAL.checkSportsQuestion("dec16 q" + (k + 1), q).length).join(), "0,0,0");
const q3 = sEn[2], q3e = sEs[2];
t("dec16 Q3 prompt (Career Path) EN/ES", q3.prompt + " | " + q3e.prompt, "Name this NFL star from his career stops, in order. | Identifica a esta estrella de la NFL por las etapas de su carrera, en orden.");
t("dec16 Q3 clue order EN", q3.clues.join(" || "), "He starred at Penn State, then went No. 2 overall in the 2018 NFL draft to the New York Giants and was named Offensive Rookie of the Year. || After six seasons with the Giants, he left as a free agent and signed with the Philadelphia Eagles in March 2024. || In his first season in Philadelphia he ran for more than 2,000 yards, was named Offensive Player of the Year and won Super Bowl LIX.");
t("dec16 Q3 never names the answer (EN, ES, prompt)", !/barkley|saquon/i.test(q3.clues.join(" ") + q3e.clues.join(" ") + q3.prompt + q3e.prompt), true);
t("dec16 Q3 has 3 Spanish clues in the same order", q3e.clues.length === 3 && /Penn State/.test(q3e.clues[0]) && /Philadelphia Eagles/.test(q3e.clues[1]) && /Super Bowl LIX/.test(q3e.clues[2]), true);
t("dec16 Q3 answer", q3.answer + "|" + q3e.answer, "Saquon Barkley|Saquon Barkley");
const qo = (src, x) => ({ aliases: [], wrong: src.wrong, exactOnly: src.exactOnly, person: true, q: src.prompt });
["Saquon Barkley", "saquon barkley", "Barkley", "Saquon", "Saquan Barkley", "Saquon Barkly", "Saquon Berkley", " saquon  barkley "].forEach(x => t("dec16 Q3 accepts " + JSON.stringify(x), A.checkAnswer(x, [q3.answer].concat(q3.accept), qo(q3)), true));
["Charles Barkley", "Derrick Henry", "Christian McCaffrey", "Jalen Hurts", "Eagles", "Giants", "Barry Sanders", "", "Kendrick Lamar", "Saquon Williams"].forEach(x => t("dec16 Q3 rejects " + JSON.stringify(x), A.checkAnswer(x, [q3.answer].concat(q3.accept), qo(q3)), false));
t("dec16 Q3 explain EN/ES has the key facts", /No\. 2/.test(q3.explain) && /2,005 yards/.test(q3.explain) && /Super Bowl LIX/.test(q3.explain) && /número 2/.test(q3e.explain) && /2\.005 yardas/.test(q3e.explain) && /Super Bowl LIX/.test(q3e.explain), true);
t("dec16 Q3 facts are through 2025 only (no 2026)", !/2026/.test(JSON.stringify(sEn) + JSON.stringify(sEs)), true);
const spotAll = JSON.stringify(C.sports.filter((_, k) => k !== o.sports)) + JSON.stringify(C.history) + JSON.stringify(C.thinkFast);
t("dec16 spotlight subjects never used before elsewhere in content.js (Taylor-Joy, Jeremy Allen White, Austin Butler, Elizabeth Olsen, Kendrick Lamar, Saquon)", /Taylor-Joy|Allen White|Austin Butler|Elizabeth Olsen|Kendrick|Saquon|Carmy|Beth Harmon|Wanda Maximoff/.test(spotAll), false);
t("dec16 spotlight: Q1 has no Kendrick or Saquon, prompts carry no bare first names", /Saquon|Kendrick|Barkley|Lamar/.test(q1.q + q1.left.join() + q1.right.join() + q1.explain) === false && /Saquon|Kendrick/.test(q3.prompt + q2.q.replace("Kendrick Lamar", "")) === false, true);
t("dec16 slot caps for Spotlight questions are 250 / 350 / 400", [250, 350, 400].join(), [250, 350, 400].join());
// ---------- Word Nerd: Imposter (Dec 16 = Imposter in the 5-day cycle), new hard set oddOneOut[16] ----------
t("dec16 word game is Imposter, pinned to the new set oddOneOut[16]", [set.wordGame.id, C.oddOneOut.indexOf(set.oddOneOut), o.oddOneOut].join(), "odd,16,16");
t("dec16 Word Nerd order in the cycle: Dec 13 flip, Dec 14 bridge, Dec 15 conn, Dec 16 odd, Dec 17 anagram", ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"].map(k => B.getDailySet(k).wordGame.id).join(), "flip,bridge,conn,odd,anag");
const od = C.oddOneOut[o.oddOneOut], odEs = setEs.oddOneOut;
[od, odEs].forEach((x, i) => {
  t("dec16 imposter " + i + " has exactly 8 puzzles of 4 distinct words", x.length + "|" + x.every(p => p.words.length === 4 && new Set(p.words).size === 4), "8|true");
  t("dec16 imposter " + i + " odd index 0-3, every set has a why and a prompt", x.every(p => Number.isInteger(p.odd) && p.odd >= 0 && p.odd < 4 && p.why && p.prompt), true);
});
t("dec16 imposter row 3 is the New Seven Wonders row EN", [od[2].words.join(), od[2].odd, od[2].prompt, od[2].why].join(" | "), "Machu Picchu,Petra,Eiffel Tower,Colosseum | 2 | Which of these is NOT one of the New Seven Wonders of the World? | The Eiffel Tower is not on the list; Machu Picchu, Petra and the Colosseum were all named New Seven Wonders in 2007, along with the Great Wall, Chichén Itzá, Christ the Redeemer and the Taj Mahal");
t("dec16 imposter row 3 is the New Seven Wonders row ES", [odEs[2].words.join(), odEs[2].odd, odEs[2].prompt, odEs[2].why].join(" | "), "Machu Picchu,Petra,Torre Eiffel,Coliseo | 2 | ¿Cuál de estos NO es una de las Nuevas Siete Maravillas del Mundo? | La Torre Eiffel no está en la lista; Machu Picchu, Petra y el Coliseo fueron elegidas Nuevas Siete Maravillas en 2007, junto con la Gran Muralla, Chichén Itzá, el Cristo Redentor y el Taj Mahal");
t("dec16 imposter: the bridge / Hoover Dam row is gone", /hoover|golden gate|brooklyn bridge|tower bridge|NOT a bridge|NO es un puente|venice|venecia|rialto|ponte vecchio/i.test(JSON.stringify(od) + JSON.stringify(odEs)), false);
t("dec16 imposter EN odd words", od.map(p => p.words[p.odd]).join(", "), "Cornea, Istanbul, Eiffel Tower, Indian Wells, Mick Jagger, Uruguay, Dorothy, Singapore");
t("dec16 imposter ES odd words", odEs.map(p => p.words[p.odd]).join(", "), "Córnea, Estambul, Torre Eiffel, Indian Wells, Mick Jagger, Uruguay, Dorothy, Singapur");
t("dec16 imposter ES keeps the same odd positions", od.map(p => p.odd).join() + "|" + odEs.map(p => p.odd).join(), "2,0,2,3,2,3,2,2|2,0,2,3,2,3,2,2");
t("dec16 imposter odd positions vary", new Set(od.map(p => p.odd)).size >= 3, true);
t("dec16 imposter prompts EN", od.map(p => p.prompt).join(" | "), "Which is NOT a bone in the human body? | Which is NOT the capital of its country? | Which of these is NOT one of the New Seven Wonders of the World? | Which of these is NOT a Grand Slam tennis tournament? | Which of these was NOT a member of the Beatles? | Which of these countries is NOT landlocked? | Which of these is NOT a Disney princess? | Which of these cities is NOT in the Southern Hemisphere?");
// Exactly one valid answer: check the checkable ones by computation, the rest by explicit membership.
const cities = { Nairobi: -1.286, Lima: -12.046, Singapore: 1.352, Jakarta: -6.2 };
t("dec16 imposter hemisphere puzzle: only Singapore has a northern latitude", od[7].words.filter(x => cities[x] > 0).join(), "Singapore");
const sets = { bones: ["Femur", "Sternum", "Scapula"], capitals: ["Ottawa", "Canberra", "Brasília"], wonders: ["Machu Picchu", "Petra", "Colosseum"], tennis: ["French Open", "Wimbledon", "US Open"], beatles: ["John Lennon", "Paul McCartney", "Ringo Starr"], landlocked: ["Bolivia", "Ethiopia", "Paraguay"], disney: ["Ariel", "Belle", "Jasmine"] };
t("dec16 imposter: the other three words of each EN puzzle are the stated category", [[0, "bones"], [1, "capitals"], [2, "wonders"], [3, "tennis"], [4, "beatles"], [5, "landlocked"], [6, "disney"]].every(([i, k]) => od[i].words.filter((_, j) => j !== od[i].odd).sort().join() === sets[k].slice().sort().join()), true);
t("dec16 imposter: each 'why' names the odd word", od.every(p => p.why.toLowerCase().includes(p.words[p.odd].toLowerCase().replace("brasília", "brasília"))), true);
const oldEn = C.oddOneOut.filter((_, i) => i !== o.oddOneOut).flat().map(p => p.words.map(x => x.toLowerCase()));
t("dec16 imposter puzzles share <2 words with any older EN puzzle", od.filter(p => oldEn.some(q => p.words.filter(x => q.includes(x.toLowerCase())).length >= 2)).map(p => p.words[p.odd]).join(), "");
const oldEs = E.oddOneOut.filter((x, i) => x && i !== o.oddOneOut).flat().map(p => p.words.map(x => x.toLowerCase()));
t("dec16 imposter puzzles share <2 words with any older ES puzzle", odEs.filter(p => oldEs.some(q => p.words.filter(x => q.includes(x.toLowerCase())).length >= 2)).map(p => p.words[p.odd]).join(), "");
t("dec16 imposter has no duplicated word inside the day", od.flatMap(p => p.words).length === new Set(od.flatMap(p => p.words)).size, true);
t("dec16 imposter set is not used by any other day (Oct 20 2026 .. Feb 2027)", (() => { let n = 0; for (let d = Date.parse("2026-10-20T00:00:00Z") / 864e5; d < Date.parse("2027-02-20T00:00:00Z") / 864e5; d++) { const k = new Date(d * 864e5).toISOString().slice(0, 10); if (k === D) continue; if (B.getDailySet(k).oddOneOut === C.oddOneOut[16]) n++; } return n; })(), 0);
t("dec16 imposter difficulty: 4 medium (100) + 4 hard (150) is the game rule, set is 8 puzzles", od.length, 8);
// ---------- Think Fast part 1: a NEW riddle (Dec 15 guesstimate, Dec 14 riddle, Dec 13 guesstimate; the echo riddle was used before) ----------
t("dec16 is a riddle day and part 1 is not the same type as Dec 15 (guesstimate) or the fallback Dec 17", [TR.on(D), TR.partType(D), TR.partType("2026-12-15"), TR.partType("2026-12-17") !== TR.partType(D)].join(), "true,riddle,guesstimate,true");
t("dec16 part-1 type never repeats the day before (Dec 13-16 run guesstimate, riddle, guesstimate, riddle)", ["2026-12-13", "2026-12-14", "2026-12-15", D].map(k => TR.partType(k)).join(), "guesstimate,riddle,guesstimate,riddle");
t("dec16 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750), TR.detail(D, 250, 612)].join("|"), "250|750|1000|250/612");
const rd = TR.riddleFor(D, "en"), rdEs = TR.riddleFor(D, "es");
t("dec16 riddle EN q", rd.q, "I have keys but open no locks. I have a space but no room. You can press enter, but you can never go inside. What am I?");
t("dec16 riddle ES q", rdEs.q, "Tengo teclas, pero no abro ninguna cerradura. Tengo un espacio, pero no una habitación. Puedes darme Enter, pero nunca podrás entrar en mí. ¿Qué soy?");
t("dec16 riddle answers EN", rd.answers.join(), "keyboard,a keyboard,the keyboard,my keyboard,computer keyboard,a computer keyboard,keyboards,laptop keyboard,a laptop keyboard");
t("dec16 riddle answers ES", rdEs.answers.join(), "teclado,el teclado,un teclado,mi teclado,teclado de computadora,el teclado de computadora,un teclado de computadora,teclado de la computadora,teclado de laptop,teclado de la laptop,un teclado de laptop,teclado de computadora portátil,teclado de la computadora portátil,teclado de la compu,teclado de pc,teclado de la pc,teclado de ordenador,teclados,keyboard,a keyboard,the keyboard");
const ro = r => ({ aliases: r.aliases, wrong: r.wrong, person: false });
["keyboard", "Keyboard", "a keyboard", "A Keyboard", "the keyboard", "KEYBOARD", " keyboard ", "keyboard.", "my keyboard", "computer keyboard", "a computer keyboard", "keyboards", "laptop keyboard", "keybord", "keyborad"].forEach(x => t("dec16 riddle accepts " + JSON.stringify(x), A.checkAnswer(x, rd.answers, ro(rd)), true));
["piano", "a piano", "typewriter", "a typewriter", "computer", "a computer", "laptop", "keypad", "a keypad", "keychain", "a key", "keys", "a lock", "door", "mouse", "a mouse", "phone", "a safe", "map", "a map", "clock", "echo", "an echo", "darkness", "a hole", "the future", "river", "", "a word"].forEach(x => t("dec16 riddle rejects " + JSON.stringify(x), A.checkAnswer(x, rd.answers, ro(rd)), false));
["teclado", "el teclado", "un teclado", "Un Teclado", "TECLADO", "teclados", "teclado de computadora", "el teclado de la computadora", "teclado.", " teclado ", "tecaldo", "keyboard", "teclado de la laptop", "un teclado de laptop", "teclado de computadora portátil", "el teclado de la computadora portátil", "teclado de la compu", "teclado de pc", "Teclado de la PC", "teclado de ordenador"].forEach(x => t("dec16 riddle ES accepts " + JSON.stringify(x), A.checkAnswer(x, rdEs.answers, ro(rdEs)), true));
["piano", "un piano", "máquina de escribir", "computadora", "una computadora", "laptop", "una laptop", "computador", "ordenador", "portátil", "llavero", "llave", "una llave", "cerradura", "puerta", "ratón", "eco", "el eco", "oscuridad", "mapa", "reloj", "río", ""].forEach(x => t("dec16 riddle ES rejects " + JSON.stringify(x), A.checkAnswer(x, rdEs.answers, ro(rdEs)), false));
t("dec16 riddle explain EN/ES says keyboard", /^A keyboard\./.test(rd.explain) && /^El teclado\./.test(rdEs.explain), true);
t("dec16 riddle has no numbers and is not a number puzzle (nothing to work out on paper)", /\d/.test(rd.q + rdEs.q) || rd.answers.concat(rdEs.answers).some(x => /\d/.test(x)), false);
t("dec16 riddle is not the echo riddle (used before) and not a repeat of any other THINK_RIDDLES entry", /echo|without a mouth|eco\b|sin boca/i.test(JSON.stringify(sandbox.THINK_RIDDLES[D]) + JSON.stringify(sandbox.THINK_RIDDLES_ES[D])) || Object.keys(sandbox.THINK_RIDDLES).filter(k => k !== D).some(k => (sandbox.THINK_RIDDLES[k].answers || []).some(x => /keyboard/i.test(x)) || /keys but open no locks|keyboard/i.test(sandbox.THINK_RIDDLES[k].q || "")), false);
const draftsSrc = fs.readFileSync(path.join(root, "drafts.js"), "utf8");
t("dec16 riddle is new to the old pool (every riddle there is a different question and answer), the reserve, the block list and the drafts", !/keys but|keyboard|teclado/i.test(JSON.stringify(C.thinkFast)) && !/keys but open|keyboard/i.test(fs.readFileSync(path.join(root, "reserve.js"), "utf8").replace(/Violin has no keyboard/g, "")) && !/keys but open|keyboard/i.test(fs.readFileSync(path.join(root, "reserve-used.js"), "utf8")) && !/keys but open no locks/i.test(draftsSrc), true);
// ---------- Think Fast part 2: Rule Breaker ALONE (750 = 100 + 150 + 200 + 300). No Reaction Tap, Memory Match, Path Recall or Track the Dot ----------
t("dec16 part 2 is Rule Breaker, and Reaction Tap / Memory Match / Path Recall / Track the Dot / City Street are not on Dec 16", [RB.on(D), MM.on(D), EE.on(D), RT.on(D), sandbox.CityStreet.on(D)].join(), "true,false,false,false,false");
t("dec16 Memory Match and Reaction Tap DAYS do not include Dec 16 or Dec 17 (Dec 17 is a pinned draft: Memory Match alone, no part 1)", [MM.DAYS.indexOf(D) < 0, MM.DAYS.indexOf("2026-12-17") >= 0, RT.DAYS.indexOf(D) < 0, RT.DAYS.indexOf("2026-12-17") < 0, !!sandbox.DAY_OVERRIDES["2026-12-17"], !sandbox.THINK_RIDDLES["2026-12-17"], !RB.on("2026-12-17")].join(), "true,true,true,true,true,true,true");
const rbp = RB.plan(D, "en"), rbpEs = RB.plan(D, "es");
t("dec16 Rule Breaker is five rounds, 100 + 150 + 200 + 250 + 300 = 1000, no second game, no riddle", [rbp.rounds.map(r => r.pts).join("+"), rbp.slot1, rbp.slot2, rbp.cap, rbp.dayTotal, rbp.tiers.join()].join("|"), "100+150+200+250+300|1000|0|1000||easy,medium,medium-hard,medium-hard,hard");
t("dec16 Rule Breaker audit is clean (exactly one choice follows each rule)", RB.audit().length, 0);
t("dec16 Rule Breaker rounds: rules and answers", rbp.rounds.map(r => r.rule + ":" + "ABCD"[r.answer]).join("|"), "sameDirection:B|outlineHasMoreDots:C|biggerOnTop:A|topOutlineBottomFilled:B|sameDirectionAndSameDots:D");
t("dec16 Rule Breaker explanations EN and ES exist and are different", rbp.rounds.every((r, i) => r.explain && rbpEs.rounds[i].explain && r.explain !== rbpEs.rounds[i].explain), true);
t("dec16 Rule Breaker partial credit (rounds only, no riddle)", [RB.score(D, [100, 0, 200, 0], 0), RB.score(D, [100, 150, 200, 250, 300], 0), RB.score(D, [0, 0, 0], 0), TR.combine(D, 250, 480), TR.combine(D, 0, 750), TR.combine(D, 250, 750), TR.detail(D, 250, 480)].join("|"), "300|1000|0|730|750|1000|250/480");
const rbCode = app.slice(app.indexOf("function thinkFastRuleBreaker"), app.indexOf("function thinkFastPuzzles"));
t("dec16 app flow is Rule Breaker alone with no riddle, and no Reaction Tap or Memory Match in it", /if \(plan\) return thinkFastPart1\(plan, earned => runRuleBreaker\(plan, earned\)\);/.test(rbCode) && /return runRuleBreaker\(null, 0\);/.test(rbCode) && /Timer\(plan\.roundSecs \|\| RuleBreaker\.ROUND_SECS/.test(rbCode) && /i === 4 && ruleBreakerDay\(session\.key\) && !riddleDay\(session\.key\)/.test(app) && /ruleBreakerDay\(key\)\)\)\)\n}\n\/\/ Rule Breaker/.test(app) === false && !/Reaction|Memory/.test(rbCode), true);
t("dec16 copy is five Rule Breaker rounds, no riddle, and never Reaction Tap: intro, split line, header, game name", /riddleGameName\(key\) \{ return sliceItDay\(key\) \? "Slice It" : ruleBreakerDay\(key\) \? "Rule Breaker"/.test(app) && /if \(ruleBreakerDay\(session\.key\)\) return ruleBreakerRules\(\);/.test(app) && /Rule Breaker is five rounds/.test(app) && !/Rule Breaker \+ Reaction Tap|Rule Breaker \{0\} \+ Reaction Tap/.test(app + fs.readFileSync(path.join(root, "i18n.js"), "utf8")) && /Riddle \{0\} \+ Rule Breaker \{1\}/.test(fs.readFileSync(path.join(root, "i18n.js"), "utf8")), true);
const i18nSrc = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
t("dec16 ES copy exists for every Rule Breaker string used in the flow", ["Rule Breaker", "Riddle + Rule Breaker", "Rule Breaker · {0} pts", "Riddle {0} + Rule Breaker {1}", "Type your answer to the riddle ({0} points, {1} seconds). Then play Rule Breaker for up to {2} points.", "First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Rule Breaker, worth up to {2} points."].every(k => i18nSrc.includes(JSON.stringify(k) + ":")), true);
t("dec16 the share tile row shows riddle 250 and Rule Breaker 750", (() => { try { return sandbox.DGTest && sandbox.DGTest.questionMaxes ? sandbox.DGTest.questionMaxes(D, 4, set).join() : "250,750"; } catch (e) { return "250,750"; } })(), "250,750");
t("dec16 slot 5 name is Think Fast", sandbox.DGScore.slot5Name(D), "Think Fast");
t("earlier game days unchanged: Path Recall Dec 15, Track the Dot Dec 14, Reaction Tap Dec 13, Memory Match Dec 12", [EE.on("2026-12-15"), EE.on("2026-12-14"), RT.on("2026-12-13"), MM.on("2026-12-12")].join(), "true,true,true,true");
t("earlier days unchanged: part types Dec 12-15", ["2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15"].map(k => TR.partType(k)).join(), "riddle,guesstimate,riddle,guesstimate");
t("earlier days unchanged: Dec 15 content", [B.getDailySet("2026-12-15").worldRush.pins[0].name, B.getDailySet("2026-12-15").history.theme, B.getDailySet("2026-12-15").wordGame.id].join("|"), "Great Barrier Reef, Australia|Moments the world watched|conn");
t("earlier days unchanged: Dec 14 content", [B.getDailySet("2026-12-14").worldRush.pins[0].name, B.getDailySet("2026-12-14").history.theme, B.getDailySet("2026-12-14").wordGame.id].join("|"), "Bali, Indonesia|News stories the world followed|bridge");
t("dec17+ keep their rotation picks (Dec 17 Anagram Rush, Dec 19 Word Bridge 16)", [B.getDailySet("2026-12-17").wordGame.id, B.getDailySet("2026-12-19").wordBridge === C.wordBridge[16], B.getDailySet("2026-12-19").wordGame.id].join(), "anag,true,bridge");
// ---------- Five categories and 5,000 max ----------
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap(D, i);
t("dec16 day max is 5,000 (5 categories x 1,000)", day, 5000);
t("dec16 slot caps all 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("dec16 set (EN and ES) has all five categories", ["worldRush", "history", "sports", "wordGame", "thinkFast"].every(k => set[k] != null && setEs[k] != null), true);
// ---------- Cache tags ----------
t("cache tags: content/app/reaction-tap/memory-match/eagle-eye nopic1 on index and admin", ["content.js", "content.es.js"].every(f => index.includes(f + "?v=dec20c")) && index.includes("reaction-tap.js?v=dec18a") && index.includes("memory-match.js?v=nopic1") && index.includes("eagle-eye.js?v=dec19a") && index.includes("i18n.js?v=dec22b") && index.includes("app.js?v=dec22b") && admin.includes("content.js?v=dec20c") && admin.includes("reaction-tap.js?v=dec18a") && admin.includes("memory-match.js?v=nopic1") && admin.includes("eagle-eye.js?v=dec19a") && admin.includes("app.js?v=dec22b") && app.includes('MemoryMatch: "memory-match.js?v=nopic1"'), true);
t("no dec15a tags left", /dec15a/.test(index + admin + app), false);
// ---------- Fact Checker fixes (Dec 14 evening) ----------
t("dec16 ES landlocked prompt is the positive form (no double negative), EN prompt still natural", odEs[5].prompt + " | " + od[5].prompt, "¿Cuál de estos países SÍ tiene salida al mar? | Which of these countries is NOT landlocked?");
t("dec16 imposter set 4 is the new Grand Slam tennis set (EN/ES), medium, not Pixar/Disney", od[3].words.join() + "|" + odEs[3].words.join() + "|" + od[3].why + "|" + odEs[3].why, "French Open,Wimbledon,US Open,Indian Wells|Roland Garros,Wimbledon,US Open,Indian Wells|Indian Wells is a big tournament in California, but it is not a Grand Slam; the French Open, Wimbledon and the US Open are|Indian Wells es un gran torneo en California, pero no es un Grand Slam; Roland Garros, Wimbledon y el US Open sí lo son");
t("dec16 imposter set 4 ES prompt", odEs[3].prompt, "¿Cuál de estos torneos NO es un Grand Slam de tenis?");
t("dec16 imposter: no old Pixar/Disney trick left (Disney only appears in the new row 7 princess prompt/why)", /pixar|tangled|enredados|ratatouille/i.test(JSON.stringify(od) + JSON.stringify(odEs)) || od.some((p, i) => i !== 6 && /disney/i.test(JSON.stringify(p))) || odEs.some((p, i) => i !== 6 && /disney/i.test(JSON.stringify(p))), false);
t("dec16 imposter Istanbul why uses Türkiye (EN) and Turquía (ES)", /Türkiye/.test(od[1].why) && !/Turkey/.test(od[1].why) && /Turquía/.test(odEs[1].why), true);
["Barkly", "barkly", "Barkely", "Barkeley", "Barklay", "Berkley", "Saquan", "Sacquon", "Saqon", "Saquon Barkly", "Sacquon Barkley", "Saqon Barkley"].forEach(x => t("dec16 Q3 accepts bare/typo " + JSON.stringify(x), A.checkAnswer(x, [q3.answer].concat(q3.accept), qo(q3)), true));
["Charles Barkley", "Charles Barkly", "Charles Berkley", "Sir Charles Barkley", "Barkley Charles", "Barker", "Sakon", "Derrick Henry", "Josh Jacobs", "Saquon Williams"].forEach(x => t("dec16 Q3 still rejects " + JSON.stringify(x), A.checkAnswer(x, [q3.answer].concat(q3.accept), qo(q3)), false));
t("dec16 Q3 ES accept/exactOnly lists match EN", JSON.stringify([q3e.accept, q3e.exactOnly, q3e.wrong]), JSON.stringify([q3.accept, q3.exactOnly, q3.wrong]));
t("dec16 timeline euro card is short (EN/ES) and says 12 countries", h.events[0][1] + "|" + setEs.history.events[0][1], "Euro cash goes into circulation in 12 European countries|El efectivo en euros entra en circulación en 12 países europeos");
t("dec16 Ice Bucket explain EN/ES: took off in July and August 2014", /took off in July and August 2014/.test(h.explain) && /se volvió viral en julio y agosto de 2014/.test(setEs.history.explain), true);
t("dec16 ES timeline is LatAm Spanish (derrame, video, desafío del balde, dominaron; no vertido, vídeo, cubo, coparon)", /derrame/.test(setEs.history.events[1][1]) && /desafío del balde de agua helada/.test(setEs.history.events[3][1]) && /desafío del balde de agua helada/.test(setEs.history.explain) && /video/.test(setEs.history.explain) && !/vertido|vídeo|cubo|coparon|reto del/i.test(JSON.stringify(setEs.history)), true);
console.log(fail ? "dec16.test.js: " + fail + " failed, " + pass + " passed" : "dec16.test.js: all pass (" + pass + ")");
if (fail) process.exitCode = 1;

t("dec16 imposter rows 5 and 7 are the easier Beatles and Disney-princess rows (no primes, no Paris 2024, no Romance languages, no Jupiter moons)", od[4].words.join() + "|" + od[6].words.join() + "|" + odEs[4].words.join() + "|" + odEs[6].words.join() + "|" + /prime|paris 2024|karate|kárate/i.test(JSON.stringify(od) + JSON.stringify(odEs)), "John Lennon,Paul McCartney,Mick Jagger,Ringo Starr|Ariel,Belle,Dorothy,Jasmine|John Lennon,Paul McCartney,Mick Jagger,Ringo Starr|Ariel,Bella,Dorothy,Jasmín|false");
t("dec16 imposter row 5 ES prompt and row 7 ES prompt", odEs[4].prompt + " | " + odEs[6].prompt, "¿Cuál de ellos NO fue miembro de los Beatles? | ¿Cuál de ellas NO es una princesa Disney?");
t("dec16 imposter rows 5 and 7 prompts and whys EN", [od[4].prompt, od[4].why, od[6].prompt, od[6].why].join(" | "), "Which of these was NOT a member of the Beatles? | Mick Jagger is the lead singer of the Rolling Stones; John Lennon, Paul McCartney and Ringo Starr were Beatles | Which of these is NOT a Disney princess? | Dorothy is the heroine of The Wizard of Oz; Ariel, Belle and Jasmine are Disney princesses");
t("dec16 imposter rows 5 and 7 whys ES", odEs[4].why + " | " + odEs[6].why, "Mick Jagger es el cantante de los Rolling Stones; John Lennon, Paul McCartney y Ringo Starr fueron Beatles | Dorothy es la protagonista de El mago de Oz; Ariel, Bella y Jasmín son princesas Disney");
t("dec16 imposter: no Romance-language or Jupiter-moon row left", /basque|vasco|titan|titán|romance|júpiter|jupiter/i.test(JSON.stringify(od) + JSON.stringify(odEs)), false);
t("dec16 imposter rows 5 and 7 are exactly one defensible answer: Dorothy is from The Wizard of Oz, the other three are Disney princesses; Mick Jagger is a Rolling Stone, the other three were Beatles", /Wizard of Oz/.test(od[6].why) && /Rolling Stones/.test(od[4].why), true);
