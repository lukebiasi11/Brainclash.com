// node tools/answers.test.js — regression checks for answers.js (typo hardening + unit-aware estimates).
const A = require("../answers.js");
let bad = 0;
const t = (name, got, exp) => { if (got !== exp) { bad++; console.log("FAIL", name, "->", got, "expected", exp); } };
[["Slovenia", ["slovakia"], false], ["Slovakia", ["slovenia"], false], ["Slovakai", ["slovakia"], true], ["Slovkia", ["slovakia"], true], ["Sweeden", ["sweden"], true], ["Austraila", ["australia"], true],
 ["Austria", ["australia"], false], ["Iran", ["iraq"], false], ["Iraq", ["iran"], false], ["Home", ["rome"], false], ["Mal", ["mali"], false],
 ["Niger", ["nigeria"], false], ["Jokovic", ["novak djokovic", "djokovic"], true], ["Mail", ["mali"], true], ["Olso", ["oslo"], true],
 ["Wodds", ["tiger woods", "woods"], true], ["Djokovich", ["djokovic"], true], ["Cowboy", ["cowboys"], true], ["Gogle", ["google"], true],
 ["Tigr Woodz", ["tiger woods"], true], ["edison", ["thomas edison"], true, { person: true }], ["Bobby Bonds", ["barry bonds", "bonds"], false, { wrong: ["bobby bonds"] }]]
  .forEach(([i, a, e, o]) => t(`check ${i} vs ${a[0]}`, A.checkAnswer(i, a, o || {}), e));
[["2 hours", "minutes", 120], ["90", "minutes", 90], ["1.5 hours", "minutes", 90], ["5 km", "minutes", null], ["$0.05", "cents", 5], ["1.2k", null, 1200]]
  .forEach(([s, u, e]) => t(`estimate ${s} (${u})`, A.parseEstimate(s, u), e));
// nov2es: accent-insensitive + leading article (en/es) dropped before matching; nearMiss rules unchanged
[["Mexico", ["méxico"], true], ["méxico", ["mexico"], true], ["Peru", ["Perú"], true], ["sao paulo", ["São Paulo"], true], ["Bogota", ["bogotá"], true],
 ["el Salvador", ["salvador"], true], ["la Habana", ["habana"], true], ["los andes", ["andes"], true], ["Las Malvinas", ["malvinas"], true],
 ["the Beatles", ["beatles"], true], ["a Tale of Two Cities", ["tale of two cities"], true], ["el Peru", ["perú"], true], ["Austria", ["Australia"], false], ["la Iran", ["iraq"], false]]
  .forEach(([i, a, e, o]) => t(`es ${i} vs ${a[0]}`, A.checkAnswer(i, a, o || {}), e));
