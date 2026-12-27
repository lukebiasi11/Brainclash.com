/* 2026-12-17 DRAFT (not yet approved by Luke; per-item OK needed before anything is published):
   World Rush (Grand Canyon, Arizona easy; Stonehenge, England medium-hard), Time Warp ("Premieres, champions and big-screen finales"),
   Spotlight (Q1 Stephen Curry multiple choice 250, Q2 Anne Hathaway reveal ladder 350, Q3 Billie Eilish albums in order 400),
   Word Nerd Anagram Rush (HUNTER, appended as anagram set 17), Think Fast Memory Match alone (1,000; Luke, Dec 16 9:44 PM), opening on its directions card; Anagram Rush Undo button.
   All five categories, 5,000 max.  node tools/dec17.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-17", B = sandbox.BCDaily;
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
t("dec17 overrides", JSON.stringify(o), JSON.stringify({ worldRush: 83, history: 84, sports: 82, anagram: 17 }));
t("dec16/15/14 overrides unchanged", [O["2026-12-16"], O["2026-12-15"], O["2026-12-14"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":82,"history":83,"sports":81,"oddOneOut":16}', '{"worldRush":81,"history":82,"sports":80,"connections":17}', '{"worldRush":80,"history":81,"sports":79}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "93,94,92|93,94,92");
t("dec17 set carries the pinned content (not the fallback reserve)", [set.worldRush === C.worldRush[83], set.history === C.history[84], set.sports === C.sports[82], !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid].join(), "true,true,true,true,true,true");

// ---------- World Rush ----------
const w = set.worldRush;
t("dec17 world pins", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Grand Canyon, Arizona, USA@36.0544,-112.1401 | Stonehenge, England@51.1789,-1.8262");
t("dec17 world ES names", setEs.worldRush.pins.map(p => p.name).join(" | "), "Gran Cañón, Arizona, EE. UU. | Stonehenge, Inglaterra");
t("dec17 world: 2 pins only", w.pins.length === 2 && w.mc === undefined && w.pair === undefined, true);
const prev16 = B.getDailySet("2026-12-16").worldRush.pins;
const dmin = p => Math.min(...prev16.map(q => hav(p.lat, p.lon, q.lat, q.lon)));
t("dec17 pins are 300+ km from both Dec 16 pins (Louisville, Plitvice)", w.pins.map(p => dmin(p) >= 300), [true, true]);
const norm = s => String(s).toLowerCase().split(",")[0].trim();
const usedNames = new Set();
for (const k of Object.keys(O)) { const ww = C.worldRush[O[k].worldRush]; if (k !== D && ww && ww.pins) ww.pins.forEach(p => usedNames.add(norm(p.name))); }
C.worldRush.forEach((x, i) => { if (i !== 83 && x.pins) x.pins.forEach(p => usedNames.add(norm(p.name))); });
(sandbox.RESERVE_BANK.worldRush || []).forEach(it => it.en.pins.forEach(p => usedNames.add(norm(p.name))));
t("dec17 pins do not repeat any earlier pin by name", w.pins.map(p => usedNames.has(norm(p.name))), [false, false]);
const usedSites = [];
C.worldRush.forEach((x, i) => { if (i !== 83 && x.pins) x.pins.forEach(p => usedSites.push(p)); });
t("dec17 pins are not the same site (within 25 km) as any earlier pool pin", w.pins.map(p => usedSites.some(q => hav(p.lat, p.lon, q.lat, q.lon) < 25)), [false, false]);

// ---------- Time Warp ----------
const h = set.history;
t("dec17 timeline theme and 5 events, years increasing, gaps 2+", [h.type, h.theme, h.events.length, h.events.every((e, i, a) => i === 0 || e[2] - a[i - 1][2] >= 2), h.events[0][2] >= 1996].join(" | "), "timeline | Premieres, champions and big-screen finales | 5 | true | true");
t("dec17 timeline events", h.events.map(e => e[2] + " " + e[1]).join(" | "), "2000 Survivor premieres on CBS and kicks off the reality TV boom | 2002 Spider-Man hits theaters, starring Tobey Maguire as the web-slinging superhero | 2012 The London Summer Olympics open with a spectacular ceremony | 2019 Avengers: Endgame hits theaters and breaks the opening weekend record | 2022 Argentina beats France on penalties to win the World Cup, and Lionel Messi lifts the trophy");
t("dec17 timeline ES", [setEs.history.theme, setEs.history.events.length, setEs.history.events.map(e => e[2]).join()].join(" | "), "Estrenos, campeones y finales de la pantalla grande | 5 | 2000,2002,2012,2019,2022");
const earlier = [];
C.history.forEach((x, i) => { if (i !== 84 && x && x.events) x.events.forEach(e => earlier.push(String(e[1]).toLowerCase())); });
const keys = [["survivor"], ["spider-man"], ["london summer olympics", "london 2012"], ["endgame"], ["argentina beats france", "messi lifts"]];
t("dec17 timeline events never used on an earlier timeline", keys.map(ks => earlier.some(e => ks.some(k => e.includes(k)))), [false, false, false, false, false]);
t("dec17 timeline has none of the banned or rejected topics", /berlin wall|lehman|mandela|diana|brexit|covid|notre-dame|queen elizabeth|ever given|titan|concorde|harry|meghan|victoria falls|meme/i.test(JSON.stringify(h)), false);

// ---------- Spotlight ----------
const sp = set.sports, spEs = setEs.sports;
const style = q => q.type;
t("dec17 spotlight: 3 questions, 3 different styles (mc, reveal, order), no Which came first / pair", [sp.length, sp.map(style).join(), sp.some(q => q.type === "pair")].join(" | "), "3 | mc,reveal,order | false");
t("dec17 Q1 multiple choice: Stephen Curry, answer Davidson", [sp[0].q, sp[0].options.join("/"), sp[0].options[sp[0].a]].join(" | "), "Which college did Stephen Curry play for before the Golden State Warriors drafted him in 2009? | Duke/Davidson/North Carolina/Kentucky | Davidson");
t("dec17 Q2 reveal ladder: Anne Hathaway, 3 clues, name not in the clues or prompt", [sp[1].answer, sp[1].clues.length, /anne|hathaway/i.test(sp[1].clues.join(" ") + sp[1].prompt)].join(" | "), "Anne Hathaway | 3 | false");
t("dec17 Q2 clues are Luke's 9:50 PM Hathaway clues in his order, no Oscars co-host clue", sp[1].clues.join(" || "), "She played Mia Thermopolis in The Princess Diaries. || She played Andy Sachs in The Devil Wears Prada. || She played Selina Kyle in The Dark Knight Rises and won an Oscar as Fantine in Les Misérables.");
t("dec17 timeline explanation gives the Spider-Man US release date and no Brazil", [/May 3, 2002/.test(h.explain), /brazil/i.test(JSON.stringify(h))].join(), "true,false");
[["en", sp[1]], ["es", spEs[1]]].forEach(([lang, rq]) => {
  const rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: true, wrong: rq.wrong };
  ["Anne Hathaway", "anne hathaway", "Hathaway", "hathaway", "Anne Hathway"].forEach(x => t("dec17 " + lang + " Hathaway accepts " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  ["Anne", "anne", "Emily Blunt", "Mia Thermopolis", "Catwoman", "Florence Pugh", ""].forEach(x => t("dec17 " + lang + " Hathaway rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
});
const pastSpot = JSON.stringify(C.sports.filter((_, i) => i !== o.sports)) + JSON.stringify(E.sports.filter((_, i) => i !== o.sports));
t("dec17 Anne Hathaway was never a Spotlight answer before", /hathaway/i.test(pastSpot), false);
t("dec17 Q2 ES clues match Luke's order, and neither explanation mentions the 2011 Oscars co-hosting", [spEs[1].clues.join(" || "), /Franco|Academy Awards|Premios Óscar|Oscars/i.test(sp[1].explain + spEs[1].explain)].join(" | "), "Interpretó a Mia Thermopolis en El diario de la princesa. || Interpretó a Andy Sachs en El diablo viste a la moda. || Interpretó a Selina Kyle en Batman: El caballero de la noche asciende y ganó un Óscar por su papel de Fantine en Los miserables. | false");
t("dec17 Q3 order: Billie Eilish albums, pairScoring", [sp[2].q, sp[2].items.join(" / "), sp[2].pairScoring].join(" | "), "Put these Billie Eilish albums in order of release, earliest first. | When We All Fall Asleep, Where Do We Go? / Happier Than Ever / Hit Me Hard and Soft | true");
t("dec17 spotlight ES present", [/^¿En qué universidad jugó Stephen Curry/.test(spEs[0].q), spEs[0].options[1], /^Identifica a esta actriz/.test(spEs[1].prompt), spEs[1].clues.length, /^Ordena estos álbumes de Billie Eilish/.test(spEs[2].q), !/anne|hathaway/i.test(spEs[1].clues.join(" ")), spEs[1].answer === "Anne Hathaway", /Spider-Man/.test(setEs.history.events[1][1]), !/brasil/i.test(JSON.stringify(setEs.history))].join(), "true,Davidson,true,3,true,true,true,true,true");
// Dec 17 fix: Hathaway misspellings accepted with the live reveal grading options (person not set), EN and ES; LatAm Spanish title.
[["en", sp[1]], ["es", spEs[1]]].forEach(([lang, rq]) => {
  const hp = A.splitAccept(rq.accept);
  const hO = { aliases: hp.aliases, given: [].concat(hp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["athaway", "hatheway", "ahathaway", "anne hatheway", "Anne Hatheway"].forEach(x => t("dec17 " + lang + " Hathaway accepts misspelling " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], hO), true));
  ["Anne", "Florence Pugh", "Emily Blunt"].forEach(x => t("dec17 " + lang + " Hathaway still rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], hO), false));
});
t("dec17 Q2 ES clue 3 and explanation use the LatAm title Batman: El caballero de la noche asciende", [spEs[1].clues[2].includes("Batman: El caballero de la noche asciende"), spEs[1].explain.includes("Batman: El caballero de la noche asciende"), /Dark Knight Rises/.test(spEs[1].clues.join(" ") + spEs[1].explain)].join(), "true,true,false");
t("dec17 spotlight subjects not Sabrina Carpenter", /sabrina/i.test(JSON.stringify(sp)), false);

// ---------- Word Nerd ----------
t("dec17 Word Nerd is Anagram Rush with HUNTER", [set.wordGame.id, set.anagram.letters].join(), "anag,HUNTER");
t("Word Nerd cycle Dec 13-18: flip, bridge, conn, odd, anag, flip", ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"].map(k => B.getDailySet(k).wordGame.id).join(), "flip,bridge,conn,odd,anag,flip");
t("HUNTER was never a played Anagram Rush set before (played: GARDEN SILVER MARKET TRAVEL STABLE PLAYER SEARCH FOREST PLEASE ORANGE WINTER)", ["GARDEN", "SILVER", "MARKET", "TRAVEL", "STABLE", "PLAYER", "SEARCH", "FOREST", "PLEASE", "ORANGE", "WINTER"].includes(set.anagram.letters), false);
t("appending set 17 did not move other days' anagram letters (Dec 12 WINTER, Dec 18 CASTLE fallback, Dec 22 CASTLE fallback)", [B.getDailySet("2026-12-12").anagram.letters, B.getDailySet("2026-12-18").anagram.letters].join(), "WINTER,CASTLE");

// ---------- Think Fast ----------
t("dec17 Think Fast has no part 1: no THINK_RIDDLES entry in EN or ES, and the fallback does not add one", [TR.on(D), TR.plan(D, "en") == null, TR.plan(D, "es") == null, !!sandbox.THINK_RIDDLES[D], !!(sandbox.THINK_RIDDLES_ES || {})[D], sandbox.FallbackDay.think(D) == null].join(" | "), "false | true | true | false | false | true");
t("the unused sequence 3, 6, 11, 18, 27 -> 38 is kept in the source, commented out, EN and ES", [/^\/\/ window\.THINK_RIDDLES\["2026-12-17"\] = \{/m.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), /^\/\/   seq: \[3, 6, 11, 18, 27\],/m.test(fs.readFileSync(path.join(root, "content.js"), "utf8")), /^\/\/ window\.THINK_RIDDLES_ES\["2026-12-17"\] = \{/m.test(fs.readFileSync(path.join(root, "content.es.js"), "utf8"))].join(), "true,true,true");
t("dec17 Think Fast is Memory Match alone, opened by its directions card; Think Fast skips the category intro (like Dec 16 Rule Breaker)", [/memoryDirectionsDay\(session && session\.key\)\) return memoryDirectionsCard\(\(\) => runMemoryGame\(null, 0\)\)/.test(app), /i === 4 && ruleBreakerDay\(session\.key\) && session\.key === "2026-12-16" \|\| i === 4 && memoryDirectionsDay\(session\.key\)/.test(app), /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27"; \}/.test(app), /nextBtn\(actionBar\(body\), tr\("Start →"\)/.test(app.slice(app.indexOf("function memoryDirectionsCard")))].join(), "true,true,true,true");
t("dec17 Memory Match is worth the full 1,000: 8 pairs x 125, 2 free misses, -100 after", [MM.pairsPts(1, 1000, D), MM.pairsPts(8, 1000, D), MM.scoreOf(8, 0, 0, true, 1000, D), MM.scoreOf(8, 2, 0, true, 1000, D), MM.scoreOf(8, 3, 0, true, 1000, D), MM.scoreOf(4, 5, 0, false, 1000, D)].join(), "125,1000,1000,1000,900,200");
t("dec17 part 2 is Memory Match, not Rule Breaker / Reaction Tap / eagle", [MM.on(D), RB.on(D), RT.on(D), EE.on ? EE.on(D) : false].join(), "true,false,false,false");
t("dec17 Memory Match uses hard scoring (2 free misses, then -100)", [MM.hardOn ? MM.hardOn(D) : "n/a"].join(), "true");
t("dec16 unchanged: Rule Breaker day, riddle removed, no Memory Match", [RB.on("2026-12-16"), MM.on("2026-12-16")].join(), "true,false");
// ---------- Anagram Rush Undo (Luke, Dec 16 9:42 PM) ----------
t("Anagram Rush has an Undo button next to Shuffle / Clear / Submit, styled like the others, labelled Undo (ES Deshacer via tr)", [app.includes('class: "btn undo-btn"'), app.includes('built.pop(); draw(); } }, tr("\u21a9 Undo"))'), app.includes('undoBtn, h("button", { class: "btn", onclick: () => { built = []; draw(); } }, tr("Clear"))'), app.includes('class: "row anag-ctrls"'), fs.readFileSync(path.join(root, "i18n.js"), "utf8").includes('"\u21a9 Undo": "\u21a9 Deshacer"')].join(), "true,true,true,true,true");
t("Undo is disabled while the current word is empty, and the four controls share one non-wrapping row", [app.includes("undoBtn.disabled = built.length === 0;"), fs.readFileSync(path.join(root, "style.css"), "utf8").includes(".row.anag-ctrls{flex-wrap:nowrap")].join(), "true,true");
if (fail) process.exitCode = 1;
console.log("dec17.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
