/* Current-format fallback (Luke, Dec 13 and 14): Brain Clash must never fall back to the old question set, the rotation or the backup pool.
   From 2026-12-16, a date with no DAY_OVERRIDES entry gets a current-format day (fallback-day.js + reserve.js). Dec 16 itself is pinned
   (PR #227: riddle + Rule Breaker), so the fallback is checked here for every date from Dec 17 through 2027-12-31.   node tools/fallback-day.test.js */
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), cp = require("child_process");
const root = path.join(__dirname, "..");
const { load, dump, addDays } = require("./schedule-dump.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond, info) => t(name + (cond || info === undefined ? "" : " [" + info + "]"), !!cond, true);
const FROM = "2027-01-03", LAST = "2027-12-31";   // Dec 17 through Jan 2 are pinned or drafted, so the fallback is checked from Jan 3
const dates = []; for (let k = FROM; k <= LAST; k = addDays(k, 1)) dates.push(k);
const EN = load(root, {}), ES = load(root, { lang: "es" });
const FD = EN.FallbackDay, BANK = EN.RESERVE_BANK, USED = EN.RESERVE_USED, REUSE = EN.RESERVE_REUSE, C = EN.CONTENT, O = EN.DAY_OVERRIDES;
const SRC = require("./reserve-source.js");
const norm = FD.norm;
const style = q => q.type === "pair" ? "either-or-pair" : q.type === "order" ? "order" : q.type === "match" ? "match" : q.type === "reveal" ? (/career stops/i.test(q.prompt) ? "career-path" : "reveal-ladder") : q.type === "mc" ? "multiple-choice" : (q.type || "typed-answer");

// ---------- 1. the reserve bank ----------
const approvedAll = [].concat(BANK.worldRush, BANK.history, BANK.sports, BANK.think, Object.values(BANK.word), Object.values(BANK.word2 || {}));
t("reserve: every item is approved:false", approvedAll.every(x => x.approved === false), true);
t("reserve: seeded for 7 complete days (WR, TW, Spotlight, Think Fast part 1), all 5 Word Nerd games and a second Imposter and Anagram Rush set", [BANK.worldRush.length, BANK.history.length, BANK.sports.length, BANK.think.length, Object.keys(BANK.word).sort().join(), Object.keys(BANK.word2).sort().join()], [7, 7, 7, 7, "anag,bridge,conn,flip,odd", "anag,odd"]);
t("reserve: ids unique", new Set(approvedAll.map(x => x.id)).size, approvedAll.length);
t("reserve: nothing in the reserve is flagged used by the archive", ["worldRush", "history", "sports", "think"].every(k => BANK[k].every(it => FD.eligible(k, it))) && Object.keys(BANK.word).every(g => !FD.wordKeys(g, BANK.word[g].en).some(k => USED.words.indexOf(k) >= 0)), true);
// World Rush
{
  const pins = BANK.worldRush.flatMap(x => x.en.pins);
  t("reserve WR: every day has 2 pins (no mc / pair)", BANK.worldRush.every(x => x.en.pins.length === 2 && Object.keys(x.en).join() === "pins"), true);
  const far = (a, list) => list.every(q => FD.hav(a.lat, a.lon, q[0], q[1]) >= 25);
  t("reserve WR: no pin repeats a used archive/pool pin (not within 25 km, the same site)", pins.every(p => far(p, USED.pins)), true);
  t("reserve WR: no pin name was used", pins.every(p => USED.pinNames.indexOf(norm(p.name)) < 0), true);
  let near = 0; for (let i = 0; i < pins.length; i++) for (let j = i + 1; j < pins.length; j++) if (FD.hav(pins[i].lat, pins[i].lon, pins[j].lat, pins[j].lon) < 25) near++;
  t("reserve WR: no two reserve pins are the same site (within 25 km)", near, 0);
  t("reserve WR: ES keeps coordinates by index and names the same two places", BANK.worldRush.every(x => x.es.pins.length === 2 && x.es.pins.every(p => typeof p.name === "string" && p.name && p.lat === undefined)), true);
}
// Time Warp
{
  const bad = /berlin wall|lehman|mandela/i;
  t("reserve TW: one timeline of 5 events, strictly increasing years, gaps of 2+, 1996 or later", BANK.history.every(h => h.en.type === "timeline" && h.en.events.length === 5 && h.en.events.every((e, i, a) => e[2] >= 1996 && (i === 0 || e[2] - a[i - 1][2] >= 2))), true);
  t("reserve TW: no Berlin Wall, Lehman or Mandela", BANK.history.every(h => !bad.test(JSON.stringify(h))), true);
  t("reserve TW: no event repeats an archived event", BANK.history.every(h => FD.keysOf("history", h).every(k => USED.events.indexOf(k) < 0)), true);
  t("reserve TW: no event repeated inside the reserve", new Set(BANK.history.flatMap(h => h.en.events.map(e => norm(e[1])))).size, 35);
  t("reserve TW: explain carries every event's year, ES too", BANK.history.every(h => h.en.events.every(e => h.en.explain.indexOf(String(e[2])) >= 0 && h.es.explain.indexOf(String(e[2])) >= 0)), true);
  t("reserve TW: ES has 5 events and a theme", BANK.history.every(h => h.es.events.length === 5 && h.es.events.every(e => typeof e[1] === "string" && e[1]) && h.es.theme), true);
  const twAll = JSON.stringify(BANK.history.map(h => h.en));
  t("reserve TW: the seven timelines are the ones named (Days 1 and 2 as before, Day 3 replaced, Days 4 to 7 new)", ["Hudson", "Baumgartner", "Pharoah", "Moonlight", "Shatner", "Survivor", "Friends", "Twilight", "Force Awakens", "Endgame", "Prince", "Destiny", "Katy Perry", "Lady Gaga", "Shakira", "Millionaire", "Oprah", "Betty White", "Ellen", "Last Dance", "Bradbury", "Giants", "Mavericks", "Cavaliers", "UMBC", "Glenn", "Atlantis", "Falcon", "Perseverance", "Rent opens", "Mamma Mia", "Wicked", "Book of Mormon", "Hamilton"].filter(w => twAll.indexOf(w) < 0), []);
  t("reserve TW: Day 3 is Super Bowl halftime shows, no gadgets / tech theme and no YouTube anywhere in the reserve", [BANK.history[2].en.theme, /YouTube|Kindle|Instagram|Alexa|gadget|\btech\b/i.test(JSON.stringify(BANK.history.map(h => [h.en, h.es]))), /YouTube/i.test(JSON.stringify(BANK))], ["Super Bowl halftime shows", false, false]);
  t("reserve TW: the seven themes are all different and none was a used live theme", new Set(BANK.history.map(h => h.en.theme)).size, 7);
}
// Spotlight
{
  const sp = BANK.sports;
  t("reserve Spotlight: 3 questions a day in 3 DIFFERENT clue styles", sp.every(d => d.en.length === 3 && new Set(d.en.map(style)).size === 3), true);
  t("reserve Spotlight: declared styles match the questions", sp.every(d => JSON.stringify(d.en.map(style)) === JSON.stringify(d.styles)), true);
  t("reserve Spotlight: no archived subject or question stem is reused", sp.every(d => FD.keysOf("sports", d).every(k => USED.subjects.indexOf(k) < 0) && d.en.every(q => (q.type === "pair" ? q.rounds.flatMap(r => [r.left.en, r.right.en]) : [q.answer || q.q]).every(x => USED.subjects.indexOf(norm(x)) < 0))), true);
  t("reserve Spotlight: ES overlay lines up with every question", sp.every(d => d.es.length === 3 && d.es.every((e, i) => typeof (e.prompt || e.q) === "string" && typeof e.explain === "string" && (!d.en[i].clues || e.clues.length === 3) && (!d.en[i].items || e.items.length === d.en[i].items.length) && (!d.en[i].right || e.right.length === 4))), true);
  const rev = sp.flatMap(d => d.en).filter(q => q.type === "reveal");
  t("reserve Spotlight: reveal ladders have 3 clues, an answer in accept, wrong list, sources in explain", rev.length >= 3 && rev.every(q => q.clues.length === 3 && q.accept.indexOf(q.answer) >= 0 && q.wrong.length >= 5 && /\(.+\)\.?$/.test(q.explain) && !q.wrong.some(w => q.accept.map(a => a.toLowerCase()).indexOf(w) >= 0)), true);
  t("reserve Spotlight: hard clues never name the answer", rev.every(q => { const words = q.answer.toLowerCase().split(/\s+/).filter(w => w.length >= 4); return q.clues.concat([q.prompt]).every(c => words.every(w => c.toLowerCase().indexOf(w) < 0)); }), true);
  t("reserve Spotlight: no bare first name is accepted unless it is distinctive and exact-only", rev.every(q => { const first = q.answer.split(" ")[0].toLowerCase(); return q.accept.map(a => a.toLowerCase()).indexOf(first) < 0 || (q.exactOnly || []).map(a => a.toLowerCase()).indexOf(first) >= 0; }), true);
  const pairs = sp.flatMap(d => d.en).filter(q => q.type === "pair"), orders = sp.flatMap(d => d.en).filter(q => q.type === "order"), matches = sp.flatMap(d => d.en).filter(q => q.type === "match");
  t("reserve Spotlight: each pair has 5 rounds, each with a side and a dated note in EN and ES", pairs.length === 2 && pairs.every(q => q.rounds.length === 5 && q.rounds.every(r => (r.correct === "left" || r.correct === "right") && r.left.en && r.left.es && r.right.en && r.right.es && /\d{4}/.test(r.note.en) && /\d{4}/.test(r.note.es))), true);
  t("reserve Spotlight: pair rounds do not all have the same correct side", pairs.map(q => new Set(q.rounds.map(r => r.correct)).size), [2, 2]);
  t("reserve Spotlight: the Jay-Z pair has 10 distinct events and the right earlier side each round", [new Set(pairs[1].rounds.flatMap(r => [r.left.en, r.right.en])).size, pairs[1].rounds.map(r => r.correct).join()], [10, "right,left,right,right,left"]);
  // Day 4 to 7 order questions: the listed order is the real release / win order
  const chron = (q, dates) => q.items.map(x => dates[x]).every((d, i, a) => d && (i === 0 || a[i - 1] < d));
  const OD = { "Wins his first Masters": "2022-04-10", "Wins his second Masters": "2024-04-14", "Wins Olympic gold in Paris": "2024-08-04", "Wins the PGA Championship at Quail Hollow": "2025-05-18", "Wins the Open Championship at Royal Portrush": "2025-07-20", "Parachutes": "2000-07-10", "A Rush of Blood to the Head": "2002-08-26", "X&Y": "2005-06-06", "Viva la Vida or Death and All His Friends": "2008-06-12", "Mylo Xyloto": "2011-10-19", "Toronto Raptors": "2019", "Los Angeles Lakers": "2020", "Milwaukee Bucks": "2021", "Golden State Warriors": "2022", "Denver Nuggets": "2023", "The Curse of the Black Pearl": "2003-07-09", "Dead Man's Chest": "2006-07-07", "At World's End": "2007-05-25", "On Stranger Tides": "2011-05-20", "Dead Men Tell No Tales": "2017-05-26", "Toy Story": "1995-11-22", "Monsters, Inc.": "2001-11-02", "Ratatouille": "2007-06-29", "Up": "2009-05-29", "Inside Out": "2015-06-19" };
  t("reserve Spotlight: every order question (Pixar, Scheffler, Coldplay, NBA champions, Pirates) lists its items in true date order", orders.filter(q => q.items.every(x => OD[x])).map(q => chron(q, OD)), [true, true, true, true, true]);
  const mt = matches.map(q => q.left.map((l, i) => l + ">" + q.right[q.pairs[i]]).join("; "));
  t("reserve Spotlight: the match pairs are the real ones (stars to roles, singers to songs, voices to characters, bands to songs)", mt.filter(x => /Shrek|Imagine|Doja|Meryl/.test(x)).sort(), ["Doja Cat>Say So; Chappell Roan>Good Luck, Babe!; Travis Scott>Sicko Mode; Cardi B>Bodak Yellow", "Imagine Dragons>Believer; Twenty One Pilots>Stressed Out; Panic! at the Disco>High Hopes; Fall Out Boy>Centuries", "Meryl Streep>Miranda Priestly; Gal Gadot>Wonder Woman; Sigourney Weaver>Ellen Ripley; Keanu Reeves>John Wick", "Mike Myers>Shrek; Eddie Murphy>Donkey; Cameron Diaz>Princess Fiona; Antonio Banderas>Puss in Boots"].sort());
  t("reserve Spotlight: no subject repeats inside the reserve and every day has sports, film or TV and music in some order of 3", [new Set(sp.flatMap(d => d.subjects)).size, sp.map(d => d.subjects.length)], [21, [3, 3, 3, 3, 3, 3, 3]]);
  t("reserve Spotlight: order has 3-5 items in release order with pairScoring and a hint", orders.every(q => q.items.length >= 3 && q.items.length <= 5 && q.pairScoring === true && q.hint.en && q.hint.es && new Set(q.items.map(x => x.toLowerCase())).size === q.items.length), true);
  t("reserve Spotlight: match is 4 to 4 with pairs a permutation", matches.every(q => q.left.length === 4 && q.right.length === 4 && q.pairs.slice().sort().join() === "0,1,2,3"), true);
  const dateOrder = { "Casino Royale": 2006, "Quantum of Solace": 2008, "Skyfall": 2012, "Spectre": 2015, "No Time to Die": 2021 };
  t("reserve Spotlight: the Bond order is chronological", SRC.sports[0].en[1].items.map(x => dateOrder[x]).join() === "2006,2008,2012,2015,2021", true);
}
// Think Fast part 1
{
  const th = BANK.think;
  t("reserve Think Fast: types rotate riddle, sequence, guesstimate, riddle, guesstimate, riddle, sequence, 250 each, no riddle / question already used", th.map(x => x.part).join() === "riddle,sequence,guesstimate,riddle,guesstimate,riddle,sequence" && th.every(x => x.en.pts === 250 && FD.keysOf("think", x).every(k => USED.think.indexOf(k) < 0)), true);
  t("reserve Think Fast: no two consecutive days share a part 1 type, and the two sequences are 5 days apart", [th.every((x, i) => i === 0 || x.part !== th[i - 1].part), th.map((x, i) => x.part === "sequence" ? i : -1).filter(i => i >= 0).join()], [true, "1,6"]);
  const s = th[1].en.seq, d = s.slice(1).map((v, i) => v - s[i]), s2 = th[6].en.seq, d2 = s2.slice(1).map((v, i) => v - s2[i]);
  t("reserve Think Fast: each sequence has exactly one rule (gaps are consecutive odd numbers; gaps grow by 2) and its answer", [d.join() === "3,5,7,9" && s[s.length - 1] + 11 === Number(th[1].en.answers[0]), d2.join() === "4,6,8,10" && s2[s2.length - 1] + 12 === Number(th[6].en.answers[0]), s2.map((v, i) => (i + 1) * (i + 2)).join() === s2.join()], [true, true, true]);
  const gs = [th[2].en, th[4].en];
  t("reserve Think Fast: guesstimate answers sit inside the range and not on the start, in feet", gs.every(g => g.answer > g.min && g.answer < g.max && g.start === 0 && g.fullWithinPct === 5 && g.zeroAt === 60 && g.unit === "feet") && gs.map(g => g.answer).join() === "1454,630", true);
  t("reserve Think Fast: ES for every part 1", th.every(x => x.es.q && x.es.explain), true);
}
// Word Nerd
{
  const W = SRC.word, B = BANK.word;
  t("reserve Word: Unscramble 6 words with hints, EN + ES, none used", B.flip.en.length === 6 && B.flip.es.length === 6 && B.flip.en.every(w => /^[A-Z]{5,9}$/.test(w[0]) && ["definition", "synonym", "antonym", "riddle"].indexOf(w[1]) >= 0 && w[2]) && B.flip.es.every(w => w[0] && w[1] && w[2]) && FD.wordKeys("flip", B.flip.en).every(k => USED.words.indexOf(k) < 0), true);
  t("reserve Word: Unscramble hints do not contain their word", B.flip.en.every(w => w[2].toUpperCase().indexOf(w[0]) < 0), true);
  t("reserve Word: Word Bridge 6 triples, English only, none used", B.bridge.en.length === 6 && B.bridge.es === null && B.bridge.en.every(x => x.length === 3 && x.every(w => /^[A-Z]+$/.test(w))) && FD.wordKeys("bridge", B.bridge.en).every(k => USED.words.indexOf(k) < 0), true);
  // Clusters: exactly one full solution per language (brute force over every split of the 9 words into 3 triples, any assignment of the groups)
  const solve = fits => {
    const names = Object.keys(fits), words = [].concat(...Object.values(fits).map(a => a)).filter((w, i, a) => a.indexOf(w) === i);
    const all = []; (function pick(rest, cur) { if (!rest.length) return all.push(cur); const first = rest[0]; const others = rest.slice(1);
      for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) { const tri = [first, others[i], others[j]]; pick(others.filter((_, k) => k !== i && k !== j), cur.concat([tri])); } })(words, []);
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const sols = []; for (const sp of all) for (const p of perms) if (sp.every((tri, i) => tri.every(w => fits[names[p[i]]].indexOf(w) >= 0))) sols.push(sp.map(tr => tr.slice().sort().join("+")).sort().join(" | "));
    return { words: words.length, solutions: Array.from(new Set(sols)) };
  };
  for (const lang of ["en", "es"]) {
    const res = solve(W.conn.fits[lang]), groups = B.conn[lang].groups;
    t("reserve Clusters " + lang + ": 9 words, 3 groups of 3, 300/300/400, exactly one full solution", [res.words, groups.length, groups.map(g => g.pts).join(), res.solutions.length], [9, 3, "300,300,400", 1]);
    t("reserve Clusters " + lang + ": the one solution is the shipped grouping", res.solutions[0], groups.map(g => g.words.slice().sort().join("+")).sort().join(" | "));
    const fits = W.conn.fits[lang], names = Object.keys(fits), shipped = [].concat(...groups.map(g => g.words));
    t("reserve Clusters " + lang + ": has red herrings (a word that fits two groups)", shipped.filter(w => names.filter(n => fits[n].indexOf(w) >= 0).length > 1).length >= 2, true);
  }
  t("reserve Clusters: at most one blank-style group", B.conn.en.groups.filter(g => /___|\bFISH\b/.test(g.name)).length <= 1 && B.conn.es.groups.filter(g => /___/.test(g.name)).length === 0, true);
  t("reserve Clusters: group names and words are new", FD.wordKeys("conn", B.conn.en).every(k => USED.words.indexOf(k) < 0), true);
  t("reserve Imposter: 8 sets of 4, one odd each, ES 8 sets, none used", B.odd.en.length === 8 && B.odd.es.length === 8 && B.odd.en.every((s, i) => s.words.length === 4 && s.odd >= 0 && s.odd < 4 && s.why && B.odd.es[i].words.length === 4 && B.odd.es[i].odd === s.odd) && FD.wordKeys("odd", B.odd.en).every(k => USED.words.indexOf(k) < 0), true);
  const a = B.anag.en;
  t("reserve Anagram Rush: six letters, every valid word buildable, common is a subset with a 6-letter word", a.letters.length === 6 && a.valid.every(w => w.length >= 3 && w.length <= 6 && (() => { const c = {}; for (const ch of a.letters.toLowerCase()) c[ch] = (c[ch] || 0) + 1; for (const ch of w) { if (!c[ch]) return false; c[ch]--; } return true; })()) && a.common.every(w => a.valid.indexOf(w) >= 0) && a.common.length >= 24 && a.common.some(w => w.length === 6) && USED.words.indexOf("anag:" + a.letters.toLowerCase().split("").sort().join("")) < 0, true);
  const o2 = BANK.word2.odd, a2 = BANK.word2.anag.en, buildable = (letters, w) => { const c = {}; for (const ch of letters.toLowerCase()) c[ch] = (c[ch] || 0) + 1; for (const ch of w) { if (!c[ch]) return false; c[ch]--; } return true; };
  t("reserve second sets: Imposter 8 sets of 4 (EN + ES, one odd each, none used, a different odd position mix) and Anagram Rush six letters (every valid word buildable, 24+ common with a 6-letter word, none used)", [o2.en.length === 8 && o2.es.length === 8 && o2.en.every((x, i) => x.words.length === 4 && x.odd >= 0 && x.odd < 4 && x.why && o2.es[i].words.length === 4 && o2.es[i].odd === x.odd) && FD.wordKeys("odd", o2.en).every(k => USED.words.indexOf(k) < 0) && new Set(o2.en.map(x => x.odd)).size >= 3, a2.letters.length === 6 && a2.valid.every(w => w.length >= 3 && w.length <= 6 && buildable(a2.letters, w)) && a2.common.every(w => a2.valid.indexOf(w) >= 0) && a2.common.length >= 24 && a2.common.some(w => w.length === 6) && USED.words.indexOf("anag:" + a2.letters.toLowerCase().split("").sort().join("")) < 0, FD.wordKeys("odd", BANK.word.odd.en).every(k => FD.wordKeys("odd", o2.en).indexOf(k) < 0)], [true, true, true]);
}
// The original content checker: the reserve adds no problem it does not already report on main
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bc-validate-")); fs.mkdirSync(path.join(tmp, "tools"));
  for (const f of ["content.js", "anagrams.js", "demo-types.js"]) fs.copyFileSync(path.join(root, f), path.join(tmp, f));   // the reserve is appended to demo-types.js (loaded last) so CONTENT and ANAGRAM_SETS both exist
  fs.copyFileSync(path.join(root, "tools", "validate.js"), path.join(tmp, "tools", "validate.js"));
  const run = () => cp.spawnSync(process.execPath, [path.join(tmp, "tools", "validate.js")], { encoding: "utf8" }).stdout.split("\n").filter(l => /^ - /.test(l)).join("|");
  const base = run();
  const bankSrc = fs.readFileSync(path.join(root, "reserve.js"), "utf8");
  fs.appendFileSync(path.join(tmp, "demo-types.js"), "\n" + bankSrc + "\nwindow.RESERVE_BANK.worldRush.forEach(x => window.CONTENT.worldRush.push(x.en));\nwindow.RESERVE_BANK.history.forEach(x => window.CONTENT.history.push(x.en));\nwindow.RESERVE_BANK.sports.forEach(x => window.CONTENT.sports.push(x.en));\nwindow.RESERVE_BANK.word.flip.en && window.CONTENT.wordFlip.push(window.RESERVE_BANK.word.flip.en);\nwindow.CONTENT.wordBridge.push(window.RESERVE_BANK.word.bridge.en);\nwindow.CONTENT.connections.push(window.RESERVE_BANK.word.conn.en);\nwindow.CONTENT.oddOneOut.push(window.RESERVE_BANK.word.odd.en);\nwindow.ANAGRAM_SETS.push(window.RESERVE_BANK.word.anag.en);\nwindow.CONTENT.oddOneOut.push(window.RESERVE_BANK.word2.odd.en);\nwindow.ANAGRAM_SETS.push(window.RESERVE_BANK.word2.anag.en);\n");
  const withReserve = run();
  t("content checker (tools/validate.js): the reserve items add no new problem", withReserve, base);
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------- 2. every date from Dec 17, 2026 (Dec 16 is pinned) through Dec 31, 2027 ----------
const allowedIdx = k => { const s = new Set(); REUSE.days.forEach(d => { if (O[d] && Number.isInteger(O[d][k])) s.add(O[d][k]); }); return s; };
const okWR = allowedIdx("worldRush"), okH = allowedIdx("history"), okS = allowedIdx("sports");
const wordList = { flip: C.wordFlip, bridge: C.wordBridge, conn: C.connections, odd: C.oddOneOut, anag: EN.ANAGRAM_SETS };
const wordSlot = { flip: "wordFlip", bridge: "wordBridge", conn: "connections", odd: "oddOneOut", anag: "anagram" };
const idxIn = (list, it) => list.indexOf(it);
t("every date from " + FROM + " through " + LAST + " has no DAY_OVERRIDES entry (the fallback is what is tested)", dates.filter(d => O[d]).length, 0);
t("date range covers Jan 3, 2027 to Dec 31, 2027 (Dec 17 through Jan 2 are pinned or drafted)", dates.length, 363);
const POINTS = { memory: "memory", reaction: "reaction", dots: "eagle", path: "eagle" };
let prev = [{ part: null, game: "reaction" }, { part: null, game: "path" }, { part: null, game: "memory" }, { part: "rule", game: null }];   // Jan 2 (Reaction Tap alone), Jan 1 (Path Recall alone), Dec 31 (Memory Match alone), Dec 30 (Rule Breaker alone)
let lastSeq = -99, dayNo = 0, problems = 0, reserveDays = 0, reuseDays = 0, wordReserve = 0;
const seen = new Map();
const fails = {};
const bad = (what, d) => { fails[what] = (fails[what] || []).concat(d); problems++; };
for (const d of dates) {
  const set = EN.BCDaily.getDailySet(d), set2 = EN.BCDaily.getDailySet(d), setEs = ES.BCDaily.getDailySet(d);
  if (JSON.stringify(set) !== JSON.stringify(set2)) bad("EN day not deterministic", d);
  const wr = set.worldRush, hs = set.history, sp = set.sports, gid = set.wordGame.id;
  const fromReserve = !!(wr && wr.__rid);
  if (fromReserve) reserveDays++; else reuseDays++;
  // World Rush
  if (!(wr && wr.pins && wr.pins.length === 2 && Object.keys(wr).join() === "pins" && wr.pins.every(p => p.name && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180))) bad("World Rush is not 2 pins", d);
  if (!(wr.__rid || okWR.has(idxIn(C.worldRush, wr)))) bad("World Rush not reserve or current-format archived", d);
  if (idxIn(C.worldRush, wr) === 6) bad("World Rush backup entry [6]", d);
  // Time Warp
  if (!(hs.type === "timeline" && hs.events.length === 5 && hs.events.every((e, i, a) => i === 0 || e[2] - a[i - 1][2] >= 2))) bad("Time Warp is not one 5-event timeline", d);
  if (!(hs.__rid || okH.has(idxIn(C.history, hs)))) bad("Time Warp not reserve or current-format archived", d);
  if (idxIn(C.history, hs) === 6) bad("Time Warp backup entry [6]", d);
  // Spotlight
  if (!(Array.isArray(sp) && sp.length === 3 && new Set(sp.map(style)).size === 3)) bad("Spotlight is not 3 different styles", d);
  if (!(sp.__rid || okS.has(idxIn(C.sports, sp)))) bad("Spotlight not reserve or current-format archived", d);
  if (idxIn(C.sports, sp) === 6) bad("Spotlight backup entry [6]", d);
  // Word Nerd: all five slots are reserve or archived current-format sets, never an unscheduled pool entry
  for (const g of Object.keys(wordSlot)) {
    const it = set[wordSlot[g]], refs = (REUSE.word[g] || []);
    if (!(it && (it.__rid || refs.indexOf(idxIn(wordList[g], it)) >= 0))) bad("Word Nerd " + g + " not reserve or archived current-format set", d);
  }
  if (set.wordGame.id === "flip" && !(set.wordFlip.length === 6)) bad("Unscramble not 6 words", d);
  if (set.wordGame.id === "bridge" && !(set.wordBridge.length === 6 && set.wordBridge.every(x => x.length === 3))) bad("Word Bridge not 6 triples", d);
  if (set.wordGame.id === "conn" && !(set.connections.groups.length === 3 && set.connections.groups.every(g => g.words.length === 3))) bad("Clusters not 3 groups of 3", d);
  if (set.wordGame.id === "odd" && !(set.oddOneOut.length === 8)) bad("Imposter not 8 sets", d);
  if (set.wordGame.id === "anag" && !(set.anagram.letters && set.anagram.letters.length === 6 && set.anagram.valid.length > 10)) bad("Anagram Rush set malformed", d);
  if (set.wordFlip.__rid) wordReserve++;
  if (!(Array.isArray(set.thinkFast) && set.thinkFast.length === 0)) bad("old Brain Teaser list still attached", d);
  // Think Fast: 250 + 750, part 1 never repeats yesterday, sequences apart, part 2 not reused within 3 days
  const TR = EN.ThinkRiddle, plan = TR.plan(d, "en");
  const games = ["memory", "reaction", "eagle"].filter(g => (g === "memory" ? EN.MemoryMatch.on(d) : g === "reaction" ? EN.ReactionTap.on(d) : EN.EagleEye.on(d)));
  if (!(plan && plan.riddlePts === 250 && plan.gamePts === 750 && plan.cap === 1000 && games.length === 1)) bad("Think Fast is not part 1 250 + one part-2 game 750", d);
  const ee = EN.EagleEye.dayPlan(d), game = EN.MemoryMatch.on(d) ? "memory" : EN.ReactionTap.on(d) ? "reaction" : ee && ee.dotsOnly ? "dots" : "path";
  if (ee && (ee.first === "cups" || ee.cups)) bad("Cup Shuffle scheduled", d);
  if (ee && game === "dots" && !(ee.dotsOnly && ee.track[0] + ee.track[1] === 750 && ee.cap === 750)) bad("Track the Dot is not 375 + 375", d);
  if (ee && game === "path" && !(ee.first === "path" && ee.noTrack && ee.cap === 750 && ee.firstPts === 750)) bad("Path Recall is not 750", d);
  if (!["riddle", "sequence", "guesstimate"].includes(plan.part)) bad("Think Fast part 1 type", d);
  const play = game === "memory" ? EN.MemoryMatch.playFor(d) : game === "reaction" ? EN.ReactionTap.playFor(d) : EN.EagleEye.playFor(d);
  if (!play || !(game === "memory" ? play.cards && play.cards.length === 16 : game === "reaction" ? play.rounds && play.rounds.length === 3 : game === "dots" ? play.track && play.track.length === 2 : play.path)) bad("part-2 game cannot be dealt", d);
  const planEs = ES.ThinkRiddle.plan(d, "es");
  if (!planEs || !(planEs.riddle || planEs.guess || planEs.sequence)) bad("ES part 1 missing", d);
  if (plan.part === prev[0].part) bad("part 1 type repeats yesterday", d);
  if (plan.part === "sequence") { if (dayNo - lastSeq < 5) bad("number sequences too close", d); lastSeq = dayNo; }
  if (game === "dots") bad("Track the Dot scheduled after it was retired", d);
  if (prev.slice(0, 2).some(p => p.game === game)) bad("part-2 game reused within 2 days", d);
  prev.unshift({ part: plan.part, game }); prev.pop(); dayNo++;
  // Spanish: same days, deterministic, localized for reserve days
  if (JSON.stringify(setEs) !== JSON.stringify(ES.BCDaily.getDailySet(d))) bad("ES day not deterministic", d);
  if (!(setEs.worldRush.pins.length === 2 && setEs.history.events.length === 5 && setEs.sports.length === 3)) bad("ES day shape", d);
  const sig = EN.BCDaily && null;
}
t("every date: no World Rush / Time Warp / Spotlight / Word Nerd / Think Fast problem (" + problems + " total)", fails, {});
ok("reserve days are used first (Dec 16 to Dec 23 are pinned, and the 7 reserve days are already behind Dec 24) and later dates reuse archived current-format days", reserveDays === 0 && reuseDays === dates.length, reserveDays + "/" + reuseDays);
const playedRes = dates.map(d => { const s = EN.BCDaily.getDailySet(d); return !!s[wordSlot[s.wordGame.id]].__rid; });
t("Word Nerd: Dec 24 onward plays an archived set, not a reserve set", [playedRes[0], playedRes.some(x => x)], [false, false]);
t("Word Nerd: Dec 22 plays the locked BREATH Anagram Rush set and Dec 23 the locked Unscramble set", [EN.BCDaily.getDailySet("2026-12-22").anagram.letters, EN.DAY_OVERRIDES["2026-12-22"].anagram, EN.BCDaily.getDailySet("2026-12-23").wordFlip.map(w => w[0]).join(","), EN.DAY_OVERRIDES["2026-12-23"].wordFlip], ["BREATH", 18, "ANCHOR,VELVET,FALCON,MOSAIC,CITADEL,BLIZZARD", 16]);
t("pinned date Dec 24 is the locked Pisa set, Dec 25 is the locked Aberdeen set, Dec 26 is the locked Kilimanjaro set, Dec 27 is the locked Gateway Arch set, Dec 28 is the draft Graceland set, Dec 29 is the draft Liberty Bell set, Dec 30 is the draft Lake Como set, Dec 31 is the draft Napa Valley set, Jan 1 is the draft Walt Disney World set, Jan 2 is the draft San Diego Zoo set, and fallback date Jan 3 reuses an archived day", [EN.BCDaily.getDailySet("2026-12-24").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-25").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-26").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-27").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-27").worldRush.pins[1].name, EN.BCDaily.getDailySet("2026-12-28").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-29").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-30").worldRush.pins[0].name, EN.BCDaily.getDailySet("2026-12-31").worldRush.pins[0].name, EN.BCDaily.getDailySet("2027-01-01").worldRush.pins[0].name, EN.BCDaily.getDailySet("2027-01-02").worldRush.pins[0].name, !!EN.BCDaily.getDailySet("2026-12-31").worldRush.__rid, !!EN.BCDaily.getDailySet("2027-01-01").worldRush.__rid, !!EN.BCDaily.getDailySet("2027-01-02").worldRush.__rid, !!EN.BCDaily.getDailySet("2027-01-03").worldRush.__rid], ["Leaning Tower of Pisa, Pisa, Italy", "Aberdeen, Scotland", "Mount Kilimanjaro, Tanzania", "Gateway Arch, St. Louis, USA", "Blue Lagoon, Grindavik, Iceland", "Graceland, Memphis, Tennessee, USA", "the Liberty Bell, Philadelphia, Pennsylvania, USA", "Lake Como, Lombardy, Italy", "Napa Valley, California, USA", "Walt Disney World, Florida, USA", "San Diego Zoo, San Diego, USA", false, false, false, false]);
t("Jan 3 to Jan 7 Think Fast part 1 never repeats yesterday", (() => { const parts = dates.slice(0, 5).map(d => EN.ThinkRiddle.plan(d, "en").part); return parts.every((p, i) => i === 0 || p !== parts[i - 1]); })(), true);
// Spanish for the first fallback day
{
  const s0 = ES.BCDaily.getDailySet("2027-01-03"), s1 = ES.BCDaily.getDailySet("2027-01-03");
  t("ES Jan 3: World Rush name, theme and part 1 are Spanish", [s0.worldRush.pins.length === 2 && s0.worldRush.pins.every(p => p.name), /[áéíóúñ¿]/i.test(s0.history.theme) || s0.history.theme !== EN.BCDaily.getDailySet("2027-01-03").history.theme, /[áéíóúñ¿]/i.test(JSON.stringify(ES.ThinkRiddle.plan("2027-01-03", "es")))], [true, true, true]);
  t("ES Jan 3: pins keep the English coordinates and the timeline keeps years and emoji", [s0.worldRush.pins[0].lat, s0.history.events.map(e => e[2]).join(), s0.history.events[0][0]], [EN.BCDaily.getDailySet("2027-01-03").worldRush.pins[0].lat, EN.BCDaily.getDailySet("2027-01-03").history.events.map(e => e[2]).join(), EN.BCDaily.getDailySet("2027-01-03").history.events[0][0]]);
  t("ES Jan 3: part 1 and Spotlight are Spanish", [/Estimación:|¿|secuencia|Secuencia/i.test(JSON.stringify(ES.ThinkRiddle.plan("2027-01-03", "es"))), /[áéíóúñ¿]/i.test(s1.sports[0].q || s1.sports[0].prompt || "")], [true, true]);
  const e2 = ES.BCDaily.getDailySet("2027-01-03");
  t("ES: a reused archived day is the same Spanish day as its source", e2.history.theme === ES.BCDaily.getDailySet("2026-12-10").history.theme || e2.history.theme !== EN.BCDaily.getDailySet("2027-01-03").history.theme, true);
}
// A pin never shifts another date: pin Dec 20, Dec 19, 21 and 22 do not change, Dec 20 takes the pinned content
{
  const sb = load(root, {}); const O2 = sb.DAY_OVERRIDES;
  const before = ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2027-02-01"].map(d => JSON.stringify(dump(sb, d)));
  const e = sb.FallbackDay; e._reset();
  O2["2027-01-03"] = { worldRush: 80, history: 81 };    // sports not pinned: the fallback still fills it
  const after = ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2027-02-01"].map(d => JSON.stringify(dump(sb, d)));
  const d17 = sb.BCDaily.getDailySet("2027-01-03");
  t("pinning Jan 3 leaves Dec 20, 21, 22, 23, 24, 25, 26, 27, 28, 29 and a later date unchanged", after.map((x, i) => x === before[i]).join(), "true,true,true,true,true,true,true,true,true,true,true");
  t("a pinned category wins; an unpinned one on the same date still gets a current-format fallback", [d17.worldRush === sb.CONTENT.worldRush[80], d17.history === sb.CONTENT.history[81], sb.CONTENT.sports.indexOf(d17.sports) >= 0 && sb.CONTENT.sports.indexOf(d17.sports) !== 6, !!d17.set === false], [true, true, true, true]);
}
// A day another module owns (Rule Breaker, PR #225) keeps its own slot 5: the fallback stays out of it and the chain still holds
{
  const sb = load(root, {}); sb.RuleBreaker = { on: k => k === "2026-12-30" }; sb.FallbackDay._reset();
  t("a Rule Breaker day is native: no fallback Think Fast, no hidden part-2 game, thinkFast list untouched", [sb.FallbackDay.think("2026-12-30"), sb.FallbackDay.game("2026-12-30"), sb.BCDaily.getDailySet("2026-12-30").thinkFast.length > 0], [null, null, true]);
  const nxt = sb.ThinkRiddle.plan("2027-01-03", "en"), prv = sb.ThinkRiddle.plan("2026-12-16", "en");
  t("days either side of a Rule Breaker day still get a 250 + 750 fallback day", [prv.riddlePts, prv.gamePts, nxt && nxt.riddlePts, nxt && nxt.gamePts], [250, 750, 250, 750]);
  t("Dec 30 Time Warp is the pinned Famous books set, and Dec 29 stays the draft Liberty Bell set", [sb.BCDaily.getDailySet("2026-12-30").history.theme, sb.BCDaily.getDailySet("2026-12-29").worldRush.pins[0].name], ["Famous books", "the Liberty Bell, Philadelphia, Pennsylvania, USA"]);
}
// Reserve out: the fallback still never uses old-pool content
{
  const sb = load(root, {});
  sb.RESERVE_BANK.worldRush = []; sb.RESERVE_BANK.history = []; sb.RESERVE_BANK.sports = []; sb.RESERVE_BANK.think = []; sb.RESERVE_BANK.word = {}; sb.RESERVE_BANK.word2 = {};
  sb.FallbackDay._reset();
  const Cs = sb.CONTENT, Os = sb.DAY_OVERRIDES, R = sb.RESERVE_REUSE;
  const a = d => new Set(R.days.map(x => Os[x][d]).filter(Number.isInteger));
  const aw = a("worldRush"), ah = a("history"), as = a("sports");
  let badDays = [], prevPart = null, types = [];   // Dec 17 (pinned draft) is Memory Match alone with no part 1 (Luke, Dec 16 9:44 PM); Dec 16 (pinned) was a riddle
  for (const d of dates) {
    const s = sb.BCDaily.getDailySet(d), p = sb.ThinkRiddle.plan(d, "en");
    const good = aw.has(Cs.worldRush.indexOf(s.worldRush)) && ah.has(Cs.history.indexOf(s.history)) && as.has(Cs.sports.indexOf(s.sports)) && s.thinkFast.length === 0
      && Object.keys(wordSlot).every(g => { const it = s[wordSlot[g]]; return R.word[g].indexOf((g === "anag" ? sb.ANAGRAM_SETS : Cs[wordSlot[g]]).indexOf(it)) >= 0; })
      && p && p.riddlePts === 250 && p.gamePts === 750 && p.part !== prevPart;
    prevPart = p && p.part; if (!good) badDays.push(d);
  }
  t("reserve empty: every date still resolves to an archived current-format day (never the old pool), 250 + 750, part 1 never repeats", badDays, []);
  t("reserve empty: Jan 3 is an archived current-format day (Dec 16 to Jan 2 are pinned or drafted)", [!!sb.BCDaily.getDailySet(FROM).worldRush.__rid, sb.CONTENT.worldRush.indexOf(sb.BCDaily.getDailySet(FROM).worldRush) >= 0, sb.CONTENT.history.indexOf(sb.BCDaily.getDailySet(FROM).history) >= 0], [false, true, true]);
  t("reserve empty: Dec 24 stays the locked Pisa set, Dec 25 stays the locked Aberdeen set, Dec 26 stays the locked Kilimanjaro set, Dec 27 stays the locked Gateway Arch set, Dec 28 stays the draft Graceland set, Dec 29 stays the draft Liberty Bell set", [sb.BCDaily.getDailySet("2026-12-24").worldRush.pins[0].name, sb.BCDaily.getDailySet("2026-12-25").worldRush.pins[0].name, sb.BCDaily.getDailySet("2026-12-26").worldRush.pins[0].name, sb.BCDaily.getDailySet("2026-12-27").worldRush.pins[0].name, sb.BCDaily.getDailySet("2026-12-27").worldRush.pins[1].name, sb.BCDaily.getDailySet("2026-12-28").worldRush.pins[0].name, sb.BCDaily.getDailySet("2026-12-29").worldRush.pins[0].name], ["Leaning Tower of Pisa, Pisa, Italy", "Aberdeen, Scotland", "Mount Kilimanjaro, Tanzania", "Gateway Arch, St. Louis, USA", "Blue Lagoon, Grindavik, Iceland", "Graceland, Memphis, Tennessee, USA", "the Liberty Bell, Philadelphia, Pennsylvania, USA"]);
}
// Items the archive says were used are skipped
{
  const sb = load(root, {}); sb.RESERVE_USED.events.push(norm("A pilot lands a jet safely on the Hudson River after birds knock out its engines")); sb.FallbackDay._reset();
  const s = sb.BCDaily.getDailySet(FROM);
  t("a reserve Time Warp whose event was used is skipped (the next unused items are dealt)", [s.history.__rid !== "rsv-tw-1", !/Hudson River/i.test(JSON.stringify(s.history))], [true, true]);
  const sb2 = load(root, {}); const skipPin = sb2.RESERVE_BANK.worldRush[5].en.pins[0]; sb2.RESERVE_USED.pins.push([skipPin.lat + 0.05, skipPin.lon]); sb2.FallbackDay._reset();
  t("a reserve pin within 25 km of a used pin (the same site) is skipped", sb2.BCDaily.getDailySet(FROM).worldRush.__rid !== "rsv-wr-6", true);
}

