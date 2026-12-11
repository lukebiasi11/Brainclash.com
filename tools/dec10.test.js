/* 2026-12-10 draft: content shape, answers, riddle + Reaction Tap (250 + 750), and that Dec 8 / Dec 9 are unchanged.
   node tools/dec10.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-10";
const o = O[D];
t("dec10 overrides", JSON.stringify(o), JSON.stringify({ worldRush: 76, history: 77, sports: 75, connections: 16 }));
t("dec9 overrides unchanged", JSON.stringify(O["2026-12-09"]), JSON.stringify({ worldRush: 75, history: 76, sports: 74, wordBridge: 15 }));
t("dec8 overrides unchanged", JSON.stringify(O["2026-12-08"]), JSON.stringify({ worldRush: 74, history: 75, sports: 73, wordFlip: 14 }));
t("dec9 world still Mumbai + Moscow", C.worldRush[75].pins.map(p => p.name).join("|"), "Mumbai, India|Moscow, Russia");
t("dec8 world still Hallstatt + Nashville", C.worldRush[74].pins.map(p => p.name).join("|"), "Hallstatt, Austria|Nashville, Tennessee, USA");
t("dec9 riddle unchanged", sandbox.THINK_RIDDLES["2026-12-09"].answers[0], "a hole");
const B = sandbox.BCDaily;
t("dec10 word game is Clusters (rotation)", B.getDailySet(D).wordGame.id, "conn");
t("dec9 word game is still Word Bridge", B.getDailySet("2026-12-09").wordGame.id, "bridge");
t("dec8 word game is still Unscramble", B.getDailySet("2026-12-08").wordGame.id, "flip");
// World Rush
const w = C.worldRush[o.worldRush];
t("dec10 world pins", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Munich, Germany@48.1374,11.5755|Sagrada Família, Barcelona, Spain@41.4037,2.1743");
t("dec10 world ES", E.worldRush[o.worldRush].pins.map(p => p.name).join("|"), "Múnich, Alemania|Sagrada Família, Barcelona, España");
// Time Warp
const h = C.history[o.history];
t("dec10 timeline years spread and ordered", h.events.map(e => e[2]).join(), "1996,1998,2000,2011,2020");
t("dec10 timeline theme", h.theme, "Headlines the whole world remembers");
t("dec10 ES timeline theme", E.history[o.history].theme, "Titulares que el mundo entero recuerda");
t("dec10 timeline EN events", h.events.map(e => e[1]).join(" | "), "Dolly the sheep is born, the first mammal cloned from an adult cell | France wins the World Cup on home soil, beating Brazil 3-0 in the final | The world celebrates the start of the new millennium | U.S. forces kill Osama bin Laden in Pakistan | The WHO declares COVID-19 a pandemic");
const hEs = E.history[o.history];
t("dec10 ES timeline events (Luke swap: Dolly the sheep replaces Berlin Wall)", hEs.events.map(e => e[1]).join(" | "), "Nace la oveja Dolly, el primer mamífero clonado a partir de una célula adulta | Francia gana el Mundial en casa y vence 3-0 a Brasil en la final | El mundo celebra el inicio del nuevo milenio | Fuerzas de EE. UU. matan a Osama bin Laden en Pakistán | La OMS declara que la COVID-19 es una pandemia");
t("dec10 EN first event emoji/year", JSON.stringify([h.events[0][0], h.events[0][2]]), JSON.stringify(["🐑", 1996]));
t("dec10 no Chernobyl left in Dec 10 timeline (EN/ES)", /chernobyl|chernóbil/i.test(JSON.stringify([h, hEs])), false);
t("dec10 no Lehman left", /lehman/i.test(JSON.stringify([h, hEs])), false);
t("dec10 EN explain opens with Dolly 1996", h.explain.startsWith("Born July 5, 1996, at Scotland's Roslin Institute, Dolly was the first mammal cloned from an adult cell, and her birth was announced in February 1997."), true);
t("dec10 ES explain opens with Dolly 1996", hEs.explain.startsWith("Nacida el 5 de julio de 1996 en el Instituto Roslin de Escocia, Dolly fue el primer mamífero clonado a partir de una célula adulta, y su nacimiento fue anunciado en febrero de 1997."), true);
t("dec10 no Berlin Wall left in Dec 10 timeline (EN/ES)", /berlin wall|muro de berl/i.test(JSON.stringify([h, hEs])), false);
t("dec10 timeline 5 distinct years, strictly increasing", h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]), true);
t("dec10 stored order is the correct order (1996 first)", h.events.map((e, i) => i).sort((a, b) => h.events[a][2] - h.events[b][2]).join(), "0,1,2,3,4");
t("dec10 stored order scores full", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts, 1000);
t("dec10 first item moved to the end scores less", sandbox.DGScore.timelineScore(h.events, [1, 2, 3, 4, 0], 1000).pts < 1000, true);
t("dec10 ES timeline has 5 names and no years", E.history[o.history].events.every(e => e[0] === null && e[2] === null && typeof e[1] === "string" && e[1].length > 5), true);
// Spotlight
const sEn = C.sports[o.sports], sEs = E.sports[o.sports];
[["en", sEn], ["es", sEs]].forEach(([lang, s]) => {
  t("dec10 " + lang + " spotlight shape", s.map(q => q.type).join(), "match,reveal,order");
  const m = s[0];
  t("dec10 " + lang + " holiday match pairs", m.left.map((l, i) => l + "=" + m.right[m.pairs[i]]).join("|"), "José Feliciano=\"Feliz Navidad\"|Bing Crosby=\"White Christmas\"|Brenda Lee=\"Rockin' Around the Christmas Tree\"|Kelly Clarkson=\"Underneath the Tree\"");
  const rq = s[1], rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Odell Beckham Jr.", "odell beckham", "OBJ", "Odell Beckam", "beckham jr"].forEach(x => t("dec10 " + lang + " OBJ accepts " + x, A.checkAnswer(x, [rq.answer], rO), true));
  ["beckham", "David Beckham", "Victor Cruz", "Eli Manning", "Jarvis Landry"].forEach(x => t("dec10 " + lang + " OBJ rejects " + x, A.checkAnswer(x, [rq.answer], rO), false));
  ["odell", "Odell", "ODELL", "odel", "odelle"].forEach(x => t("dec10 " + lang + " OBJ accepts bare " + x + " (Luke Dec 9)", A.checkAnswer(x, [rq.answer], rO), true));
  t("dec10 " + lang + " OBJ wrong list keeps beckham/david beckham, drops odell", JSON.stringify(rq.wrong), JSON.stringify(["beckham", "david beckham", "victor cruz", "eli manning"]));
  t("dec10 " + lang + " OBJ accept list", JSON.stringify(rq.accept), JSON.stringify(["Odell Beckham Jr.", "Odell Beckham", "Odell Beckham Junior", "OBJ", "Odell Beckam", "Odell Beckum", "Odel Beckham", "Odell Beckhem", "o.b.j.", "beckham jr", "beckham jr.", "odell", "odel", "odelle"]));
  t("dec10 " + lang + " OBJ clues never name him", /odell|beckham|obj/i.test(rq.clues.join(" ")), false);
  const q3 = s[2];
  t("dec10 " + lang + " Q3 Dwayne Johnson order, 5 items, pairScoring", [q3.type, q3.items.length, q3.pairScoring].join(), "order,5,true");
  t("dec10 " + lang + " Q3 no Eddie Murphy", /murphy/i.test(JSON.stringify(q3)), false);
});
t("dec10 Q3 EN order", sEn[2].items.join("|"), "The Scorpion King|Fast Five|San Andreas|Jumanji: Welcome to the Jungle|Black Adam");
// Clusters
const cl = C.connections[o.connections], clEs = E.connections[o.connections];
[cl, clEs].forEach((c, i) => {
  t("dec10 clusters " + i + " 3 groups of 3 worth 1,000", c.groups.map(g => g.words.length).join() + "/" + c.groups.reduce((a, g) => a + g.pts, 0), "3,3,3/1000");
  const all = c.groups.flatMap(g => g.words); t("dec10 clusters " + i + " 9 unique words", new Set(all).size, 9);
});
t("dec10 clusters EN groups (FC fix: ICE CUBE, SNOW)", JSON.stringify(cl.groups.map(g => [g.name].concat(g.words))), JSON.stringify([["Christmas decorations","WREATH","GARLAND","ORNAMENT"],["SNOW ___","FLAKE","CONE","ANGEL"],["Things that melt","ICE CUBE","SNOW","POPSICLE"]]));
t("dec10 clusters ES groups (FC fix: MANOPLAS, CUBITO DE HIELO, NIEVE)", JSON.stringify(clEs.groups.map(g => [g.name].concat(g.words))), JSON.stringify([["Adornos navideños","CORONA","GUIRNALDA","ESFERA"],["___ DE NIEVE","COPO","TORMENTA","ÁNGEL"],["Cosas que se derriten","CUBITO DE HIELO","NIEVE","PALETA HELADA"]]));
// Slot 5: riddle (250) + Reaction Tap (750)
const TR = sandbox.ThinkRiddle, RT = sandbox.ReactionTap;
t("dec10 is a riddle day", TR.on(D), true);
t("dec10 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.riddlePts(D) + TR.gamePts(D)].join(), "250,750,1000");
t("dec10 slot 5 game is Reaction Tap (not Memory Match / City Street)", [RT.on(D), sandbox.MemoryMatch.on(D), sandbox.CityStreet.on(D)].join(), "true,false,false");
t("dec10 slot 5 name", sandbox.DGScore.slot5Name(D), "Think Fast");
t("dec10 Reaction Tap rounds scale to 750", [0, 1, 2].map(i => RT.roundPts({ gamePts: 750 }, i)).join(), "187.5,281.25,281.25");
t("dec10 Reaction Tap perfect total = 750", RT.scoreTotal([0, 1, 2].map(i => RT.scoreRound(16, 16, 0, RT.roundPts({ gamePts: 750 }, i)))), 750);
t("other Reaction Tap days keep 1,000", [0, 1, 2].map(i => RT.roundPts({}, i)).join(), "250,375,375");
t("combine riddle + full game = 1,000", TR.combine(D, 250, 750), 1000);
t("detail is riddle/game", TR.detail(D, 250, 612), "250/612");
t("combine clamps the game share", TR.combine(D, 250, 999), 1000);
let day = 0; for (let i = 0; i < 5; i++) day += (sandbox.DGTest ? sandbox.DGTest.cap(D, i) : 1000);
t("day max stays 5,000", day, 5000);
// Slot 5 part 1 is a guesstimate on Dec 10 (Luke: drop the fence riddle)
t("dec10 part-1 type is guesstimate", TR.partType(D), "guesstimate");
t("dec9 part-1 type is still riddle", TR.partType("2026-12-09"), "riddle");
t("part types list", TR.PART_TYPES.join(","), "riddle,sequence,illusion,guesstimate");
t("dec10 has no riddle text", TR.riddleFor(D, "en"), null);
const gEn = TR.guessFor(D, "en"), gEs = TR.guessFor(D, "es");
t("guesstimate EN q", gEn.q, "Guesstimate: How long is George Washington's nose on Mount Rushmore?");
t("guesstimate ES q", gEs.q, "Estimación: ¿Cuánto mide la nariz de George Washington en el Monte Rushmore?");
t("guesstimate answer 21 feet (NPS 21 ft)", [gEn.answer, gEn.unit, gEs.unit].join("|"), "21|feet|pies (ft)");
t("guesstimate source", [gEn.source, gEs.source].join("|"), "National Park Service|Servicio de Parques Nacionales de EE. UU. (NPS)");
t("guesstimate slider 0-60 step 1, typed", [gEn.min, gEn.max, gEn.step, gEn.typed].join("|"), "0|60|1|true");
t("guesstimate band 5% / 60% (Luke, Dec 9: zeroAt 60)", [gEn.fullWithinPct, gEn.zeroAtPct].join("|"), "5|60");
const gs = x => TR.guessScore(x, gEn, 250);
t("exact 21 = 250", gs(21), 250);
t("20 ft (4.8% off) = 250", gs(20), 250);
t("22 ft (4.8% off) = 250", gs(22), 250);
t("19 ft (9.5% off) = 229", gs(19), 229);
t("18 ft (14.3% off) = 208", gs(18), 208);
t("15 ft (28.6% off) = 143", gs(15), 143);
t("30 ft (42.9% off) = 78", gs(30), 78);
t("11 ft (47.6% off) = 56", gs(11), 56);
t("10 ft (52.4% off) = 35", gs(10), 35);
t("32 ft (52.4% off) = 35", gs(32), 35);
t("no guess = 0", gs(null), 0);
t("slider midpoint start 30 is not near the answer", Math.abs(A.sliderStart(0, 60, 1) - 21) > 0.1 * 30, true);
t("plan carries guess", TR.plan(D, "en").guess.answer, 21);
t("detail guesstimate/game", TR.detail(D, 119, 612), "119/612");
console.log(fail ? `dec10.test.js: ${fail} failed, ${pass} passed` : `dec10.test.js: all pass (${pass})`);
if (fail) process.exitCode = 1;

// Luke, Dec 10: guesstimate slider has no -10/-1/+1/+10 step buttons and no scale labels under the bar; drag the bar (arrow keys on the native range still work).
{
  const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  const sq = app.slice(app.indexOf("function sliderQuestion("), app.indexOf("function liftGuesstimateTail("));
  t("slider: no step-button (nudge) row", !/nudge-row/.test(sq) && !/class: "btn nudge"/.test(sq), true);
  t("slider: nudge CSS removed", !/\.nudge/.test(css), true);
  t("slider: big selected-value readout and native range kept", /slider-readout/.test(sq) && /class: "slider-range", type: "range"/.test(sq), true);
}