// nov3f: es-only dot thousands separators
A.setLang("es"); t("es parseNum 5.050", A.parseNum("5.050"), 5050); t("es parseNum 1.234.567", A.parseNum("1.234.567"), 1234567); t("es parseNum 5050", A.parseNum("5050"), 5050);
t("es estimate 5.050", A.parseEstimate("5.050", null), 5050); t("es check 5.050", A.checkAnswer("5.050", ["5050"], {}), true);
[["3,5", 3.5], ["0,5", 0.5], ["2,5", 2.5], ["1.234,5", 1234.5], ["5.050", 5050], ["1.234.567", 1234567]].forEach(([i, e]) => t("es parseNum " + i, A.parseNum(i), e));
[["12.000 dólares", 12000], ["12.000 dolares", 12000], ["1 dólar", 1]].forEach(([i, e]) => t("es parseNum " + i, A.parseNum(i), e));
[["12.000 dólares", 12000], ["3 mil", 3000], ["2 millones", 2000000], ["1 millón", 1000000], ["1 millon", 1000000], ["2,5 millones", 2500000], ["3,5", 3.5]].forEach(([i, e]) => t("es estimate " + i, A.parseEstimate(i, null), e));
t("es qty 50 centavos", A.parseEstimate("50 centavos", "cents"), 50); t("es qty 12.000 dólares money", (A.parseQty("12.000 dólares") || {}).money, true);
t("es 25 por ciento", A.checkAnswer("25 por ciento", ["25%"], {}), true);
A.setLang("en"); t("en parseNum 1,234", A.parseNum("1,234"), 1234); t("en estimate 3 thousand", A.parseEstimate("3 thousand", null), 3000); t("en estimate 3 mil (unchanged: 1e6)", A.parseEstimate("3 mil", null), 3000000); t("en estimate 1,200", A.parseEstimate("1,200", null), 1200);
t("en parseNum 5.050", A.parseNum("5.050"), 5.05); t("en parseNum 5050", A.parseNum("5050"), 5050);
// Favre given-name allowlist: exact after normalization, not a fuzzy target. Shared typo bands unchanged.
const favreA = ["brett favre", "favre"];
const favreO = { aliases: ["bret favre", "brett farve", "farve"], given: ["brett", "bret"], wrong: ["packers", "green bay"], q: "Who?" };
const favreYes = ["Brett", "brett", "BRETT", "Brétt", "Bret", "bret", "Favre", "FAVRE", "Farve", "farve", "Brett Favre", "Bret Favre", "Brett Farve", "Brett-Favre", "Brett Favre!", "Fávre", "Favre.", "Brett  Favre", "brett faver", "favr", "farv", "faver"];
const favreNo = ["brent", "aaron rodgers", "Aaron Rodgers", "rodgers", "bart starr", "starr", "jordan love", "packers", "green bay", "greenbay", "", "asdf", "??", "br", "b", "karl", "hakeem", "brandi", "bo", "jackson"];
favreYes.forEach(s => t("favre accept " + s, A.checkAnswer(s, favreA, favreO), true));
favreNo.forEach(s => t("favre reject " + s, A.checkAnswer(s, favreA, favreO), false));
t("brett without allowlist", A.checkAnswer("Brett", favreA, { aliases: favreO.aliases, wrong: ["brett", "packers", "green bay"], q: "Who?" }), false);
t("bret without allowlist", A.checkAnswer("Bret", favreA, { aliases: favreO.aliases, q: "Who?" }), false);
t("hakeem still not a given name", A.checkAnswer("Hakeem", ["hakeem olajuwon", "olajuwon"], { person: true, q: "Who?" }), false);
t("karl still not a given name", A.checkAnswer("Karl", ["karl malone", "malone"], { person: true, q: "Who?" }), false);
t("brandi still rejected", A.checkAnswer("Brandi", ["chastain", "brandi chastain"], { wrong: ["brandi"], q: "Fill in her surname." }), false);
// Florence Griffith Joyner and Jackie Joyner-Kersee share the surname, so a bare "joyner" is not Flo-Jo.
const flo = ["florence griffith joyner", "flo-jo", "flo jo"];
const floQ = { person: true, q: "Who is this?" };
t("joyner is ambiguous", A.AMBIGUOUS_SURNAMES.has("joyner"), true);
["joyner", "Joyner", "JOYNER", "Joyner!"].forEach(s => t("bare joyner rejected " + s, A.checkAnswer(s, flo, floQ), false));
["Jackie Joyner-Kersee", "jackie joyner kersee", "joyner-kersee", "kersee"].forEach(s => t("other joyner rejected " + s, A.checkAnswer(s, flo, floQ), false));
["Florence Griffith Joyner", "Florence Griffith-Joyner", "Flo-Jo", "Flo Jo", "flojo"].forEach(s => t("flo-jo still accepted " + s, A.checkAnswer(s, flo, floQ), true));
const joynerAccept = A.splitAccept(["joyner"]);
t("listed accept joyner", A.checkAnswer("joyner", flo, Object.assign({}, floQ, joynerAccept)), true);
const aliExact = { aliases: ["Muhammad"], exactOnly: ["Muhammad"], q: "Who is this?" };
t("exactOnly muhammad", A.checkAnswer("Muhammad", ["Muhammad Ali"], aliExact), true);
t("muhamma is not Muhammad", A.checkAnswer("muhamma", ["Muhammad Ali"], aliExact), false);
t("given cassius", A.checkAnswer("Cassius", ["Cassius Clay"], { aliases: ["Cassius"], given: ["Cassius"], q: "Who is this?" }), true);
t("cassiu is not Cassius", A.checkAnswer("cassiu", ["Cassius Clay"], { aliases: ["Cassius"], given: ["Cassius"], q: "Who is this?" }), false);
t("exactOnly willie", A.checkAnswer("Willie", ["Willie Mays"], { aliases: ["Willie"], exactOnly: ["Willie"], q: "Who is this?" }), true);
t("willi is not Willie", A.checkAnswer("willi", ["Willie Mays"], { aliases: ["Willie"], exactOnly: ["Willie"], q: "Who is this?" }), false);
A.setLang("es");
["Brett", "Bret", "Farve", "Fávre", "Brett Favre"].forEach(s => t("es favre accept " + s, A.checkAnswer(s, favreA, favreO), true));
["brent", "rodgers", "packers", "", "asdf"].forEach(s => t("es favre reject " + s, A.checkAnswer(s, favreA, favreO), false));
A.setLang("en");