// ---------- 2b. used, rejected, never and Dec 16 draft topics can never be picked (Luke, Dec 14) ----------
{
  const BL = require("./reserve-blocklist.js");
  const hit = p => FD.blockedBy({ en: p });
  const must = [
    // already used
    "Princess Diana dies in a car crash in Paris", "Facebook launches from a Harvard dorm room", "The first iPhone goes on sale", "Apple releases the first iPod",
    "The United Kingdom votes to leave the European Union (Brexit)", "COVID-19 becomes a pandemic", "Hurricane Katrina hits the Gulf Coast", "Osama bin Laden is killed",
    "ChatGPT launches", "The Chicago Cubs win the World Series", "Pokémon GO is released", "IBM's Deep Blue beats Garry Kasparov", "Pope Francis is elected",
    "Prince William marries Kate Middleton in a royal wedding", "Barack Obama's inauguration", "The world celebrates Y2K and the new millennium", "The Florida recount decides the 2000 election",
    "The Beijing Summer Olympics open", "All 33 Chilean miners are rescued", "A total solar eclipse crosses the US", "Tom Brady wins a record seventh Super Bowl", "The Thai cave rescue of a boys' soccer team",
    // rejected by Luke
    "A fire destroys the spire of Notre-Dame", "Queen Elizabeth II dies", "A viral meme takes over the internet", "The Ever Given blocks the Suez Canal", "The Titan submersible implodes", "Concorde makes its last flight",
    "Prince Harry and Meghan Markle step back from royal duties", "Sabrina Carpenter", "Victoria Falls, Zambia", "Teotihuacan, Mexico",
    // never
    "The Berlin Wall falls", "Lehman Brothers collapses", "Nelson Mandela is freed",
    // already in the Dec 16 draft (PR #227)
    "Yellowstone National Park", "Uluru (Ayers Rock)", "Euro banknotes and coins enter circulation", "The Deepwater Horizon BP oil spill", "Hurricane Sandy", "The Ice Bucket Challenge", "Joe Biden is elected president",
    "Kendrick Lamar", "Saquon Barkley", "Daniel Radcliffe", "Millie Bobby Brown", "Hugh Jackman", "Jason Momoa", "I speak without a mouth and hear without ears. What am I?",
    // Spanish wording
    "La princesa Diana muere", "Muere la reina Isabel II", "Cae el Muro de Berlín", "Un incendio destruye Notre-Dame", "Cataratas Victoria"
  ];
  t("block list: every used / rejected / never / Dec 16 draft topic Luke named is blocked", must.filter(p => !hit(p)), []);
  t("block list: ordinary wording and a word that merely contains a term are not blocked", ["Rosa and Margarita are flowers", "A hummus recipe", "The Hudson River", "Wikipedia launches", "A pilot lands a jet", "Indiana", "Memento", "A technique for baking", "Attention please", "Tesla Roadster launches on Falcon Heavy", "Hamilton opens on Broadway"].filter(p => hit(p)), []);
  t("block list: YouTube and the gadgets / tech theme are blocked (EN and ES), Luke Dec 14 night", ["The first video is uploaded to YouTube", "Se sube el primer video a You Tube", "Websites and gadgets we use every day", "Amazon introduces the Echo smart speaker, a new gadget", "Sitios web y tecnología que usamos a diario", "Tech launches of the 2000s", "Kindle and other gadgets"].filter(p => !hit(p)), []);
  t("RESERVE_USED.block carries every group in tools/reserve-blocklist.js, each with terms", [USED.block.length, USED.block.every(g => g.terms.length > 0 && g.label && g.why), USED.block.map(g => g.label).join("|") === BL.groups.map(g => g.label).join("|")], [BL.groups.length, true, true]);
  t("RESERVE_USED.block covers all four reasons", Array.from(new Set(USED.block.map(g => g.why))).sort(), ["dec16-draft", "never", "rejected", "used"]);
  t("RESERVE_USED.pins and pinNames include Yellowstone, Uluru and Victoria Falls", [BL.pins.every(p => USED.pins.some(q => q[0] === p[0] && q[1] === p[1])), BL.pins.every(p => USED.pinNames.indexOf(norm(p[2])) >= 0)], [true, true]);
  t("RESERVE_USED.think includes the Dec 16 echo riddle", USED.think.indexOf(norm("I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?")) >= 0, true);
  const items = [].concat(BANK.worldRush, BANK.history, BANK.sports, BANK.think, Object.values(BANK.word));
  t("no reserve item (EN, ES, subjects) touches a blocked topic", items.map(it => [it.id, FD.blockedBy(it)]).filter(x => x[1]), []);
  t("reserve World Rush pins are not Yellowstone, Uluru, Victoria Falls, Louisville or Dubrovnik (not within 25 km)", BANK.worldRush.flatMap(x => x.en.pins).filter(p => BL.pins.some(q => FD.hav(p.lat, p.lon, q[0], q[1]) < 25)).map(p => p.name), []);
  // ---- no reserve or fallback World Rush pin repeats ANY used pin (Luke, Dec 15): by name and within 25 km (the same site). The 300 km rule is back-to-back days only, tested below ----
  {
    const usedP = [];
    Object.keys(O).filter(k => k >= "2026-10-23").forEach(k => { const i = O[k].worldRush; if (Number.isInteger(i) && C.worldRush[i]) C.worldRush[i].pins.forEach(p => usedP.push(p)); });   // every pinned override from Oct 23
    C.worldRush.forEach(w => (w.pins || []).forEach(p => usedP.push(p)));                                                                                                  // every pool pin (live days are all in the pool)
    USED.pins.forEach(q => usedP.push({ name: "", lat: q[0], lon: q[1] }));  USED.pinNames.forEach(n => usedP.push({ name: n }));                                                                      // archive + blocklist pins
    BL.pins.forEach(q => usedP.push({ name: q[2], lat: q[0], lon: q[1] }));                                                                                                  // Dec 16 draft: Yellowstone, Uluru, Louisville KY, Dubrovnik; rejected Victoria Falls
    const GEN = new Set(["national", "park", "islands", "island", "falls", "canal", "palace", "army", "locks", "grand", "lagoon", "mountains", "great", "rock", "hewn", "churches", "rockhewn", "wall", "reef", "wat", "city", "bay", "lake", "river", "mount", "fjord", "temple", "castle", "bridge", "tower", "desert", "valley", "forest", "beach", "coast", "square"]);
    const key = n => FD.bnorm(String(n).split(",")[0].replace(/\(.*?\)/g, " ")).split(" ").filter(w => w.length > 3 && !GEN.has(w));
    const problems = p => { const out = []; const mine = key(p.name); for (const u of usedP) { if (typeof u.lat === "number" && FD.hav(p.lat, p.lon, u.lat, u.lon) < 25) out.push("same site as " + u.name); if (u.name && mine.some(w => key(u.name).indexOf(w) >= 0)) out.push("same place as " + u.name); } return Array.from(new Set(out)); };
    const rpins = BANK.worldRush.flatMap(x => x.en.pins);
    const pinnedCopy = p => Object.keys(O).some(k => { const i = O[k] && O[k].worldRush, w = Number.isInteger(i) && C.worldRush[i]; return w && w.pins && w.pins.some(q => q.name === p.name || FD.hav(p.lat, p.lon, q.lat, q.lon) < 25); });
    t("reserve World Rush: no pin repeats ANY used pin (every override from Oct 23, every pool pin, the archive and the Dec 16 draft incl. Yellowstone, Uluru, Louisville and Dubrovnik), by name or within 25 km, except a reserve pin that is itself the pinned copy for that draft day", rpins.filter(p => !pinnedCopy(p)).map(p => [p.name, problems(p)]).filter(x => x[1].length), []);
    t("the pin check itself catches a repeat by name, a pin within 25 km of a used pin, and the Dec 16 places (and lets a pin 100+ km from every used pin through)", [problems({ name: "Yellowstone National Park, Wyoming, USA", lat: 44.4, lon: -110.7 }).length > 0, problems({ name: "Somewhere new", lat: 38.25, lon: -85.7 }).length > 0, problems({ name: "Old Town, Dubrovnik", lat: 42.64, lon: 18.11 }).length > 0, problems({ name: "Uluru, Australia", lat: -25.3, lon: 131 }).length > 0, problems({ name: "Easter Island (Rapa Nui), Chile", lat: -27.12, lon: -109.35 }).length === 0], [true, true, true, true, true]);
    t("Dec 22 locked pins stay more than 300 km from Monday and from Wednesday", (() => {
      const pinsOf = k => EN.BCDaily.getDailySet(k).worldRush.pins;
      const bad = [];
      for (const pair of [["2026-12-21", "2026-12-22"], ["2026-12-22", "2026-12-23"]]) {
        for (const p of pinsOf(pair[0])) for (const q of pinsOf(pair[1])) if (FD.hav(p.lat, p.lon, q.lat, q.lon) < 300) bad.push(pair.join(" ") + " " + p.name + " / " + q.name);
      }
      return bad;
    })(), []);
    // Luke, Dec 15: the 300 km spacing is for BACK-TO-BACK days only (the day before and the day after), never against older pins.
    const pinsOf = k => EN.BCDaily.getDailySet(k).worldRush.pins;
    const adj = []; for (let k = "2026-12-15"; k < "2027-02-15"; k = addDays(k, 1)) { const n = addDays(k, 1); for (const p of pinsOf(k)) for (const q of pinsOf(n)) if (FD.hav(p.lat, p.lon, q.lat, q.lon) < 300) adj.push(k + " " + p.name + " / " + n + " " + q.name); }
    t("World Rush pins are 300+ km from the pins of the day before and the day after, Dec 15 to Feb 14 (Dec 16 is pinned: Louisville and Plitvice)", adj, []);
    t("no reserve text names Louisville, Dubrovnik or Croatia (Dec 16 places)", BANK.worldRush.concat(BANK.history, BANK.sports, BANK.think).filter(it => /louisville|dubrovnik|croatia|croacia/i.test(JSON.stringify(it))).map(it => it.id), []);
  }
  t("Jan 3 part 1 is not the echo riddle", /mouth/i.test(JSON.stringify(FD.think(FROM))), false);
  t("Dec 16 is pinned (riddle + Rule Breaker); Dec 17 through Jan 2 are pinned or drafted, so the fallback starts on Jan 3", ["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"].map(d => FD.game(d)), [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, FD.game("2027-01-03")]);
  t("every reserve Time Warp event is 1996 or later, upbeat enough (no deaths, attacks, wars or disasters in the wording)", BANK.history.flatMap(h => h.en.events).filter(e => /\b(dies|death|killed|attack|bomb|war|crash|collapse|disaster|shooting|riot)\b/i.test(e[1])).map(e => e[1]), []);
  const sp = BANK.sports;
  t("Spotlight subjects are named in full: every reveal answer, match star and subject is at least two words", [sp.flatMap(d => d.en.filter(q => q.type === "reveal").map(q => q.answer)).filter(a => a.trim().split(/\s+/).length < 2), sp.flatMap(d => d.en.filter(q => q.type === "match").flatMap(q => q.left)).filter(a => a.trim().split(/\s+/).length < 2), sp.flatMap(d => d.subjects).flatMap(x => x.split(/,| as /)).map(x => x.trim()).filter(x => x.split(/\s+/).length < 2)], [[], [], []]);
  t("every reserve day has 3 DIFFERENT Spotlight styles", sp.map(d => new Set(d.en.map(style)).size), [3, 3, 3, 3, 3, 3, 3]);
  // a blocked reserve item is skipped, like a used one
  const sb = load(root, {}); sb.RESERVE_USED.block.push({ label: "test", why: "used", terms: [FD.bnorm("Hudson River")] }); sb.FallbackDay._reset();
  t("a reserve item that hits a blocked topic is skipped (the next Time Warp is dealt)", [sb.BCDaily.getDailySet(FROM).history.__rid !== "rsv-tw-1", !/Hudson River/i.test(JSON.stringify(sb.BCDaily.getDailySet(FROM).history))], [true, true]);
}

