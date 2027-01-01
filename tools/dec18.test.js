/* 2026-12-18 DRAFT (not yet approved by Luke; per-item OK needed before anything is published):
   World Rush (Pyramids of Giza, Egypt easy; Mount Everest, Nepal/China medium-hard), Time Warp ("Premieres, disasters and farewells"),
   Spotlight (Q1 Ja Morant reveal ladder 250, Q2 Succession Roy family actor-to-character match 350, Q3 SZA SOS multiple choice 400),
   Word Nerd Unscramble (new set 15), Think Fast Reaction Tap alone (1,000), opening on its directions card.
   All five categories, 5,000 max.  node tools/dec18.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-18", B = sandbox.BCDaily;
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
t("dec18 overrides", JSON.stringify(o), JSON.stringify({ worldRush: 84, history: 85, sports: 83, wordFlip: 15 }));
t("dec17/16 overrides unchanged", [O["2026-12-17"], O["2026-12-16"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":83,"history":84,"sports":82,"anagram":17}', '{"worldRush":82,"history":83,"sports":81,"oddOneOut":16}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length, C.wordFlip.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length, E.wordFlip.length].join(), "100,101,99,19|100,101,99,19");
t("dec18 set carries the pinned content (not the fallback reserve)", [set.worldRush === C.worldRush[84], set.history === C.history[85], set.sports === C.sports[83], set.wordFlip === C.wordFlip[15], !set.worldRush.__rid, !set.history.__rid, !set.sports.__rid].join(), "true,true,true,true,true,true,true");

// ---------- World Rush ----------
const w = set.worldRush;
t("dec18 world pins", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join(" | "), "Pyramids of Giza, Egypt@29.9792,31.1342 | Mount Everest, Nepal/China@27.9881,86.925");
t("dec18 world ES names", setEs.worldRush.pins.map(p => p.name).join(" | "), "Pirámides de Guiza, Egipto | Monte Everest, Nepal/China");
t("dec18 world: 2 pins only", w.pins.length === 2 && w.mc === undefined && w.pair === undefined, true);
t("dec18 ES pins keep the EN coordinates", setEs.worldRush.pins.map(p => p.lat + "," + p.lon).join(" | "), "29.9792,31.1342 | 27.9881,86.925");
const prev17 = B.getDailySet("2026-12-17").worldRush.pins;
t("dec17 pins are Grand Canyon and Stonehenge", prev17.map(p => p.name).join(" | "), "Grand Canyon, Arizona, USA | Stonehenge, England");
const dmin = p => Math.min(...prev17.map(q => hav(p.lat, p.lon, q.lat, q.lon)));
t("dec18 pins are 300+ km from both Dec 17 pins (Grand Canyon, Stonehenge)", w.pins.map(p => dmin(p) >= 300), [true, true]);
console.log("   distances from Dec 17 pins (km): " + w.pins.map(p => p.name + ": " + prev17.map(q => Math.round(hav(p.lat, p.lon, q.lat, q.lon))).join(" / ")).join("; ") + "; between the two Dec 18 pins: " + Math.round(hav(w.pins[0].lat, w.pins[0].lon, w.pins[1].lat, w.pins[1].lon)));
const norm = s => String(s).toLowerCase().split(",")[0].trim();
const usedNames = new Set();
for (const k of Object.keys(O)) { const ww = C.worldRush[O[k].worldRush]; if (k !== D && ww && ww.pins) ww.pins.forEach(p => usedNames.add(norm(p.name))); }
C.worldRush.forEach((x, i) => { if (i !== 84 && x.pins) x.pins.forEach(p => usedNames.add(norm(p.name))); });
(sandbox.RESERVE_BANK.worldRush || []).forEach(it => it.en.pins.forEach(p => usedNames.add(norm(p.name))));
t("dec18 pins do not repeat any earlier pin by name", w.pins.map(p => usedNames.has(norm(p.name))), [false, false]);
const usedSites = [];
C.worldRush.forEach((x, i) => { if (i !== 84 && x.pins) x.pins.forEach(p => usedSites.push(p)); });
(sandbox.RESERVE_BANK.worldRush || []).forEach(it => it.en.pins.forEach(p => usedSites.push(p)));
t("dec18 pins are not the same site (within 25 km) as any earlier pool or reserve pin", w.pins.map(p => usedSites.some(q => hav(p.lat, p.lon, q.lat, q.lon) < 25)), [false, false]);

// ---------- Time Warp ----------
const h = set.history;
t("dec18 timeline theme and 5 events, years increasing, gaps 2+", [h.type, h.theme, h.events.length, h.events.every((e, i, a) => i === 0 || e[2] - a[i - 1][2] >= 2), h.events[0][2] >= 1996].join(" | "), "timeline | Premieres, disasters and farewells | 5 | true | true");
t("dec18 timeline events", h.events.map(e => e[2] + " " + e[1]).join(" | "), "1999 Star Wars: Episode I – The Phantom Menace hits theaters, bringing Star Wars back after 16 years | 2003 The space shuttle Columbia breaks apart during reentry, and all seven astronauts aboard are lost | 2010 A devastating earthquake strikes Haiti, killing more than 200,000 people | 2014 Malaysia Airlines Flight MH370 vanishes on a flight from Kuala Lumpur to Beijing | 2020 Basketball legend Kobe Bryant dies in a helicopter crash with his daughter Gianna and seven others");
t("dec18 timeline ES", [setEs.history.theme, setEs.history.events.length, setEs.history.events.map(e => e[2]).join()].join(" | "), "Estrenos, desastres y despedidas | 5 | 1999,2003,2010,2014,2020");
const earlier = [];
C.history.forEach((x, i) => { if (i !== 85 && x) { const ev = x.events || [].concat((x.r1 || {}).events || [], (x.r2 || {}).events || []); ev.forEach(e => earlier.push(String(e[1]).toLowerCase())); } });
(sandbox.RESERVE_BANK.history || []).forEach(it => it.en.events.forEach(e => earlier.push(String(e[1]).toLowerCase())));
const keys = [["phantom menace"], ["columbia"], ["earthquake strikes haiti"], ["mh370"], ["kobe bryant"]];
t("dec18 timeline events never used on an earlier timeline (pool, live days and reserve)", keys.map(ks => earlier.some(e => ks.some(k => e.includes(k)))), [false, false, false, false, false]);
t("dec18 timeline has none of the banned or rejected topics", /berlin wall|lehman|mandela|diana|brexit|covid|notre-dame|queen elizabeth|ever given|titan|concorde|harry|meghan|victoria falls|meme|pokemon|glenn|hudson/i.test(JSON.stringify(h)), false);

// ---------- Spotlight ----------
const sp = set.sports, spEs = setEs.sports;
t("dec18 spotlight: 3 questions, 3 different styles (reveal, match, mc), no Which came first / pair", [sp.length, sp.map(q => q.type).join(), sp.some(q => q.type === "pair")].join(" | "), "3 | reveal,match,mc | false");
t("dec18 Q1 reveal ladder: Ja Morant, 3 clues, name not in the clues or prompt", [sp[0].answer, sp[0].clues.length, /\bja\b|morant/i.test(sp[0].clues.join(" ") + sp[0].prompt), /\bja\b|morant/i.test(spEs[0].clues.join(" ") + spEs[0].prompt)].join(" | "), "Ja Morant | 3 | false | false");
[["en", sp[0]], ["es", spEs[0]]].forEach(([lang, rq]) => {
  const rp = A.splitAccept(rq.accept);
  const rO = { aliases: rp.aliases, given: [].concat(rp.given, rq.given || [], rq.exactOnly || []), exactOnly: rq.exactOnly, q: rq.prompt, person: rq.person, wrong: rq.wrong };
  ["Ja Morant", "ja morant", "Morant", "Jah Morant", "Jay Morant", "Ja Morrant", "Ja Morante"].forEach(x => t("dec18 " + lang + " Morant accepts " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  ["orant", "morannt", "morent"].forEach(x => t("dec18 " + lang + " Morant accepts misspelling " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), true));
  ["Ja", "ja", "Zion Williamson", "LaMelo Ball", ""].forEach(x => t("dec18 " + lang + " Morant rejects " + JSON.stringify(x), A.checkAnswer(x, [rq.answer], rO), false));
});
t("dec18 Q2 match: big-screen icons actor-to-character match, 4 actors, pairs valid", [/^Big-screen icons: match each actor/.test(sp[1].q), sp[1].left.join("/"), sp[1].right.join("/"), sp[1].pairs.slice().sort().join(), sp[1].left.map((l, i) => l + "=" + sp[1].right[sp[1].pairs[i]]).join(", ")].join(" | "), "true | Johnny Depp/Jim Carrey/Harrison Ford/George Clooney | The Grinch/Danny Ocean/Willy Wonka/Han Solo | 0,1,2,3 | Johnny Depp=Willy Wonka, Jim Carrey=The Grinch, Harrison Ford=Han Solo, George Clooney=Danny Ocean");
t("dec18 Q2 ES", [/^Íconos de la pantalla grande: relaciona/.test(spEs[1].q), spEs[1].left.join("/"), spEs[1].right.join("/")].join(" | "), "true | Johnny Depp/Jim Carrey/Harrison Ford/George Clooney | El Grinch/Danny Ocean/Willy Wonka/Han Solo");
t("dec18 Q3 multiple choice: SZA, SOS", [sp[2].q, sp[2].options.join("/"), sp[2].options[sp[2].a]].join(" | "), "Which singer released the 2022 album SOS, featuring the hits \"Kill Bill\" and \"Good Days\"? | Doja Cat/SZA/Summer Walker/H.E.R. | SZA");
t("dec18 Q3 ES", [/^¿Qué cantante lanzó en 2022 el álbum SOS/.test(spEs[2].q), spEs[2].options[1]].join(" | "), "true | SZA");
// Subject/answer fields only (answers, accept lists, match sides, order items, pair sides, prompts, clues); a name that appears only as a wrong answer or a multiple-choice distractor is not a used subject.
const subjText = q => { if (!q || typeof q !== "object") return ""; const c = Object.assign({}, q); delete c.wrong; delete c.options; return JSON.stringify(c); };
const pastSubj = [].concat(...C.sports.filter((_, i) => i !== o.sports).map(d => Array.isArray(d) ? d : [d]), ...E.sports.filter((d, i) => d && i !== o.sports).map(d => Array.isArray(d) ? d : [d]), ...((sandbox.RESERVE_BANK.sports || []).flatMap(d => [].concat(d.en || [], d.es || [])))).map(subjText).join(" ");
const pastSpot = JSON.stringify(C.sports.filter((_, i) => i !== o.sports)) + JSON.stringify(E.sports.filter((_, i) => i !== o.sports)) + JSON.stringify(sandbox.RESERVE_BANK.sports || []);
t("dec18 Spotlight subjects (Ja Morant, big-screen icons match, SZA) never used before; Q2 actors/characters only ever appeared as distractors or wrong answers", [/morant/i.test(pastSpot), /johnny depp|jim carrey|harrison ford|george clooney|willy wonka|grinch|han solo|danny ocean|brian cox|succession/i.test(pastSubj), /\bsza\b/i.test(pastSpot)].join(), "false,false,false");

// ---------- Word Nerd ----------
t("dec18 Word Nerd is Unscramble with the new set 15", [set.wordGame.id, set.wordFlip.map(x => x[0]).join(",")].join(" | "), "flip | ROCKET,HONEST,TIMID,PIANO,CANYON,RAPID");
t("dec18 Unscramble ES set", setEs.wordFlip.map(x => x[0]).join(","), "COHETE,HONESTO,TÍMIDO,PIANO,CAÑÓN,VELOZ");
t("dec18 Unscramble hints are discreet riddle-style clues (Luke, Dec 18: hints need to be more discreet), EN and ES", [set.wordFlip.map(x => x[1]).join(), setEs.wordFlip.map(x => x[1]).join(), set.wordFlip.map(x => x[2]).join(" | "), setEs.wordFlip.map(x => x[2]).join(" | ")].join(" || "), "riddle,riddle,riddle,riddle,riddle,riddle || riddle,riddle,riddle,riddle,riddle,riddle || Leaves a fiery trail on the pad | Doesn't fudge the numbers | Hangs back at the edge of the room | Eighty-eight choices, black and white | Carved out over millions of years | Blink and it's gone || Deja una estela de fuego al despegar | No maquilla los hechos | Se queda atrás, sin dar el primer paso | Ochenta y ocho piezas en blanco y negro | Tallado durante millones de años | Parpadeas y ya pasó");
t("dec18 Unscramble hints never contain their word", set.wordFlip.concat(setEs.wordFlip).every(x => !x[2].toUpperCase().normalize("NFD").replace(/\p{M}/gu, "").includes(x[0].normalize("NFD").replace(/\p{M}/gu, ""))), true);
t("Word Nerd cycle Dec 13-19: flip, bridge, conn, odd, anag, flip, bridge", ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"].map(k => B.getDailySet(k).wordGame.id).join(), "flip,bridge,conn,odd,anag,flip,bridge");
const usedWords = new Set();
C.wordFlip.forEach((s, i) => { if (i !== 15) s.forEach(x => usedWords.add(x[0])); });
E.wordFlip.forEach((s, i) => { if (i !== 15 && s) s.forEach(x => usedWords.add(x[0])); });
const rw = sandbox.RESERVE_BANK.word && sandbox.RESERVE_BANK.word.flip;
if (rw) { (rw.en || []).forEach(x => usedWords.add(x[0])); (rw.es || []).forEach(x => usedWords.add(x[0])); }
t("dec18 Unscramble words (EN and ES) were never used in an earlier Unscramble set or the reserve", set.wordFlip.concat(setEs.wordFlip).map(x => usedWords.has(x[0])), [false, false, false, false, false, false, false, false, false, false, false, false]);
t("dec13 Unscramble unchanged (CASTLE...) and Dec 17 Anagram Rush unchanged (HUNTER)", [B.getDailySet("2026-12-13").wordFlip.map(x => x[0]).join(","), B.getDailySet("2026-12-17").anagram.letters].join(" | "), "CASTLE,BRIGHT,SILENT,GARDEN,JOURNEY,FORTUNE | HUNTER");

// ---------- Think Fast ----------
t("dec18 Think Fast has no part 1: no THINK_RIDDLES entry in EN or ES, and the fallback does not add one", [TR.on(D), TR.plan(D, "en") == null, TR.plan(D, "es") == null, !!sandbox.THINK_RIDDLES[D], !!(sandbox.THINK_RIDDLES_ES || {})[D], sandbox.FallbackDay.think(D) == null].join(" | "), "false | true | true | false | false | true");
t("dec18 part 2 is Reaction Tap, not Memory Match / Rule Breaker / eagle", [RT.on(D), MM.on(D), RB.on(D), EE.on ? EE.on(D) : false].join(), "true,false,false,false");
t("dec18 Reaction Tap uses standard timing and is worth the full 1,000 (250 + 375 + 375)", [RT.timingFor(D).id, RT.dayPlan(D).cap, RT.dayPlan(D).rounds.join()].join(" | "), "standard | 1000 | 250,375,375");
t("dec18 Reaction Tap: a perfect game scores 1,000 and the rounds scale only when a part 1 is present", [RT.scoreTotal([250, 375, 375]), RT.scoreRound(12, 12, 0, RT.roundPts({ day: D }, 0)), RT.roundPts({ gamePts: 750 }, 0)].join(), "1000,250,187.5");
t("dec18 slot 5 name is Reaction Tap and slot cap is 1,000", [sandbox.DGScore.slot5Name(D), sandbox.DGTest && sandbox.DGTest.cap ? sandbox.DGTest.cap(D, 4) : "n/a"].join(" | "), "Reaction Tap | 1000");
t("dec18 Think Fast is Reaction Tap alone, opened by its directions card; Think Fast skips the category intro (like Dec 17 Memory Match)", [/reactionDirectionsDay\(session && session\.key\)\) return reactionDirectionsCard\(\(\) => runReactionGame\(null, 0, true\)\)/.test(app), /i === 4 && reactionDirectionsDay\(session\.key\)/.test(app), /function reactionDirectionsDay\(key\) \{ return key === "2026-12-18" \|\| key === "2026-12-26" \|\| key === "2027-01-02"; \}/.test(app), /nextBtn\(actionBar\(body\), tr\("Start →"\)/.test(app.slice(app.indexOf("function reactionDirectionsCard"))), /skipHowto: introNoHowto \|\| !!skipHowto/.test(app)].join(), "true,true,true,true,true");
t("dec17 Memory Match directions card unchanged", [/function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(app), MM.on("2026-12-17")].join(), "true,true");
t("Reaction Tap days before Dec 18 are unchanged (Dec 10, Dec 13 still Reaction Tap; Dec 16, Dec 17 not)", [RT.on("2026-12-10"), RT.on("2026-12-13"), RT.on("2026-12-16"), RT.on("2026-12-17")].join(), "true,true,false,false");
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest && sandbox.DGTest.cap ? sandbox.DGTest.cap(D, i) : 1000;
t("dec18 Reaction Tap drift: enabled only on 2026-12-18, round 1 static, round 3 faster than round 2, directions mention drifting", [RT.driftOn(D), RT.driftOn("2026-12-13"), RT.driftSpeedFor(0, "good", RT.driftFor(D)), RT.driftSpeedFor(2, "good", RT.driftFor(D)) > RT.driftSpeedFor(1, "good", RT.driftFor(D)), RT.introFor(D) === RT.DRIFT_INTRO].join(), "true,false,0,true,true");
t("dec18 day max is 5,000", day, 5000);
if (fail) process.exitCode = 1;
console.log("dec18.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
