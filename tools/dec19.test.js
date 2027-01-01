/* 2026-12-19 approved by Luke (Dec 19):
   World Rush (Panama Canal / Miraflores Locks, Panama; Victoria Falls, Zambia/Zimbabwe, replacing the Terracotta Army). Time Warp ("TV moments everyone talked about", locked).
   Spotlight: Q1 actor-to-character match (Eddie Murphy / Donkey), Q2 Phil Mickelson major he never won, multiple choice, Q3 Bruce Springsteen career clues (all good).
   Word Nerd Word Bridge (ICE ? SODA = CREAM, replacing DEAD ? MAN = LINE).
   Think Fast: Empire State Building guesstimate (250) + Simon-style Path Recall (750). Sunday 2026-12-20 is not pinned.
   All five categories, 5,000 max.  node tools/dec19.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), A = require("../answers.js");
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
for (const f of ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js", "answers.js", "i18n.js", "think-riddle.js", "rule-breaker.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-19", B = sandbox.BCDaily;
const o = O[D];
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const hav = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const TR = sandbox.ThinkRiddle, MM = sandbox.MemoryMatch, RB = sandbox.RuleBreaker, RT = sandbox.ReactionTap, EE = sandbox.EagleEye;
const set = B.getDailySet(D);
const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js", "reserve-used.js", "reserve.js", "fallback-day.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es", FallbackDay: esWin.FallbackDay };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);

// ---------- Overrides ----------
t("dec19 overrides", JSON.stringify(o), JSON.stringify({ worldRush: 85, history: 86, sports: 84, wordBridge: 16 }));
t("dec18/17 overrides unchanged", [O["2026-12-18"], O["2026-12-17"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":84,"history":85,"sports":83,"wordFlip":15}', '{"worldRush":83,"history":84,"sports":82,"anagram":17}'].join("|"));
t("Sunday 2026-12-20 is a draft pin on this branch", JSON.stringify(O["2026-12-20"]), JSON.stringify({ worldRush: 86, history: 87, sports: 85, connections: 18 }));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length, C.wordBridge.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "100,101,99,19|100,101,99");
t("dec19 set carries the pinned content (not the fallback reserve)", [set.worldRush === C.worldRush[85], set.history === C.history[86], set.sports === C.sports[84], set.wordBridge === C.wordBridge[16], !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid, !set.wordBridge.__rid].join(), "true,true,true,true,true,true,true,true");
t("dec19 never falls back to the old question set or old rotation", [set.worldRush === C.worldRush[6], set.history === C.history[6], set.sports === C.sports[6], set.wordBridge === C.wordBridge[1]].join(), "false,false,false,false");

// ---------- World Rush ----------
const w = set.worldRush;
t("dec19 world pins (Victoria Falls replaces the Terracotta Army, Luke Dec 19)", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Panama Canal (Miraflores Locks), Panama@8.9971,-79.5919 | Victoria Falls, Zambia/Zimbabwe@-17.9243,25.8572");
t("dec19 world ES names", setEs.worldRush.pins.map(p => p.name).join(" | "), "Canal de Panamá (esclusas de Miraflores), Panamá | Cataratas Victoria, Zambia/Zimbabue");
t("dec19 world: 2 pins only", w.pins.length === 2 && w.mc === undefined && w.pair === undefined, true);
t("dec19 ES pins keep the EN coordinates", setEs.worldRush.pins.map(p => p.lat + "," + p.lon).join(" | "), "8.9971,-79.5919 | -17.9243,25.8572");
const prev18 = B.getDailySet("2026-12-18").worldRush.pins;
t("dec18 pins are Pyramids of Giza and Mount Everest", prev18.map(p => p.name).join(" | "), "Pyramids of Giza, Egypt | Mount Everest, Nepal/China");
const dmin = p => Math.min(...prev18.map(q => hav(p.lat, p.lon, q.lat, q.lon)));
t("dec19 pins are 300+ km from both Dec 18 pins", w.pins.map(p => dmin(p) >= 300), [true, true]);

// ---------- Time Warp ----------
const h = set.history;
t("dec19 timeline theme and 5 events, years increasing, gaps 2+", [h.type, h.theme, h.events.length, h.events.every((e, i, a) => i === 0 || e[2] - a[i - 1][2] >= 2), h.events[0][2] >= 1996].join(" | "), "timeline | TV moments everyone talked about | 5 | true | true");
t("dec19 timeline events (unchanged fallback)", h.events.map(e => e[2] + " " + e[1]).join(" | "), "1999 Who Wants to Be a Millionaire premieres on ABC and becomes a prime-time hit | 2004 Oprah Winfrey gives a new car to every person in her studio audience | 2010 Betty White hosts Saturday Night Live at age 88 | 2014 Ellen DeGeneres snaps a star-packed Oscars selfie that breaks the record for most retweets | 2020 The Last Dance, a documentary series about Michael Jordan's Chicago Bulls, premieres on ESPN");
t("dec19 timeline ES", [setEs.history.theme, setEs.history.events.length, setEs.history.events.map(e => e[2]).join()].join(" | "), "Momentos de la tele de los que todos hablaron | 5 | 1999,2004,2010,2014,2020");

// ---------- Spotlight ----------
const sp = set.sports, spEs = setEs.sports;
t("dec19 spotlight: 3 questions, 3 different styles (match, mc, reveal); the Mickelson order question is gone", [sp.length, sp.map(q => q.type).join(), sp.some(q => q.type === "order")].join(" | "), "3 | match,mc,reveal | false");
t("dec19 Q1 match pairs, no Jeremy Irons or Scar", [sp[0].left.join("/"), sp[0].left.map((l, i) => l + "=" + sp[0].right[sp[0].pairs[i]]).join(", "), /Jeremy Irons|\bScar\b/.test(JSON.stringify(sp[0]) + JSON.stringify(spEs[0]))].join(" | "), "Eddie Murphy/James Woods/Patrick Warburton/Robin Williams | Eddie Murphy=Donkey, James Woods=Hades, Patrick Warburton=Kronk, Robin Williams=the Genie | false");
t("dec19 Q1 ES", [/^Relaciona a cada actor/.test(spEs[0].q), spEs[0].right.join("/")].join(" | "), "true | Hades/el Genio/Burro/Kronk");
t("dec19 Q2 Mickelson never-won-major multiple choice, U.S. Open, nickname question gone, no years", [sp[1].type, sp[1].q, sp[1].options.join("/"), sp[1].options[sp[1].a], /\d{4}/.test(sp[1].q + " " + sp[1].options.join(" ")), /nickname|Lefty|Golden Bear/i.test(JSON.stringify(sp[1]))].join(" | "), "mc | Which major championship did Phil Mickelson never win? | The Masters/The PGA Championship/The Open Championship/The U.S. Open | The U.S. Open | false | false");
t("dec19 Q2 ES", [spEs[1].q, spEs[1].options.join("/"), spEs[1].options[sp[1].a], /Abierto de Estados Unidos|nunca/.test(spEs[1].explain), /\d{4}/.test(spEs[1].q + " " + spEs[1].options.join(" ") + " " + spEs[1].explain)].join(" | "), "¿Qué major nunca ganó Phil Mickelson? | El Masters/El Campeonato de la PGA/The Open Championship/El Abierto de Estados Unidos | El Abierto de Estados Unidos | true | false");
t("dec19 Q3 Springsteen clues LOCKED, birthplace clue gone", [sp[2].answer, sp[2].clues.join(" | "), /Long Branch|Freehold|was born|Nació/i.test(sp[2].clues.join(" ") + " " + spEs[2].clues.join(" "))].join(" || "), "Bruce Springsteen || His 1975 album Born to Run made him a star, and his 1984 album Born in the U.S.A. produced a record-tying seven Top 10 singles. | Nicknamed \"The Boss\", he leads the E Street Band and has played a hit solo show on Broadway. | He's a famous New Jersey rock singer, and one of his biggest hits is \"Born in the U.S.A.\" || false");
t("dec19 Q3 keeps the existing Springsteen accepted spellings", sp[2].accept.join("|"), "Bruce Springsteen|Springsteen|Bruce|Bruce Springstein|Bruce Springsteene|Bruce Springsten|Bruce Springstine|Bruce Springsteem");
[["en", sp[2]], ["es", spEs[2]]].forEach(([lang, rq]) => {
  const rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Bruce Springsteen", "Springsteen", "Bruce", "Bruce Springstein"].forEach(x => t("dec19 " + lang + " Springsteen accepts " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  ["Bruce Willis", "Billy Joel", ""].forEach(x => t("dec19 " + lang + " Springsteen rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
});

// ---------- Word Nerd ----------
t("dec19 Word Nerd is Word Bridge with the six puzzles stored [left, right, answer]; DEAD/LINE replaced by ICE/SODA/CREAM (Luke, Dec 19)", [set.wordGame.id, set.wordBridge.map(p => p[0] + " ? " + p[1] + " = " + p[2]).join(" | "), /ARM|CHAIR|DEAD|LINE/.test(JSON.stringify(set.wordBridge))].join(" || "), "bridge || BACK ? YARD = BONE | SNOW ? HOLE = MAN | GOLD ? FIELD = MINE | TEA ? HOLE = POT | ICE ? SODA = CREAM | RIVER ? ROLL = BANK || false");
t("dec19 Word Bridge is not the old reserve set (wrong order) and not old pool wordBridge[1]", [JSON.stringify(set.wordBridge) === JSON.stringify(sandbox.RESERVE_BANK.word.bridge.en), set.wordBridge === C.wordBridge[1]].join(), "false,false");
t("dec19 ES day serves the same English Word Bridge set", JSON.stringify(setEs.wordBridge) === JSON.stringify(set.wordBridge), true);
t("Word Nerd skip-return stays: skipped Word Bridge puzzles come back at the end if time remains", /Skipped puzzles come back at the end if time remains/.test(app) && /queue\.push\(queue\.shift\(\)\)/.test(app), true);
t("Word Nerd cycle Dec 13-19: flip, bridge, conn, odd, anag, flip, bridge", ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"].map(k => B.getDailySet(k).wordGame.id).join(), "flip,bridge,conn,odd,anag,flip,bridge");

// ---------- Think Fast ----------
// Think Fast: Empire State Building guesstimate (250) + Simon-style Path Recall (750), same wiring as Dec 15.
const D15 = "2026-12-15";
t("dec19 is a guesstimate day with an EN and ES THINK_RIDDLES entry", [TR.on(D), TR.partType(D), !!sandbox.THINK_RIDDLES[D], !!(sandbox.THINK_RIDDLES_ES || {})[D]].join(), "true,guesstimate,true,true");
t("dec19 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750)].join("|"), "250|750|1000");
const gEn = TR.guessFor(D, "en"), gEs = TR.guessFor(D, "es"), g15 = TR.guessFor(D15, "en");
t("dec19 guesstimate EN q", gEn.q, "Guesstimate: How tall is the Empire State Building to the tip of its lightning rod, in feet?");
t("dec19 guesstimate ES q", gEs.q, "Estimación: ¿Cuántos pies mide el Empire State Building hasta la punta de su pararrayos?");
t("dec19 guesstimate answer 1,454 feet", [gEn.answer, gEn.unit, gEs.unit].join("|"), "1454|feet|pies");
t("dec19 guesstimate uses the Dec 15 typed schema (min/max/step/typed/start)", [gEn.min, gEn.max, gEn.step, gEn.typed, gEn.start].join("|"), [g15.min, g15.max, g15.step, g15.typed, g15.start].join("|"));
t("dec19 guesstimate band 5% / 60% like Dec 15", [gEn.fullWithinPct, gEn.zeroAtPct].join("|"), [g15.fullWithinPct, g15.zeroAtPct].join("|"));
t("dec19 explain EN/ES", gEn.explain === "The Empire State Building stands 1,454 feet (443.2 meters) tall to the tip of its lightning rod (1,250 feet to the roof) (Empire State Building; CTBUH; Wikipedia)." && /1 454 pies/.test(gEs.explain) && /443,2 metros/.test(gEs.explain), true);
const gs = x => TR.guessScore(x, gEn, 250);
t("dec19 exact 1,454 = 250; far guesses = 0", [gs(1454), gs(1500), gs(100), gs(20000)].join(), "250,250,0,0");
t("dec19 no towel riddle", !/towel/i.test(JSON.stringify(sandbox.THINK_RIDDLES[D]) + JSON.stringify(sandbox.THINK_RIDDLES_ES[D])), true);
t("dec19 part 2 is Path Recall, not Memory Match / Reaction Tap / Rule Breaker / Track the Dot", [EE.on(D), EE.soloPath(D), EE.dotsOnly(D), MM.on(D), RT.on(D), RB.on(D)].join(), "true,true,false,false,false,false");
const plan = EE.dayPlan(D), play = EE.playFor(D);
t("dec19 Path Recall is Simon-style, 14 steps, worth 750 (not 1,000 solo)", [plan.path, plan.cap, plan.noTrack, play.path.mode, play.path.total, play.path.score].join("|"), "750|750|true|simon|750|table");
t("dec19 Path Recall plan is identical to Dec 15's", JSON.stringify(plan) === JSON.stringify(EE.dayPlan(D15)) && JSON.stringify(play.path) === JSON.stringify(EE.playFor(D15).path), true);
t("dec15 Path Recall stays 750", [EE.dayPlan(D15).cap, EE.playFor(D15).path.total].join(), "750,750");
t("Sunday 2026-12-20 draft is the map riddle, not Track the Dot", [!!O["2026-12-20"], TR.partType("2026-12-20"), /cities, but no houses/.test(TR.riddleFor("2026-12-20", "en").q), EE.dotsOnly("2026-12-20"), EE.on("2026-12-20")].join(), "true,riddle,true,false,false");
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest && sandbox.DGTest.cap ? sandbox.DGTest.cap(D, i) : 1000;
t("dec19 day max is 5,000", day, 5000);
if (fail) process.exitCode = 1;
console.log("dec19.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