// ---------- 3. nothing before Dec 16 and no pinned day changes ----------
{
  const golden = JSON.parse(fs.readFileSync(path.join(__dirname, "fallback-golden.json"), "utf8"));
  for (const lang of ["en", "es"]) {
    const sb = lang === "en" ? EN : ES, g = golden[lang], bad2 = [];
    for (let k = golden.from; k <= golden.to; k = addDays(k, 1)) { const h = crypto.createHash("sha1").update(JSON.stringify(dump(sb, k, lang))).digest("hex"); if (g[k] !== h) bad2.push(k); }
    t("schedule dump " + lang + ": Oct 23 to Dec 15 (every pinned and played day) is byte-identical to main (" + Object.keys(g).length + " days)", bad2, []);
  }
  const noFb = load(root, { fallback: false });
  let diff = 0; for (let k = "2026-10-23"; k <= "2026-12-15"; k = addDays(k, 1)) if (JSON.stringify(dump(noFb, k)) !== JSON.stringify(dump(EN, k))) diff++;
  t("with and without the fallback files: Oct 23 to Dec 15 identical", diff, 0);
  t("FallbackDay is inactive before Dec 16", [FD.active("2026-12-15"), FD.active("2026-12-16"), FD.think("2026-12-15"), FD.game("2026-12-14")], [false, true, null, null]);
}

