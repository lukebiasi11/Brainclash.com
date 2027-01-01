/* 2026-12-20 DRAFT (not yet approved by Luke): Sunday preview.
   World Rush reserve pins, Time Warp "Moments everyone talked about" with TikTok 2018
   instead of David Bowie, Spotlight Q1 Fleetwood Mac Rumours multiple choice,
   Clusters reserve, map riddle 250 + Slice It 750.
   node tools/dec20.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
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
for (const f of ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "answers.js", "i18n.js", "think-riddle.js", "rule-breaker.js", "slice-it.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-20", B = sandbox.BCDaily;
const set = B.getDailySet(D);
const TR = sandbox.ThinkRiddle, SI = sandbox.SliceIt, MM = sandbox.MemoryMatch, EE = sandbox.EagleEye;
const cutS = (x, y) => { const app = fs.readFileSync(path.join(root, "app.js"), "utf8"); const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es", FallbackDay: esWin.FallbackDay };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);

t("dec20 overrides", JSON.stringify(O[D]), JSON.stringify({ worldRush: 86, history: 87, sports: 85, connections: 18 }));
t("dec19 overrides unchanged", JSON.stringify(O["2026-12-19"]), JSON.stringify({ worldRush: 85, history: 86, sports: 84, wordBridge: 16 }));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length, C.connections.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length, E.connections.length].join(), "100,101,99,21|100,101,99,21");
t("dec20 set is pinned, not the fallback reserve", [set.worldRush === C.worldRush[86], set.history === C.history[87], set.sports === C.sports[85], set.connections === C.connections[18], !set.worldRush.__rid].join(), "true,true,true,true,true");
t("dec20 never falls back to the old question set", [set.worldRush === C.worldRush[6], set.history === C.history[6], set.sports === C.sports[6]].join(), "false,false,false");

t("dec20 world pins", set.worldRush.pins.map(p => p.name).join(" | "), "Galápagos Islands, Ecuador | Rock-hewn churches of Lalibela, Ethiopia");
t("dec20 world ES", setEs.worldRush.pins.map(p => p.name).join(" | "), "Islas Galápagos, Ecuador | Iglesias excavadas en la roca de Lalibela, Etiopía");

const h = set.history;
t("dec20 timeline theme and years", [h.theme, h.events.map(e => e[2]).join(), h.events.map(e => e[1]).join(" | ")].join(" || "), "Moments everyone talked about || 2009,2010,2018,2022,2023 || Captain Chesley \"Sully\" Sullenberger lands US Airways Flight 1549 on the Hudson River | Instagram launches | TikTok merges with Musical.ly and takes off in the U.S. | Will Smith slaps Chris Rock onstage at the Oscars | Barbie opens in theaters on the same day as Oppenheimer");
t("dec20 timeline has no Bowie, no sports underdogs, no celebrity death", !/Bowie|Bradbury|Patriots|dies/i.test(JSON.stringify(h)), true);
t("dec20 timeline ES", [setEs.history.theme, /TikTok/.test(setEs.history.events[2][1]), /Bowie/.test(JSON.stringify(setEs.history))].join(" | "), "Momentos de los que todos hablaron | true | false");

const sp = set.sports, spEs = setEs.sports;
t("dec20 Q1 Fleetwood Mac multiple choice locked in by Luke, Rumours, no years in choices, no Coldplay or Linkin Park", [sp[0].type, sp[0].q, sp[0].options.join("/"), sp[0].options[sp[0].a], /\d{4}/.test(sp[0].q + " " + sp[0].options.join(" ")), /Coldplay|Linkin Park/i.test(JSON.stringify(sp))].join(" | "), "mc | Which Fleetwood Mac album includes the songs \"Dreams,\" \"Go Your Own Way,\" and \"Don't Stop\"? | Rumours/Tusk/Mirage/Tango in the Night | Rumours | false | false");
t("dec20 Q1 ES", [spEs[0].q, spEs[0].options.join("/"), spEs[0].options[sp[0].a]].join(" | "), "¿Qué álbum de Fleetwood Mac incluye las canciones \"Dreams\", \"Go Your Own Way\" y \"Don't Stop\"? | Rumours/Tusk/Mirage/Tango in the Night | Rumours");
t("dec20 Q2 and Q3 stay career-clue reveals", [sp[1].type, sp[1].answer, sp[2].type, sp[2].answer].join(" | "), "reveal | Jimmy Butler | reveal | Matthew McConaughey");

t("dec20 Word Nerd is Clusters from the reserve set", [set.wordGame.id, set.connections.groups.map(g => g.name + ":" + g.words.join(",")).join(" | ")].join(" || "), "conn || Spreads:HUMMUS,JAM,PESTO | In the night sky:COMET,NEBULA,STAR | Add FISH to make a sea creature:CAT,SWORD,JELLY");
t("dec20 Spanish Clusters match the English groups and words, not Frutas/Flores/Colores", [setEs.connections.groups.map(g => g.name + ":" + g.words.join(",")).join(" | "), /Frutas|Flores|Colores|FRESA/.test(JSON.stringify(setEs.connections))].join(" || "), "Para untar:HUMMUS,JAM,PESTO | En el cielo nocturno:COMET,NEBULA,STAR | Añade FISH para formar un animal marino:CAT,SWORD,JELLY || false");

t("dec20 map riddle, not the towel, hole, or echo riddle", [TR.on(D), TR.partType(D), TR.riddleFor(D, "en").q, TR.riddleFor(D, "en").answers[0], /towel|wetter the more it dries|bigger the more you take|speak without a mouth/i.test(TR.riddleFor(D, "en").q)].join(" | "), "true | riddle | I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I? | a map | false");
t("dec20 Spanish map riddle", TR.riddleFor(D, "es").q, "Tengo ciudades, pero no casas. Tengo bosques, pero no árboles. Tengo agua, pero no peces. ¿Qué soy?");
t("map riddle was not a live THINK_RIDDLES day before this draft", Object.keys(sandbox.THINK_RIDDLES).filter(k => k !== D && /cities, but no houses/i.test(JSON.stringify(sandbox.THINK_RIDDLES[k]))), []);
t("dec20 split 250 + 750", [TR.riddlePts(D), TR.gamePts(D)].join("|"), "250|750");
t("dec20 part 2 is Slice It, not Memory Match or Track the Dot", [SI.on(D), MM.on(D), EE.on(D), sandbox.DGScore.slot5Name(D)].join(" | "), "true | false | false | Think Fast");
t("Saturday Dec 19 is unchanged Path Recall", [EE.on("2026-12-19"), SI.on("2026-12-19"), TR.partType("2026-12-19")].join(" | "), "true | false | guesstimate");

if (fail) process.exitCode = 1;
console.log("dec20.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