// Nov 28 MVP: exact "Kim" and "Hill" are accepted; fuzzy forms and listed wrong answers are not.
const fs = require("fs"), path = require("path"), vm = require("vm");
const win28 = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "content.js"), "utf8"), { window: win28 });
const nov28sports = win28.CONTENT.sports[63];
const kimQ = nov28sports[1], hillQ = nov28sports[2];
t("nov28 sports 63 is SKIMS / Tyreek", /SKIMS/.test(kimQ.q) && hillQ.answer === "Tyreek Hill", true);
t("nov28 kim listed exactOnly", kimQ.aliases.map(A.norm).includes("kim") && kimQ.exactOnly.map(A.norm).includes("kim"), true);
t("nov28 hill listed exactOnly and not wrong", hillQ.accept.map(A.norm).includes("hill") && hillQ.exactOnly.map(A.norm).includes("hill") && !(hillQ.wrong || []).map(A.norm).includes("hill"), true);
const kimOpts = { aliases: kimQ.aliases, wrong: kimQ.wrong, exactOnly: kimQ.exactOnly, q: kimQ.q };
t("nov28 kim", A.checkAnswer("kim", kimQ.answers, kimOpts), true);
t("nov28 Kim", A.checkAnswer("Kim", kimQ.answers, kimOpts), true);
t("nov28 kardashian alone", A.checkAnswer("kardashian", kimQ.answers, kimOpts), false);
t("nov28 kim typo is not enough", A.checkAnswer("kimm", kimQ.answers, kimOpts), false);
const hillParts = A.splitAccept(hillQ.accept);
const hillOpts = { aliases: hillParts.aliases, given: [].concat(hillParts.given, hillQ.given || [], hillQ.exactOnly || []), exactOnly: hillQ.exactOnly, q: hillQ.prompt, wrong: hillQ.wrong };
t("nov28 hill", A.checkAnswer("hill", [hillQ.answer], hillOpts), true);
t("nov28 Hill", A.checkAnswer("Hill", [hillQ.answer], hillOpts), true);
t("nov28 grant hill", A.checkAnswer("grant hill", [hillQ.answer], hillOpts), false);
t("nov28 tyreek", A.checkAnswer("tyreek", [hillQ.answer], hillOpts), true);
t("nov28 hill typo is not enough", A.checkAnswer("hil", [hillQ.answer], hillOpts), false);