// ---------- 4. wiring and source checks ----------
{
  const fdSrc = fs.readFileSync(path.join(root, "fallback-day.js"), "utf8"), app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8"), admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
  t("fallback-day.js never touches the rotation or the old pool", /FROZEN|schedIdx|sched\(|pinnedIdx|PAST_PIN|backup/i.test(fdSrc.replace(/\/\*[\s\S]*?\*\//, "").replace(/\/\/.*$/gm, "")), false);
  t("baseDailySet hands every unpinned category to FallbackDay.apply", /FallbackDay\.apply\(dayKey, set,/.test(app), true);
  t("index and admin load reserve-used.js, reserve.js and fallback-day.js before think-riddle.js", [index, admin].every(h => { const i = h.indexOf("reserve-used.js"), j = h.indexOf("reserve.js"), k = h.indexOf("fallback-day.js"), m = h.indexOf("think-riddle.js"); return i > 0 && j > i && k > j && k < m; }), true);
  t("Cup Shuffle stays retired (code check)", /PATH_FROM = "2026-12-06"/.test(fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8")), true);
  t("Track the Dot stays retired from fallback GAME_ORDER", /const GAME_ORDER = \["memory", "reaction", "path"\]/.test(fdSrc), true);
}
console.log(fail ? "fallback-day.test.js: " + fail + " failed, " + pass + " passed" : "fallback-day.test.js: all pass (" + pass + ")");
if (fail) process.exitCode = 1;
