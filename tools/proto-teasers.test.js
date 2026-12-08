/* Brain Teaser prototypes: Count Flash, Color Clash, Slide Path (?proto=… only, never scheduled).
   Checks scoring and the 1,000 cap, dot layouts, the Stroop sequence, the Slide Path boards with a
   breadth-first solver (solvable, par = optimal move count), Spanish strings, and that live days
   never load or run them. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const CF = require("../count-flash.js");
const CC = require("../color-clash.js");
const SP = require("../slide-path.js");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

// ---- Count Flash ----
t(CF.ROUNDS.length === 5 && CF.PTS * CF.ROUNDS.length === 1000 && CF.CAP === 1000, "Count Flash is 5 × 200 = 1,000");
t(CF.FLASH_MS === 1000, "dots flash for 1 second");
t(CF.scoreGuess(30, 30) === 200, "exact is full points");
t(CF.scoreGuess(50, 51) === 148 && CF.scoreGuess(50, 55) === 100 && CF.scoreGuess(50, 45) === 100, "within 10% is partial (160 → 100)");
t(CF.scoreGuess(50, 60) === 0 && CF.scoreGuess(50, 58) === 40 && CF.scoreGuess(50, 70) === 0, "10–20% falls to 0; beyond 20% is 0");
t(CF.scoreGuess(20, null) === 0 && CF.scoreGuess(20, "") === 0, "no answer is 0");
for (let n = 5; n <= 60; n++) for (let g = 0; g <= 120; g++) { const s = CF.scoreGuess(n, g); if (!(s >= 0 && s <= 200)) { t(false, "score in range " + n + "/" + g); break; } }
t(CF.scoreTotal([200, 200, 200, 200, 200]) === 1000 && CF.scoreTotal([200, 200, 200, 200, 200, 200]) === 1000, "total caps at 1,000");
let layoutsOk = true, growOk = true, inkMin = 1, inkMax = 0;
const inkByRound = [[], [], [], [], []];
for (let s = 0; s < 40; s++) {
  let prev = 0;
  for (let i = 0; i < 5; i++) {
    const p = CF.planDots("seed" + s, i);
    if (p.dots.length !== p.n || p.n < CF.ROUNDS[i].min || p.n > CF.ROUNDS[i].max) layoutsOk = false;
    p.dots.forEach((d, a) => {
      if (d.x - d.r < 0 || d.y - d.r < 0 || d.x + d.r > CF.VB || d.y + d.r > CF.VB) layoutsOk = false;
      for (let b = a + 1; b < p.dots.length; b++) { const e = p.dots[b]; if (Math.hypot(d.x - e.x, d.y - e.y) < d.r + e.r) layoutsOk = false; }
    });
    const radii = p.dots.map(d => d.r);
    if (Math.max(...radii) / Math.min(...radii) < 1.4) layoutsOk = false; // sizes vary
    if (p.n <= prev) growOk = false;
    prev = p.n;
    inkMin = Math.min(inkMin, p.ink); inkMax = Math.max(inkMax, p.ink);
    inkByRound[i].push(p.ink);
  }
}
t(layoutsOk, "every round places all its dots, inside the board, without overlap, in mixed sizes");
t(growOk, "counts grow every round");
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
t(Math.abs(avg(inkByRound[4]) - avg(inkByRound[1])) < 0.05 && inkMax < 0.3, "ink area does not track the count (round 2 vs round 5 mean ink within 5 points)");
t(JSON.stringify(CF.planDots("same", 2)) === JSON.stringify(CF.planDots("same", 2)), "layouts are seeded");

// ---- Color Clash ----
t(CC.DURATION_MS === 30000 && CC.COLORS.length === 4, "Color Clash is 30 seconds with 4 colors");
t(CC.COLORS.map(c => c.es).join(",") === "ROJO,AZUL,VERDE,AMARILLO" && CC.COLORS.map(c => c.en).join(",") === "RED,BLUE,GREEN,YELLOW", "EN and ES color words");
const seq = CC.sequence("x", 500);
t(seq.every(q => q.word !== q.ink), "the ink never matches the word");
t(seq.every((q, i) => i === 0 || (q.word !== seq[i - 1].word && q.ink !== seq[i - 1].ink)), "no word or ink repeats back to back");
const inkCounts = [0, 0, 0, 0]; seq.forEach(q => inkCounts[q.ink]++);
t(inkCounts.every(n => n > 80), "all four inks show up evenly");
t(CC.limitFor(0) === 2400 && CC.limitFor(10) === 1800 && CC.limitFor(100) === 900 && CC.limitFor(20) < CC.limitFor(19), "it speeds up: 2.4 s down to 0.9 s per word");
t(CC.scoreRun(10, 0) === 200 && CC.scoreRun(10, 2) === 170, "+20 right, −15 wrong");
t(CC.scoreRun(1, 5) === 0 && CC.scoreRun(70, 0) === 1000 && CC.scoreRun(50, 0) === 1000 && CC.scoreRun(49, 0) === 980, "floored at 0 and capped at 1,000 (50 net right)");
const ccSrc = fs.readFileSync(path.join(root, "color-clash.js"), "utf8");
t(/cc-sw/.test(ccSrc) && /cc-lab/.test(ccSrc), "buttons show a color swatch and a label");

// ---- Slide Path ----
t(SP.PUZZLES.length === 2 && SP.PUZZLES[0].pts + SP.PUZZLES[1].pts === 1000, "Slide Path is 400 + 600");
SP.PUZZLES.forEach((pz, i) => {
  t(SP.validBoard(pz.pieces), pz.id + " board is valid (in bounds, no overlap, gold on the exit row)");
  t(!SP.solved(pz.pieces), pz.id + " is not already solved");
  const res = SP.solve(pz.pieces);
  t(res && res.par === pz.par, pz.id + " is solvable and BFS par is " + pz.par + " (got " + (res && res.par) + ")");
  // Replay the BFS solution through range() to check the move rules match the UI.
  const b = SP.clonePieces(pz.pieces);
  let legal = true;
  (res ? res.path : []).forEach(([k, d]) => { const [lo, hi] = SP.range(b, k); if (d < lo || d > hi || d === 0) legal = false; if (b[k].h) b[k].c += d; else b[k].r += d; });
  t(legal && SP.solved(b), pz.id + " solution replays with legal slides");
  t(pz.limit > pz.fast && pz.fast > 0, pz.id + " has a fast mark and a time limit");
});
t(SP.PUZZLES[0].par < SP.PUZZLES[1].par, "easy has a lower par than medium");
const [e, m] = SP.PUZZLES;
t(SP.scorePuzzle(e, true, e.par, 5000) === 400 && SP.scorePuzzle(m, true, m.par, 10000) === 600, "par in the fast window is full points");
t(SP.scorePuzzle(e, true, e.par * 2, 5000) === 400 * (0.75 * 0.5 + 0.25), "double par halves move credit");
t(SP.scorePuzzle(e, true, e.par, e.limit) === 300 && SP.scorePuzzle(e, false, 3, 1000) === 0, "time credit runs out at the limit; unsolved is 0");
t(SP.scorePuzzle(e, true, 1, 0) === 400, "fewer moves than par cannot beat the cap");
t(SP.scoreTotal([400, 600]) === 1000 && SP.scoreTotal([400, 700]) === 1000, "total caps at 1,000");
// A board with no path out is reported as unsolvable.
t(SP.solve([{ r: 2, c: 0, len: 2, h: true }, { r: 0, c: 3, len: 3, h: false }, { r: 3, c: 3, len: 3, h: false }]) === null, "solver reports a blocked board");

// ---- Spanish strings: every env.tr("…") literal in the modules has a Spanish entry ----
const I18N = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
[["count-flash.js", CF], ["color-clash.js", CC], ["slide-path.js", SP]].forEach(([file, mod]) => {
  const src = fs.readFileSync(path.join(root, file), "utf8");
  const keys = new Set();
  const re = /env\.tr\("((?:[^"\\]|\\.)*)"/g; let mm;
  while ((mm = re.exec(src))) keys.add(JSON.parse('"' + mm[1] + '"'));
  [mod.NAME, mod.INTRO, mod.DESC, mod.CARD.tag, mod.CARD.rule].concat(mod.CARD.chips, mod.HOW).forEach(k => keys.add(k));
  const missing = [...keys].filter(k => !Object.prototype.hasOwnProperty.call(mod.ES, k) && I18N.indexOf(JSON.stringify(k) + ":") < 0);
  t(missing.length === 0, file + " has Spanish for every string" + (missing.length ? ": " + missing.join(" | ") : ""));
  t(!/["']Skip["']|"Saltar"/.test(src), file + " has no Skip button");
});

// ---- Live days never touch them ----
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
t(!/count-flash|color-clash|slide-path|teaser-kit|proto-teasers/.test(index), "index.html does not load the prototypes");
t(/const PROTO_ID = [^\n]*proto=\(\[a-z\]\+\)/.test(app) && /function protoGame\(\) \{ return PROTO_ID && /.test(app), "app.js only runs a prototype with ?proto=");
t(/else if \(PROTO_ID\) \{\n  \/\/[^\n]*\n  session = newSession\(true\);/.test(app), "?proto= is a practice session (save() and the board skip practice)");
const content = fs.readFileSync(path.join(root, "content.js"), "utf8") + fs.readFileSync(path.join(root, "drafts.js"), "utf8");
t(!/CountFlash|ColorClash|SlidePath|countflash|colorclash|slidepath/.test(content), "no day schedules a prototype");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