// 2026-12-04 Julia Roberts: bare surname is accepted (same pattern as Crosby "Crosby").
function loadContent(file, key) {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), { window: w });
  return w[key];
}
const juliaEN = loadContent("content.js", "CONTENT").sports[69][1];
const juliaES = loadContent("content.es.js", "CONTENT_ES").sports[69][1];
function juliaOpts(q) { return { aliases: q.aliases, wrong: q.wrong, q: q.q }; }
[["en", juliaEN], ["es", juliaES]].forEach(([lang, q]) => {
  t("dec4 julia " + lang + " lists roberts as alias not wrong", q.aliases.map(A.norm).includes("roberts") && !(q.wrong || []).map(A.norm).includes("roberts"), true);
  ["Roberts", "Julia Roberts", "julia roberts"].forEach(s => t("dec4 julia " + lang + " accepts " + s, A.checkAnswer(s, q.answers, juliaOpts(q)), true));
  t("dec4 julia " + lang + " still rejects bare Julia", A.checkAnswer("julia", q.answers, juliaOpts(q)), false);
});

// 2026-12-04 Mike Tyson (MC with typed accept/wrong lists from Fact Checker).
const tysonEN = loadContent("content.js", "CONTENT").sports[69][0];
const tysonES = loadContent("content.es.js", "CONTENT_ES").sports[69][0];
function tysonOpts(q) { return { aliases: q.aliases, wrong: q.wrong, q: q.q }; }
[["en", tysonEN], ["es", tysonES]].forEach(([lang, q]) => {
  t("dec4 tyson " + lang + " is MC option 0", q.type === "mc" && q.a === 0 && q.options[0] === "Mike Tyson", true);
  t("dec4 tyson " + lang + " lists tyson as alias not wrong", q.aliases.map(A.norm).includes("tyson") && !(q.wrong || []).map(A.norm).includes("tyson"), true);
  ["Tyson", "Mike Tyson", "mike tyson", "Iron Mike", "Michael Gerard Tyson"].forEach(s => t("dec4 tyson " + lang + " accepts " + s, A.checkAnswer(s, q.answers, tysonOpts(q)), true));
  ["mike", "Muhammad Ali", "ali", "Tyson Gay", "neil tyson"].forEach(s => t("dec4 tyson " + lang + " rejects " + s, A.checkAnswer(s, q.answers, tysonOpts(q)), false));
});


// 2026-12-05 Eminem + Robin Williams
const eminemQ = loadContent("content.js", "CONTENT").sports[70][1];
const robinQ = loadContent("content.js", "CONTENT").sports[70][2];
const robinES = loadContent("content.es.js", "CONTENT_ES").sports[70][2];
function personOpts(q) {
  const acc = A.splitAccept ? A.splitAccept(q.accept || q.aliases || []) : { aliases: q.aliases || q.accept || [], given: [] };
  return { aliases: (q.aliases || acc.aliases || []).concat(acc.aliases || []), wrong: q.wrong, exactOnly: q.exactOnly, given: acc.given || q.given, q: q.q || q.prompt };
}
const eOpts = { aliases: eminemQ.aliases, wrong: eminemQ.wrong, exactOnly: eminemQ.exactOnly, q: eminemQ.q };
t("dec5 eminem", A.checkAnswer("Eminem", eminemQ.answers, eOpts), true);
t("dec5 marshall mathers", A.checkAnswer("Marshall Mathers", eminemQ.answers, eOpts), true);
t("dec5 slim shady", A.checkAnswer("Slim Shady", eminemQ.answers, eOpts), true);
const rParts = A.splitAccept(robinQ.accept);
const rOpts = { aliases: rParts.aliases, given: rParts.given, wrong: robinQ.wrong, q: robinQ.prompt };
const rPartsES = A.splitAccept(robinES.accept);
const rOptsES = { aliases: rPartsES.aliases, given: rPartsES.given, wrong: robinES.wrong, q: robinES.prompt };
[["en", rOpts], ["es", rOptsES]].forEach(([lang, opts]) => {
  t("dec5 " + lang + " robin williams", A.checkAnswer("Robin Williams", ["Robin Williams"], opts), true);
  t("dec5 " + lang + " williams", A.checkAnswer("Williams", ["Robin Williams"], opts), true);
  t("dec5 " + lang + " rejects bare robin", A.checkAnswer("robin", ["Robin Williams"], opts), false);
});

