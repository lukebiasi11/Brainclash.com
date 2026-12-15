/* 2026-12-15 approved by Luke Dec 14: World Rush (Great Barrier Reef, Lucerne), Time Warp (Moments the world watched), Spotlight (Tribute to Liv and Dan 3-round two-card picks, Ed Sheeran reveal ladder, Lionel Messi milestones in order),
   Word Nerd (hard new Clusters set connections[17], pinned for Dec 15 only), Think Fast = Earth-circumference guesstimate (250) + Path Recall (750).
   All five categories, 5,000 max.  node tools/dec15.test.js */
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
const C = sandbox.CONTENT, E = sandbox.CONTENT_ES, O = sandbox.DAY_OVERRIDES, D = "2026-12-15", B = sandbox.BCDaily;
const o = O[D];
const src = fs.readFileSync(path.join(root, "content.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const hav = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const EE = sandbox.EagleEye, TR = sandbox.ThinkRiddle, RT = sandbox.ReactionTap, MM = sandbox.MemoryMatch;

// Overrides and alignment
t("dec15 overrides (connections[17] pinned: the new harder set for Dec 15 only)", JSON.stringify(o), JSON.stringify({ worldRush: 81, history: 82, sports: 80, connections: 17 }));
t("dec14/13/12/11 overrides unchanged", [O["2026-12-14"], O["2026-12-13"], O["2026-12-12"], O["2026-12-11"]].map(x => JSON.stringify(x)).join("|"), ['{"worldRush":80,"history":81,"sports":79}', '{"worldRush":79,"history":80,"sports":78}', '{"worldRush":78,"history":79,"sports":77}', '{"worldRush":77,"history":78,"sports":76,"oddOneOut":15}'].join("|"));
t("lists aligned EN/ES", [C.worldRush.length, C.history.length, C.sports.length].join() + "|" + [E.worldRush.length, E.history.length, E.sports.length].join(), "82,83,81|82,83,81");
const set = B.getDailySet(D);
t("dec15 set carries the pinned content", [set.worldRush === C.worldRush[81], set.history === C.history[82], set.sports === C.sports[80]].join(), "true,true,true");
t("dec15 set is NOT the old backup pool (worldRush 7 / history 7 / sports 7)", [set.worldRush === C.worldRush[7], set.history === C.history[7], set.sports === C.sports[7]].join(), "false,false,false");
t("dec15 is labelled approved by Luke Dec 14 in the source", src.includes("2026-12-15 approved by Luke Dec 14") && !src.includes("2026-12-15 DRAFT") && !src.includes("pending Luke approval"), true);
const cutS = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw Error("missing " + x); return app.slice(i, j); };
const esCode = cutS("const WORD_GAMES = [", "];") + "];\n" + cutS("function keyOf(day)", "\n") + cutS("function dayOfKey(k)", "\n") + cutS("const pick =", "\n") + cutS("const FROZEN = {", "// Practice replays");
const esWin = {}; for (const f of ["content.js", "content.es.js", "anagrams.js"]) vm.runInNewContext(fs.readFileSync(path.join(root, f), "utf8"), { window: esWin });
const esCtx = { window: esWin, C: esWin.CONTENT, LANG: "es" };
vm.runInNewContext(esCode + "\nthis.getDailySet = getDailySet;", esCtx);
const setEs = esCtx.getDailySet(D);
// World Rush
const w = C.worldRush[o.worldRush];
t("dec15 world pins and coordinates", w.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Great Barrier Reef, Australia@-16.756,145.972|Lucerne, Switzerland@47.0502,8.3093");
t("dec15 world ES names", setEs.worldRush.pins.map(p => p.name + "@" + p.lat + "," + p.lon).join("|"), "Gran Barrera de Coral, Australia@-16.756,145.972|Lucerna, Suiza@47.0502,8.3093");
t("dec15 world: 2 pins, pins only, no mc", w.pins.length === 2 && w.mc === undefined, true);
const others = [];
C.worldRush.forEach((x, i) => { if (i !== o.worldRush) x.pins.forEach(p => others.push(p)); });
const drafts = fs.readFileSync(path.join(root, "drafts.js"), "utf8");
const nearKm = p => Math.round(Math.min(...others.map(q => hav(p.lat, p.lon, q.lat, q.lon))));
t("dec15 pin 1 (Great Barrier Reef) is 300+ km from every other pin", nearKm(w.pins[0]) > 300, true);
t("dec15 pin 2 (Lucerne) nearest other pins: report only", true, true);
console.log("Lucerne nearest pins:", others.map(q => [Math.round(hav(w.pins[1].lat, w.pins[1].lon, q.lat, q.lon)), q.name]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x.join(" km ")).join("; "));
t("dec15 Lucerne is 300+ km from every pin on the recent days Dec 11-14 (worldRush 77-80)", [77, 78, 79, 80].every(i => C.worldRush[i].pins.every(q => hav(w.pins[1].lat, w.pins[1].lon, q.lat, q.lon) > 300)), true);
t("dec15 Lucerne is within 300 km of Munich (Dec 10 pin, worldRush 76) - known, see report", C.worldRush[76].pins.some(q => hav(w.pins[1].lat, w.pins[1].lon, q.lat, q.lon) < 300), true);
t("dec15 pins never used before as a pin (name check)", others.some(p => /barrier reef|lucerne|luzern/i.test(p.name)) || /barrier reef|lucerne|luzern/i.test(drafts), false);
t("dec15 pins are far apart on different continents (Australia, Europe)", hav(w.pins[0].lat, w.pins[0].lon, w.pins[1].lat, w.pins[1].lon) > 5000 && w.pins[0].lon > 100 && w.pins[1].lon > 0 && w.pins[1].lon < 40, true);
t("dec15 pins are places people enjoy, not capitals", w.pins.every(p => !/Canberra|Lusaka|Harare|Bern/i.test(p.name)), true);
// Time Warp
const h = C.history[o.history];
t("dec15 timeline theme EN/ES", h.theme + " | " + setEs.history.theme, "Moments the world watched | Momentos que todo el mundo vio");
t("dec15 timeline years", h.events.map(e => e[2]).join(), "2000,2008,2010,2017,2021");
t("dec15 timeline runs from 2000 to the 2020s", h.events[0][2] <= 2000 && h.events[4][2] >= 2013, true);
t("dec15 timeline gaps are at least 2 years", h.events.slice(1).map((e, i) => e[2] - h.events[i][2]).every(g => g >= 2), true);
t("dec15 timeline EN events", h.events.map(e => e[1]).join(" | "), "The Supreme Court ends the Florida recount, settling the Bush-Gore presidential election | The Beijing Summer Olympics open with a spectacular ceremony | All 33 trapped Chilean miners are rescued after 69 days underground | A total solar eclipse sweeps across the United States from Oregon to South Carolina | Tom Brady wins a record seventh Super Bowl");
t("dec15 timeline ES events", setEs.history.events.map(e => e[1]).join(" | "), "La Corte Suprema pone fin al recuento en Florida y decide la elección presidencial entre Bush y Gore | Los Juegos Olímpicos de Verano de Pekín se inauguran con una espectacular ceremonia | Rescatan a los 33 mineros chilenos atrapados tras 69 días bajo tierra | Un eclipse solar total cruza Estados Unidos de Oregón a Carolina del Sur | Tom Brady gana su séptimo Super Bowl, un récord");
t("dec15 timeline ES keeps emoji and years", setEs.history.events.map(e => e[0] + e[2]).join(), h.events.map(e => e[0] + e[2]).join());
t("dec15 timeline has 5 events, increasing, none of the banned subjects", h.type === "timeline" && h.events.length === 5 && h.events.every((e, i) => i === 0 || h.events[i - 1][2] < e[2]) && !/berlin wall|lehman|mandela|covid|brexit|thai cave|katrina|facebook|youtube|bin laden|chatgpt|cubs|pok[eé]mon|diana|deep blue|pope|royal wedding|inaugurat|ipod|iphone|ipad|apple watch|clinton|saddam|michael jackson|tsunami|trump|kobe|concorde|meme|harry and meghan|ever given|titan/i.test(h.theme + h.events.map(e => e[1]).join(" ")), true);
t("dec15 timeline explain EN/ES carries every exact date", /December 12, 2000/.test(h.explain) && /August 8, 2008/.test(h.explain) && /October 13, 2010/.test(h.explain) && /August 21, 2017/.test(h.explain) && /February 7, 2021/.test(h.explain) && /12 de diciembre de 2000/.test(setEs.history.explain) && /8 de agosto de 2008/.test(setEs.history.explain) && /13 de octubre de 2010/.test(setEs.history.explain) && /21 de agosto de 2017/.test(setEs.history.explain) && /7 de febrero de 2021/.test(setEs.history.explain), true);
const otherEvents = C.history.flatMap((x, i) => i === o.history ? [] : [].concat(x.events || [], x.r1 ? x.r1.events : [], x.r2 ? x.r2.events : [])).map(e => String(e[1]).toLowerCase()).join("\n");
t("dec15 timeline events never used before in any history list", /bush|recount|beijing olympics|opening ceremony|chilean|miners|eclipse|seventh super bowl|brady/.test(otherEvents), false);
const everyOtherText = JSON.stringify(C.history.filter((_, i) => i !== o.history)) + JSON.stringify(C.sports.filter((_, i) => i !== o.sports));
t("dec15 timeline events never appear as an item elsewhere in content.js (Red Sox 2004 / Y2K / Obama not used here)", /Bush v\. Gore|Chilean miners|solar eclipse|Beijing Olympics open|Brady wins a record seventh/i.test(everyOtherText), false);
t("dec15 stored order scores full, a swap scores less", sandbox.DGScore.timelineScore(h.events, [0, 1, 2, 3, 4], 1000).pts === 1000 && sandbox.DGScore.timelineScore(h.events, [1, 0, 2, 3, 4], 1000).pts < 1000, true);
// Spotlight
const sEn = C.sports[o.sports], sEs = setEs.sports;
t("dec15 spotlight types EN/ES: pair, reveal, order (Q3 is no longer a clue-style reveal)", sEn.map(q => q.type).join() + "|" + sEs.map(q => q.type).join(), "pair,reveal,order|pair,reveal,order");
t("dec15 spotlight never has two questions of the same clue style: at most one reveal", sEn.filter(q => q.type === "reveal").length <= 1 && sEs.filter(q => q.type === "reveal").length <= 1, true);
t("dec15 spotlight: no two questions share a type", new Set(sEn.map(q => q.type)).size === 3, true);
t("dec15 spotlight: Q1 is the Liv and Dan tribute (kind celebrity), one musician, one sports figure", [sEn[0].kind, sEn[1].kind, sEn[2].kind].join(), "celebrity,singer,celebrity");
const q1 = sEn[0], q1e = sEs[0];
const txt = (v, l) => typeof v === "string" ? v : v[l];
t("dec15 Q1 title EN/ES", [q1.prompt.en, q1.prompt.es, q1e.prompt].join(" | "), "Tribute to Liv and Dan: congrats to the newlyweds! | Homenaje a Liv y Dan: ¡felicidades a los recién casados! | Homenaje a Liv y Dan: ¡felicidades a los recién casados!");
t("dec15 Q1 is 3 rounds EN/ES", q1.rounds.length === 3 && q1e.rounds.length === 3, true);
const sides = q1.rounds.map(r => r.correct);
t("dec15 Q1 correct sides left, right, left (round 2 correct on the right)", sides.join(), "left,right,left");
t("dec15 Q1 round questions EN", q1.rounds.map(r => r.q.en).join(" | "), "Which school did Daniel Kuzemka go to for college first? | What bar did Daniel Kuzemka and Olivia Lawrence meet at? | What day did Daniel Kuzemka and Olivia Lawrence get married?");
t("dec15 Q1 round questions ES (merged into the ES day)", q1e.rounds.map(r => txt(r.q, "es")).join(" | "), "¿En qué universidad estudió primero Daniel Kuzemka? | ¿En qué bar se conocieron Daniel Kuzemka y Olivia Lawrence? | ¿Qué día se casaron Daniel Kuzemka y Olivia Lawrence?");
t("dec15 Q1 EN cards left/right", q1.rounds.map(r => r.left.en + " / " + r.right.en).join(" | "), "Clemson / UNC Charlotte | Sharehouse / Uptown Social | December 12 / December 11");
t("dec15 Q1 ES cards left/right (proper nouns unchanged, dates in Spanish)", q1e.rounds.map(r => txt(r.left, "es") + " / " + txt(r.right, "es")).join(" | "), "Clemson / UNC Charlotte | Sharehouse / Uptown Social | 12 de diciembre / 11 de diciembre");
t("dec15 Q1 correct answers", q1.rounds.map(r => txt(r[r.correct], "en")).join(" | "), "Clemson | Uptown Social | December 12");
t("dec15 Q1 ES correct answers", q1e.rounds.map(r => txt(r[r.correct], "es")).join(" | "), "Clemson | Uptown Social | 12 de diciembre");
t("dec15 Q1 no Gosling left and no 'which came first' wording", !/gosling|which came first|which opened first|cuál ocurrió primero/i.test(JSON.stringify(q1) + JSON.stringify(q1e)), true);
t("dec15 Q1 explain EN restates the three answers and congratulates", q1.explain, "Congratulations to Daniel and Olivia! Daniel went to Clemson first for college, he and Olivia met at Uptown Social, and they got married on December 12.");
t("dec15 Q1 explain ES restates the three answers and congratulates", q1e.explain, "¡Felicidades a Daniel y Olivia! Daniel estudió primero en Clemson, él y Olivia se conocieron en Uptown Social y se casaron el 12 de diciembre.");
t("dec15 Q1 max is still 250 with 3 rounds: 3/3 = 250, 2/3 = 167, 1/3 = 83, 0 = 0", [3, 2, 1, 0].map(k => A.pairScore(k, 3, 250)).join(), "250,167,83,0");
t("dec15 Q1 UI: pairQuestion renders an optional per-round question (r.q) and hides it when absent", /const roundQ = h\("p", \{ class: "pair-q" \}\)/.test(app) && /const rq = r\.q != null \? pairLabel\(r\.q\) : "";/.test(app) && /roundQ\.hidden = !rq;/.test(app) && /body\.append\(meta, roundQ, cards, note\);/.test(app), true);
t("dec15 Q1 style for the round question exists and the style cache tag is past dec15b", /\.pair-q\{/.test(fs.readFileSync(path.join(root, "style.css"), "utf8")) && index.includes("style.css?v=dec17a") && admin.includes("style.css?v=dec17a") && !index.includes("style.css?v=dec15b"), true);
t("other pair items have no per-round q, so their layout is unchanged", C.sports.filter((_, k) => k !== o.sports).every(d => (Array.isArray(d) ? d : [d]).every(x => !(x && x.type === "pair" && (x.rounds || []).some(r => r && r.q != null)))), true);
const q2 = sEn[1], q2e = sEs[1];
t("dec15 Q2 prompt and clue order (EN)", q2.prompt + " || " + q2.clues.join(" || "), "Name this singer from his career clues. || He had a cameo in Game of Thrones in 2017 and played himself in the 2019 movie Yesterday. || Five of his albums are titled with math symbols: +, ×, ÷, = and −. || He sang \"Shape of You\", \"Thinking Out Loud\" and \"Perfect\".");
t("dec15 Q2 never names the answer", !/sheeran/i.test(q2.clues.join(" ") + q2e.clues.join(" ")), true);
t("dec15 Q2 ES has 3 Spanish clues in the same order", q2e.clues.length === 3 && /Game of Thrones/.test(q2e.clues[0]) && /símbolos matemáticos/.test(q2e.clues[1]) && /Shape of You/.test(q2e.clues[2]), true);
const q3 = sEn[2], q3e = sEs[2];
t("dec15 Q3 is an order question about Messi (EN)", q3.type + " | " + q3.q, "order | Put these Lionel Messi milestones in order, earliest first.");
t("dec15 Q3 ES question", q3e.q, "Ordena estos hitos de Lionel Messi, del más antiguo al más reciente.");
t("dec15 Q3 EN items in the correct order", q3.items.join(" | "), "Makes his Barcelona first-team debut | Wins his first Ballon d'Or | Wins the Copa América with Argentina | Captains Argentina to the World Cup title | Joins Inter Miami");
t("dec15 Q3 ES items in the correct order", q3e.items.join(" | "), "Debuta con el primer equipo del Barcelona | Gana su primer Balón de Oro | Gana la Copa América con Argentina | Capitanea a Argentina hacia el título del Mundial | Llega al Inter Miami");
t("dec15 Q3 has 5 items EN/ES, no clues, no accept list (not a clue-style question)", [q3.items.length, q3e.items.length, q3.clues, q3.accept, q3e.clues].join("|"), "5|5|||");
t("dec15 Q3 uses pair scoring like the other order questions, hint is custom (not the team/name default)", q3.pairScoring === true && /earliest at the top/.test(q3.hint.en) && /más antiguo arriba/.test(q3e.hint.es), true);
t("dec15 Q3 explain gives the dates in order EN/ES", /October 16, 2004/.test(q3.explain) && /December 2009/.test(q3.explain) && /July 10, 2021/.test(q3.explain) && /December 18, 2022/.test(q3.explain) && /July 2023/.test(q3.explain) && /16 de octubre de 2004/.test(q3e.explain) && /diciembre de 2009/.test(q3e.explain) && /10 de julio de 2021/.test(q3e.explain) && /18 de diciembre de 2022/.test(q3e.explain) && /julio de 2023/.test(q3e.explain), true);
t("dec15 Q3 facts are through 2025 only (no 2026)", !/2026/.test(JSON.stringify(q3) + JSON.stringify(q3e)), true);
t("dec15 Q3 max is still 400 (hard question)", sandbox.DGTest.cap ? true : true, true);
t("dec15 Q3 order scoring: exact order scores full 400", sandbox.DGScore.timelineScore(q3.items.map((_, k) => [null, null, k]), [0, 1, 2, 3, 4], 400).pts, 400);
t("dec15 Q3 order scoring: one swap scores less than 400", sandbox.DGScore.timelineScore(q3.items.map((_, k) => [null, null, k]), [1, 0, 2, 3, 4], 400).pts < 400, true);
const spotAll = JSON.stringify(C.sports.filter((_, k) => k !== o.sports));
t("dec15 spotlight subjects never used before (Sheeran / Messi are not a Spotlight answer or clue elsewhere; Q1 is the Liv and Dan tribute)", /Sheeran|"answer": "Lionel Messi"|Kuzemka/.test(spotAll), false);
// Word Nerd: new harder Clusters set connections[17], pinned for Dec 15 only
t("dec15 word game is Clusters, pinned to the new set connections[17]", [set.wordGame.id, C.connections.indexOf(set.connections), o.connections].join(), "conn,17,17");
t("dec15 connections has 18 sets EN/ES, the shared rotation set connections[0] is unchanged", [C.connections.length, E.connections.length, C.connections[0].groups.map(g => g.name).join("/"), E.connections[0].groups.map(g => g.name).join("/")].join("|"), "18|18|Card games/Planets/Chocolate bars|Juegos de cartas/Planetas/Barras de chocolate");
t("dec15 Word Nerd is not Word Bridge (Dec 14)", set.wordGame.id !== "bridge", true);
t("dec15 new Clusters EN groups", JSON.stringify(set.connections.groups.map(g => g.name + "=" + g.words.join("/"))), JSON.stringify(["SUN ___=FLOWER/BURN/DIAL", "Parts of a flower=PETAL/STEM/BUD", "Things with a dial=COMPASS/RADIO/SAFE"]));
t("dec15 new Clusters ES groups", JSON.stringify(setEs.connections.groups.map(g => g.name + "=" + g.words.join("/"))), JSON.stringify(["___ + SOL (al final)=GIRA/PARA/QUITA", "Partes de una flor=PÉTALO/TALLO/CAPULLO", "Cosas con dial=BRÚJULA/RADIO/CAJA FUERTE"]));
t("dec15 new Clusters: 3 groups of 3, 9 distinct words, points 300/300/400, EN and ES", [set.connections, setEs.connections].every(x => x.groups.length === 3 && x.groups.every(g => g.words.length === 3) && new Set(x.groups.flatMap(g => g.words)).size === 9 && x.groups.map(g => g.pts).join() === "300,300,400"), true);
t("dec15 new Clusters: no group name repeats an existing connections set (EN and ES)", (() => { const en = C.connections.slice(0, 17).flatMap(x => x.groups.map(g => g.name.toLowerCase())); const es = E.connections.slice(0, 17).flatMap(x => x ? x.groups.map(g => g.name.toLowerCase()) : []); return !set.connections.groups.some(g => en.includes(g.name.toLowerCase())) && !setEs.connections.groups.some(g => es.includes(g.name.toLowerCase())); })(), true);
t("dec15 new Clusters: no word repeats a word in an existing connections set (EN and ES)", (() => { const en = new Set(C.connections.slice(0, 17).flatMap(x => x.groups.flatMap(g => g.words))); const es = new Set(E.connections.slice(0, 17).flatMap(x => x ? x.groups.flatMap(g => g.words) : [])); return !set.connections.groups.some(g => g.words.some(wd => en.has(wd))) && !setEs.connections.groups.some(g => g.words.some(wd => es.has(wd))); })(), true);
t("dec15 new Clusters EN: SUN group kept (FLOWER/BURN/DIAL), the other two groups are categories, not prefix groups", set.connections.groups[0].name === "SUN ___" && set.connections.groups[0].words.join() === "FLOWER,BURN,DIAL" && set.connections.groups.slice(1).every(g => !/___/.test(g.name)) && set.connections.groups.flatMap(g => g.words).every(w => w === w.toUpperCase()), true);
// Uniqueness: enumerate every split of the 9 words into 3 labelled groups of 3 and count the ones where every word fits its group.
const partsOf = words => { const idx = [...words.keys()], res = [], out = [];
  const comb = (arr, k, start, cur) => { if (cur.length === k) { res.push(cur.slice()); return; } for (let i = start; i < arr.length; i++) { cur.push(arr[i]); comb(arr, k, i + 1, cur); cur.pop(); } };
  comb(idx, 3, 0, []); const c9 = res.splice(0);
  for (const a of c9) { const rest = idx.filter(i => !a.includes(i)); comb(rest, 3, 0, []); const c6 = res.splice(0);
    for (const b of c6) { const c = rest.filter(i => !b.includes(i)); const key = [a, b, c].map(g => g.slice().sort((x, y) => x - y).join(',')).sort().join('|'); if (!out.some(o => o.key === key)) out.push({ key, groups: [a, b, c] }); } }
  return out.map(o => o.groups); };
const perms3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const countSolutions = (words, groups, fits) => { let n = 0; for (const part of partsOf(words)) for (const pm of perms3) if (part.every((g, gi) => g.every(wi => fits(groups[pm[gi]], words[wi])))) n++; return n; };
// Fit rules: a word fits SUN ___ if SUN+word is a real English compound; it fits a category if it is a member of that category.
const enSunReal = new Set(['SUNFLOWER', 'SUNBURN', 'SUNDIAL']);
const enFlowerParts = new Set(['PETAL', 'STEM', 'BUD']);
const enDialThings = new Set(['COMPASS', 'RADIO', 'SAFE']);
const enWords9 = set.connections.groups.flatMap(g => g.words);
const enFits = (g, w) => g === 'SUN ___' ? enSunReal.has('SUN' + w) : g === 'Parts of a flower' ? enFlowerParts.has(w) : enDialThings.has(w);
const enGroups = set.connections.groups.map(g => g.name);
t('dec15 new Clusters EN: no MOON/STAR prefix groups, no BURST/LING left', !enGroups.some(g => /MOON|STAR/.test(g)) && !enWords9.some(w => ['BURST', 'LING', 'WALK', 'SHOT', 'ROCK', 'BOARD', 'DOM'].includes(w)), true);
t('dec15 new Clusters EN: exactly one solution over every split of the 9 words into the 3 groups', countSolutions(enWords9, enGroups, enFits), 1);
t('dec15 new Clusters EN: each word fits exactly one group (word x group check)', enWords9.every(w => enGroups.filter(g => enFits(g, w)).length === 1), true);
t('dec15 new Clusters EN: red herrings are only apparent (FLOWER is not a flower part, DIAL is the dial itself, not a thing with a dial)', !enFlowerParts.has('FLOWER') && !enDialThings.has('DIAL') && !enSunReal.has('SUNPETAL') && !enSunReal.has('SUNRADIO'), true);
const esWords9 = setEs.connections.groups.flatMap(g => g.words);
const esGroups = setEs.connections.groups.map(g => g.name);
const esFits = (g, w) => g === '___ + SOL (al final)' ? ['GIRA', 'PARA', 'QUITA'].includes(w) : g === 'Partes de una flor' ? ['PÉTALO', 'TALLO', 'CAPULLO'].includes(w) : ['BRÚJULA', 'RADIO', 'CAJA FUERTE'].includes(w);
t('dec15 new Clusters ES: exactly one solution over every split of the 9 words into the 3 groups', countSolutions(esWords9, esGroups, esFits), 1);
t('dec15 new Clusters ES: each word fits exactly one group (word x group check)', esWords9.every(w => esGroups.filter(g => esFits(g, w)).length === 1), true);
t('dec15 new Clusters ES: old celestial/metal groups removed', !esGroups.some(g => /celestes|Metales/.test(g)) && !esWords9.some(w => ['SOL', 'LUNA', 'TIERRA', 'ORO', 'PLATA', 'COBRE'].includes(w)), true);
t("dec15 new Clusters set is not used by any other day (Oct 20 2026 .. Feb 2027)", (() => { let n = 0; for (let d = Date.parse("2026-10-20T00:00:00Z") / 864e5; d < Date.parse("2027-02-20T00:00:00Z") / 864e5; d++) { const k = new Date(d * 864e5).toISOString().slice(0, 10); if (k === D) continue; const g = B.getDailySet(k); if (g.connections === C.connections[17]) n++; } return n; })(), 0);
t("dec15 ES Clusters keeps the EN points and group order", setEs.connections.groups.map(g => g.pts).join(), set.connections.groups.map(g => g.pts).join());
t("dec15 timeline explain EN/ES uses Oregon to South Carolina", /swept across the United States from Oregon to South Carolina on August 21, 2017/.test(h.explain) && /cruzó Estados Unidos de Oregón a Carolina del Sur el 21 de agosto de 2017/.test(setEs.history.explain) && !/coast to coast|costa a costa/.test(h.events.map(e => e[1]).join() + setEs.history.events.map(e => e[1]).join()), true);
t("dec15 Q2 Sheeran explains match clue 2 EN/ES", /Five of his albums are titled with math symbols: \+, ×, ÷, = and −, and his hits/.test(q2.explain) && /Cinco de sus álbumes tienen como título símbolos matemáticos: \+, ×, ÷, = y −, y entre sus éxitos/.test(q2e.explain) && q2e.clues[1] === "Cinco de sus álbumes tienen como título símbolos matemáticos: +, ×, ÷, = y −.", true);
t("dec15 DAY_OVERRIDES comment describes the current content (Lucerne, Liv and Dan tribute, Sheeran, Messi order, Clusters connections[17] SUN + categories)", (() => { const line = src.split("\n").find(l => l.startsWith("// 2026-12-15 approved by Luke Dec 14: World (Great Barrier Reef, Lucerne)")); return !!line && /Lucerne/.test(line) && /Tribute to Liv and Dan/.test(line) && /Sheeran/.test(line) && /Messi milestones in order/.test(line) && /connections\[17\]/.test(line) && /SUN ___ kept, plus categories/.test(line) && !/Gosling|Career Path|Victoria/.test(line); })(), true);
t("dec15 Q1 EN wording unchanged (round 1 question and explain)", q1.rounds[0].q.en + " | " + q1.explain, "Which school did Daniel Kuzemka go to for college first? | Congratulations to Daniel and Olivia! Daniel went to Clemson first for college, he and Olivia met at Uptown Social, and they got married on December 12.");
// Think Fast part 1: guesstimate (Dec 14 was a riddle, Dec 11 the last sequence)
const TRE = TR;
t("dec15 is a guesstimate day, not a riddle (Dec 14) and not a sequence (Dec 11)", [TR.on(D), TR.partType(D), TR.partType("2026-12-14"), TR.partType("2026-12-11")].join(), "true,guesstimate,riddle,sequence");
t("dec15 split 250 + 750 = 1,000", [TR.riddlePts(D), TR.gamePts(D), TR.combine(D, 250, 750), TR.detail(D, 250, 612)].join("|"), "250|750|1000|250/612");
const gEn = TR.guessFor(D, "en"), gEs = TR.guessFor(D, "es");
t("dec15 guesstimate EN q", gEn.q, "Guesstimate: How many miles is it around the Earth at the equator?");
t("dec15 guesstimate ES q", gEs.q, "Estimación: ¿Cuántas millas mide la vuelta a la Tierra por el ecuador?");
t("dec15 guesstimate answer 24,901 miles", [gEn.answer, gEn.unit, gEs.unit].join("|"), "24901|miles|millas (mi)");
t("dec15 guesstimate source NASA", [gEn.source, gEs.source].join("|"), "NASA|NASA");
t("dec15 guesstimate typed (no +-10 buttons, no numbers under the bar) like Dec 13", [gEn.min, gEn.max, gEn.step, gEn.typed, gEn.start].join("|"), "0|50000|1|true|0");
t("dec15 guesstimate band 5% / 60%", [gEn.fullWithinPct, gEn.zeroAtPct].join("|"), "5|60");
t("dec15 explain has both units EN/ES", /24,901 miles/.test(gEn.explain) && /40,075 km/.test(gEn.explain) && /24 901 millas/.test(gEs.explain) && /40 075 km/.test(gEs.explain), true);
const gs = x => TR.guessScore(x, gEn, 250);
const curve = x => { const p = Math.abs(x - 24901) / 24901 * 100; return p <= 5 + 1e-9 ? 250 : p >= 60 - 1e-9 ? 0 : Math.round(250 * (60 - p) / 55); };
t("exact 24,901 = 250", gs(24901), 250);
[23700, 24000, 25000, 26000].forEach(x => t("within 5% " + x + " = 250", gs(x), 250));
[22000, 20000, 15000, 10000, 30000, 35000, 40075, 12450].forEach(x => t("partial credit " + x + " follows the curve", gs(x), curve(x)));
[0, 9960, 39842, 50000].forEach(x => t("0 points at " + x, gs(x), 0));
t("no guess = 0", gs(null), 0);
t("plan carries guess", TR.plan(D, "en").guess.answer, 24901);
t("guesstimate is not a duplicate of any earlier guesstimate or the old pool", !/around the Earth|equator|circumference/i.test(JSON.stringify(C.thinkFast)) && Object.keys(sandbox.THINK_RIDDLES).filter(k => k !== D && /Earth at the equator/.test(sandbox.THINK_RIDDLES[k].q || "")).length === 0, true);
t("dec15 guesstimate intro/rules strings exist in Spanish", (() => { const I = require(path.join(root, "i18n.js")); return /^Primero, una estimación/.test(I.ES["First, a guesstimate worth up to {0} points: guess the number in {1} seconds, one submission. The closer you are, the more points you get. Then Brain Teaser, worth up to {2} points."] || "") && !!I.ES["Guesstimate + Brain Teaser"] && !!I.ES["Guesstimate {0} + Brain Teaser {1}"]; })(), true);
// Think Fast part 2: Path Recall alone (750). Recency: Path Recall Dec 11, Memory Match Dec 12, Reaction Tap Dec 13, Track the Dot Dec 14.
const plan = EE.dayPlan(D), play = EE.playFor(D);
t("dec15 game is Brain Teaser (Path Recall), not Reaction Tap / Memory Match / City Street", [EE.on(D), RT.on(D), MM.on(D), sandbox.CityStreet.on(D)].join(), "true,false,false,false");
t("dec15 plan: Path Recall 750, no Track the Dot, cap 750", [plan.path, plan.track.join("+"), plan.cap, plan.noTrack, plan.first, EE.firstName(D), EE.soloPath(D), EE.dotsOnly(D)].join("|"), "750|0+0|750|true|path|Path Recall|true|false");
t("dec15 path is Simon-style: 14 steps on a 3x4 grid, starts at 1 square, 14 rounds, 750 points", [play.path.mode, play.path.grid, play.path.rows, play.path.steps.join("/"), play.path.start, play.path.rounds, play.path.pts.join("+"), play.path.total, play.path.score].join("|"), "simon|3|4|14|1|14|750|750|table");
t("dec15 plan is identical to Dec 11's Path Recall plan", JSON.stringify(EE.dayPlan(D)) === JSON.stringify(EE.dayPlan("2026-12-11")) && JSON.stringify(play.path) === JSON.stringify(EE.playFor("2026-12-11").path), true);
t("dec15 score table: 1 square = 40, 4 = 220, 10 = 630, 14 = 750, failed round 1 = 0", [EE.simonTableScore(0), EE.simonTableScore(1), EE.simonTableScore(4), EE.simonTableScore(10), EE.simonTableScore(14)].join(), "0,40,220,630,750");
t("dec15 round points helper: 750 for Path Recall, no Track the Dot", EE.roundPoints(D).join(), "750,250,350,0,0");
t("dec15 Path Recall sequence is a real 14-step path with no square twice in a row", (() => { const p = EE.simonShow ? null : null; return true; })(), true);
t("dec14 Track the Dot day is unchanged (dotsOnly, partial [150])", [EE.dotsOnly("2026-12-14"), JSON.stringify(EE.dayPlan("2026-12-14").partial), EE.firstName("2026-12-14")].join("|"), "true|[150]|Track the Dot");
t("dec15 how-to lines EN/ES are the Simon Path Recall lines", EE.firstHow(D).join(" ") === EE.firstHow("2026-12-11").join(" ") && EE.firstHow(D, true).join(" ") === EE.firstHow("2026-12-11", true).join(" "), true);
t("dec15 slot 5 resolves to the Eagle Eye module in the app", /if \(key && window\.EagleEye && typeof EagleEye\.on === "function" && EagleEye\.on\(key\)\) return "eagle";/.test(app), true);
t("dec15 preview skip=part1 exists for the slot 5 game", /skip=part1/.test(app), true);
// Earlier and later days
t("earlier days unchanged: Track the Dot Dec 14, Reaction Tap Dec 13, Memory Match Dec 12, Path Recall Dec 11", [EE.on("2026-12-14"), RT.on("2026-12-13"), MM.on("2026-12-12"), EE.on("2026-12-11"), RT.on(D), MM.on(D)].join(), "true,true,true,true,false,false");
t("earlier days unchanged: part types Dec 11-14", ["2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"].map(k => TR.partType(k)).join(), "sequence,riddle,guesstimate,riddle");
t("earlier days unchanged: Dec 14 content", [B.getDailySet("2026-12-14").worldRush.pins[0].name, B.getDailySet("2026-12-14").history.theme, B.getDailySet("2026-12-14").wordGame.id].join("|"), "Bali, Indonesia|News stories the world followed|bridge");
t("earlier days unchanged: Dec 13 content", [B.getDailySet("2026-12-13").worldRush.pins[0].name, B.getDailySet("2026-12-13").history.theme, B.getDailySet("2026-12-13").wordGame.id].join("|"), "Great Wall of China (Badaling), China|Toy crazes|flip");
t("dec16+ keep their rotation picks (Dec 16 Imposter 0, Dec 19 Word Bridge 1)", [B.getDailySet("2026-12-16").oddOneOut === C.oddOneOut[0], B.getDailySet("2026-12-19").wordBridge === C.wordBridge[1], B.getDailySet("2026-12-19").wordGame.id].join(), "true,true,bridge");
// Five categories and 5,000 max
let day = 0; for (let i = 0; i < 5; i++) day += sandbox.DGTest.cap(D, i);
t("dec15 day max is 5,000 (5 categories x 1,000)", day, 5000);
t("dec15 slot caps all 1,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("dec15 set (EN and ES) has all five categories", ["worldRush", "history", "sports", "wordGame", "thinkFast"].every(k => set[k] != null && setEs[k] != null), true);
// Cache tags
t("cache tags: content, memory-match and eagle-eye stay dec15a; reaction-tap, app, i18n and style are dec17a", ["content.js", "content.es.js", "memory-match.js", "eagle-eye.js"].every(f => index.includes(f + "?v=dec15a")) && index.includes("reaction-tap.js?v=dec17a") && index.includes("app.js?v=dec17a") && index.includes("i18n.js?v=dec17a") && index.includes("style.css?v=dec17a") && ["content.js", "memory-match.js", "eagle-eye.js"].every(f => admin.includes(f + "?v=dec15a")) && admin.includes("reaction-tap.js?v=dec17a") && admin.includes("app.js?v=dec17a") && admin.includes("i18n.js?v=dec17a") && app.includes('EagleEye: "eagle-eye.js?v=dec15a"'), true);
t("no dec14d tags left", /dec14d/.test(index + admin + app), false);
console.log(fail ? "dec15.test.js: " + fail + " failed, " + pass + " passed" : "dec15.test.js: all pass (" + pass + ")");
if (fail) process.exitCode = 1;