// 2026-12-06 Reynolds / Ortiz / Stevie Wonder
const dec6en = loadContent("content.js", "CONTENT").sports[71];
const dec6es = loadContent("content.es.js", "CONTENT_ES").sports[71];
t("dec6 reynolds en is MC option 0", dec6en[0].type === "mc" && dec6en[0].a === 0 && dec6en[0].options[0] === "Ryan Reynolds", true);
t("dec6 reynolds es is MC option 0", dec6es[0].type === "mc" && dec6es[0].a === 0 && dec6es[0].options[0] === "Ryan Reynolds", true);
const ortizEN = dec6en[1], ortizES = dec6es[1];
function ortizOpts(q) { return { aliases: q.aliases, wrong: q.wrong, q: q.q }; }
[["en", ortizEN], ["es", ortizES]].forEach(([lang, q]) => {
  ["David Ortiz", "Ortiz", "Big Papi"].forEach(s => t("dec6 " + lang + " accepts " + s, A.checkAnswer(s, q.answers, ortizOpts(q)), true));
  ["david", "papi", "Manny Ramirez", "jeter"].forEach(s => t("dec6 " + lang + " rejects " + s, A.checkAnswer(s, q.answers, ortizOpts(q)), false));
});
const wonderEN = dec6en[2], wonderES = dec6es[2];
function wonderOpts(q) {
  const acc = A.splitAccept ? A.splitAccept(q.accept || []) : { aliases: q.accept || [], given: [] };
  return { aliases: acc.aliases || q.accept || [], given: acc.given || [], wrong: q.wrong, q: q.prompt };
}
[["en", wonderEN], ["es", wonderES]].forEach(([lang, q]) => {
  const opts = wonderOpts(q);
  t("dec6 " + lang + " stevie wonder", A.checkAnswer("Stevie Wonder", [q.answer], opts), true);
  t("dec6 " + lang + " stevland morris", A.checkAnswer("Stevland Morris", [q.answer], opts), true);
  t("dec6 " + lang + " rejects bare wonder", A.checkAnswer("wonder", [q.answer], opts), false);
  t("dec6 " + lang + " rejects bare stevie", A.checkAnswer("stevie", [q.answer], opts), false);
  t("dec6 " + lang + " rejects stevie nicks", A.checkAnswer("stevie nicks", [q.answer], opts), false);
});

// 2026-12-09 Spotlight: Jack Ryan four-actor match, Alex Rodriguez clue reveal, Drake album order (EN + ES)
const dec9En = loadContent("content.js", "CONTENT").sports[74], dec9Es = loadContent("content.es.js", "CONTENT_ES").sports[74];
[["en", dec9En], ["es", dec9Es]].forEach(([lang, day]) => {
  const rq = day[1];
  const rp = A.splitAccept(rq.accept), rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Alex Rodriguez", "alex rodriguez", "A-Rod", "A Rod", "Alexander Rodriguez", "Alex Rodrigues", "Alex Rodriquez"].forEach(x => t("dec9 " + lang + " arod accepts " + x, A.checkAnswer(x, [rq.answer], rO), true));
  ["Alex", "Rodriguez", "Ivan Rodriguez", "Pudge Rodriguez", "Derek Jeter", "Barry Bonds", "Manny Ramirez", "Julio Rodriguez"].forEach(x => t("dec9 " + lang + " arod rejects " + x, A.checkAnswer(x, [rq.answer], rO), false));
  // dec9c: bare "rod" must be rejected (normalizer used to strip the leading "a" of "A-Rod"); "a rod"/"arod" still match A-Rod
  ["a rod", "arod", "AROD", "a-rod"].forEach(x => t("dec9 " + lang + " arod accepts spaced/glued " + x, A.checkAnswer(x, [rq.answer], rO), true));
  ["rod", "Rod", "ROD"].forEach(x => t("dec9 " + lang + " arod rejects bare " + x, A.checkAnswer(x, [rq.answer], rO), false));
  t("dec9 " + lang + " accept list no longer has spaced \"A Rod\"", rq.accept.includes("A Rod"), false);
  t("dec9 " + lang + " reveal has exactly 3 clues", rq.clues.length, 3);
  // dec9f: clue 1 is Luke's off-field dating hint (admin note #204); clue 2 has no team names
  t("dec9 " + lang + " clue 1 hints at the dating history", /Jennifer Lopez/.test(rq.clues[0]) && /Cameron Diaz/.test(rq.clues[0]) && /Kate Hudson/.test(rq.clues[0]) && !/baseball|béisbol|Mariners/i.test(rq.clues[0]), true);
  t("dec9 " + lang + " clue 2 has no team names", !/Mariners|Rangers|Yankees/i.test(rq.clues[1]), true);
  t("dec9 " + lang + " clue 3 is the clear baseball stop", /Yankees/.test(rq.clues[2]) && /2009/.test(rq.clues[2]), true);
  t("dec9 " + lang + " reveal clues never name the answer", /rodr[ií]guez|a-rod/i.test(rq.clues.join(" ")), false);
  const m = day[0];
  t("dec9 " + lang + " match is four names to four clues", [m.type, m.left.length, m.right.length, m.pairs.length].join(), "match,4,4,4");
  t("dec9 " + lang + " match pairs are a permutation", m.pairs.slice().sort().join(), "0,1,2,3");
  // dec9f: Q1 is now the Jack Ryan match (Ford 1992/1994, Affleck 2002, Baldwin 1990, Pine 2014)
  t("dec9 " + lang + " match maps each actor to the right Jack Ryan film", [m.left.join("|"), m.right[m.pairs[0]].includes("1992"), m.right[m.pairs[1]].includes("2002"), m.right[m.pairs[2]].includes("1990"), m.right[m.pairs[3]].includes("2014")].join(), "Harrison Ford|Ben Affleck|Alec Baldwin|Chris Pine,true,true,true,true");
  t("dec9 " + lang + " match no longer uses Spider-Man", /spider/i.test(JSON.stringify(m)), false);
  const o = day[2];
  t("dec9 " + lang + " order lists Drake albums earliest first", o.items.join(" | "), "Thank Me Later | Take Care | Nothing Was the Same | Views | Scorpion");
  t("dec9 " + lang + " order prompt names Drake, not Springsteen", /drake/i.test(o.q) && !/springsteen/i.test(o.q + o.explain), true);
});
// dec9g FC fixes: ES "Juego de patriotas" (singular); A-Rod prompt drops "in order"; ES clue 1 avoids "citas"
t("dec9g ES match uses 'Juego de patriotas' twice (option + explain)", (JSON.stringify(dec9Es[0]).match(/Juego de patriotas/g) || []).length, 2);
t("dec9g ES match no longer uses 'Juegos de patriotas'", /Juegos de patriotas/.test(JSON.stringify(dec9Es)), false);
t("dec9g A-Rod prompts drop 'in order'", [dec9En[1].prompt, dec9Es[1].prompt].join(" | "), "Name this baseball star from these clues. | Identifica a este pelotero por estas pistas.");
t("dec9g ES clue 1 uses 'romances', not 'citas'", /romances/.test(dec9Es[1].clues[0]) && !/citas/.test(dec9Es[1].clues[0]), true);
t("dec9 slot 3 uses match, reveal and order", dec9En.map(q => q.type).join(), "match,reveal,order");
t("dec9 slot 3 prompts of the match/reveal do not name the answer", /rodr[ií]guez/i.test(dec9En[1].prompt + dec9En[0].q), false);

// dec9c normalizer: leading hyphenated "a-"/"an-" is glued, everything else unchanged
[["A-Rod", "arod"], ["a-rod", "arod"], ["A\u2013Rod", "arod"], ["a rod", "rod"], ["rod", "rod"], ["a-team", "ateam"], ["the a-team", "a team"],
 ["j-law", "j law"], ["a river", "river"], ["the Beatles", "beatles"], ["jean-luc", "jean luc"], ["-20", "-20"]].forEach(([i2, e]) => t("dec9c norm " + i2, A.norm(i2), e));
// dec9c: items whose answers are ordinary "a X" phrases are unaffected
t("dec9c a river vs river", A.checkAnswer("a river", ["river"], {}), true);
t("dec9c river vs a river", A.checkAnswer("river", ["a river"], {}), true);
t("dec9c a rod without hyphen-token answer is not glued", A.checkAnswer("a rod", ["arod"], {}), false);

// 2026-12-09 World Rush (slot 1): Mumbai (easy) + Moscow, Russia (medium-hard) at Red Square; Zanzibar removed
{
  const load = (f, g) => { const vm = require("vm"), fs = require("fs"), path = require("path"); const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), c); return c.window[g]; };
  const en = load("content.js", "CONTENT").worldRush[75], es = load("content.es.js", "CONTENT_ES").worldRush[75];
  t("dec9 slot1 has 2 pins", en.pins.length, 2);
  t("dec9 slot1 pin 1 Mumbai", en.pins[0].name, "Mumbai, India");
  t("dec9 slot1 pin 2 Moscow", en.pins[1].name, "Moscow, Russia"); t("dec9 slot1 no Zanzibar", JSON.stringify([en, es]).toLowerCase().includes("zanz"), false);
  t("dec9 slot1 pin 2 coords (Red Square)", en.pins[1].lat + "," + en.pins[1].lon, "55.7539,37.6208");
  t("dec9 slot1 ES pins", es.pins.map(p => p.name).join(" | "), "Bombay (Mumbai), India | Moscú, Rusia");
}

// 2026-12-09 Time Warp (slot 2) dec9f: Napster 1999, EU adds 10 countries 2004, first Android phone 2008, Disney+ 2019, Threads 2023
{
  const en = loadContent("content.js", "CONTENT").history[76], es = loadContent("content.es.js", "CONTENT_ES").history[76];
  t("dec9 slot2 EN events+years", en.events.map(e => e[1] + " " + e[2]).join(" | "), "Napster launches 1999 | 10 new countries join the European Union 2004 | First Android phone goes on sale 2008 | Disney+ launches in the US 2019 | Threads launches 2023");
  t("dec9 slot2 ES event names", es.events.map(e => e[1]).join(" | "), "Se lanza Napster | 10 nuevos países ingresan en la Unión Europea | Sale a la venta el primer teléfono Android | Se lanza Disney+ en EE. UU. | Se lanza Threads");
  t("dec9 slot2 themes", en.theme + " | " + es.theme, "From a music-sharing shock to a new social app | De una sacudida a la música por internet a una nueva app social");
  t("dec9 slot2 no movies/shows left", /lost|twilight|crepúsculo|inside out|intensa/i.test(JSON.stringify([en, es])), false);
  const wb = loadContent("content.js", "CONTENT").wordBridge[15];
  t("dec9 word bridge puzzles 3-4 replaced", wb.map(p => p.join(" ")).join(" | "), "BUMBLE HIVE BEE | CHAIN MILL SAW | WORLD SPREAD WIDE | GIRL SHIPS FRIEND | CROSS SHIELD WIND | GINGER WINNER BREAD");
}

console.log(bad ? bad + " failures" : "answers.test.js: all pass"); process.exit(bad ? 1 : 0);



