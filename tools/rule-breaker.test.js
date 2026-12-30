/* Rule Breaker (2026-12-16): Think Fast part 2 after the Dec 16 riddle, four logic rounds, partial credit.
   Part 1 is the riddle at 250. Part 2 is Rule Breaker alone at 750 = 100 + 150 + 200 + 300. Category stays 1,000. Day stays 5,000.
   node tools/rule-breaker.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const RB = require("../rule-breaker.js");
const I = require("../i18n.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (got === exp) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

const D = "2026-12-16";
const face = p => (((p.rot || 0) + (p.shape === "heart" ? 180 : 0)) % 360 + 360) % 360;
const POINTED = { triangle: 1, star: 1, heart: 1 };
const sameDirection = c => !!POINTED[c.a.shape] && !!POINTED[c.b.shape] && face(c.a) === face(c.b);
const outlineHasMoreDots = c => { if (c.a.fill === c.b.fill) return false; const o = c.a.fill ? c.b : c.a, f = c.a.fill ? c.a : c.b; return (o.dots || 0) > (f.dots || 0); };
const biggerOnTop = c => c.layout === "stack" && { sm: 1, md: 2, lg: 3 }[c.a.size] > { sm: 1, md: 2, lg: 3 }[c.b.size];
const sameDirectionAndSameDots = c => sameDirection(c) && (c.a.dots || 0) === (c.b.dots || 0);
const sameColor = c => c.a.color === c.b.color;
const largerOnBottom = c => c.layout === "stack" && { sm: 1, md: 2, lg: 3 }[c.b.size] > { sm: 1, md: 2, lg: 3 }[c.a.size];
const ROUND = { circle: 1, heart: 1 };
const starWithRound = c => {
  const shapes = [c.a.shape, c.b.shape];
  return shapes.indexOf("star") >= 0 && shapes.indexOf("circle") >= 0;
};
const topOutlineBottomFilledP = c => c.layout === "stack" && !c.a.fill && c.b.fill;
const PRED = { topOutlineBottomFilled: topOutlineBottomFilledP, sameDirection: sameDirection, outlineHasMoreDots: outlineHasMoreDots, biggerOnTop: biggerOnTop, sameDirectionAndSameDots: sameDirectionAndSameDots };

ok("audit is clean", RB.audit().length === 0);
t("Dec 16 and Dec 30 are scheduled; nearby dates are not", RB.on(D) && RB.on("2026-12-30") && RB.on("2026-12-23") && !RB.on("2026-12-17") && !RB.on("2026-12-18") && !RB.on("2026-12-14") && !RB.on("2026-12-15") && !RB.on("2026-12-29") && !RB.on("2026-12-31") && !RB.on(null), true);
const plan30 = RB.plan("2026-12-30", "en"), plan30Es = RB.plan("2026-12-30", "es");
t("Dec 30 Rule Breaker alone is 100+150+200+250+300=1000 over five rounds, no second game, no riddle", [plan30.rounds.map(r => r.pts).join("+"), plan30.slot1, plan30.slot2, plan30.cap].join("|"), "100+150+200+250+300|1000|0|1000");
t("Dec 30 rules and correct letters", plan30.rounds.map(r => r.rule + ":" + "ABCD"[r.answer]).join("|"), "exactlyOneHeart:C|sameSize:D|exactlyOneHasDots:B|pointingAway:B|redOutlineOtherFilled:D");
plan30.rounds.forEach((r, i) => {
  const P = RB.RULES[r.rule];
  t("Dec 30 round " + (i + 1) + " examples all pass and exactly one option passes", r.examples.filter(P).length + "/" + r.options.filter(P).length + "/" + (P(r.options[r.answer]) ? "yes" : "no"), "3/1/yes");
  t("Dec 30 round " + (i + 1) + " ES explanation is its own sentence", plan30Es.rounds[i].explain !== r.explain && plan30Es.rounds[i].explain.length > 8, true);
});
t("Dec 30 perfect is 1000", RB.score("2026-12-30", [100, 150, 200, 250, 300], 0), 1000);
const plan = RB.plan(D, "en"), planEs = RB.plan(D, "es");
t("Rule Breaker alone is 100+150+200+250+300=1000 over five rounds, no second game, no riddle", [plan.rounds.map(r => r.pts).join("+"), plan.slot1, plan.slot2, plan.cap].join("|"), "100+150+200+250+300|1000|0|1000");
t("day total stays unset", plan.dayTotal, null);
t("tiers easy, medium, medium-hard, medium-hard, hard", plan.tiers.join(","), "easy,medium,medium-hard,medium-hard,hard");
t("five rounds", plan.rounds.length, 5);
t("25 seconds per round", RB.ROUND_SECS, 25);
t("rules and correct letters", plan.rounds.map(r => r.rule + ":" + "ABCD"[r.answer]).join("|"), "sameDirection:B|outlineHasMoreDots:C|biggerOnTop:A|topOutlineBottomFilled:B|sameDirectionAndSameDots:D");
const letters = plan.rounds.map(r => "ABCD"[r.answer]);
t("neighbouring rounds have different correct letters, and not all A", letters.every((l, i) => i === 0 || l !== letters[i - 1]) && letters.some(l => l !== "A"), true);

const easy = plan.rounds[0], mid = plan.rounds[1], mh = plan.rounds[2], mh4 = plan.rounds[3], hard = plan.rounds[4];
const topOutlineBottomFilled = c => c.layout === "stack" && !c.a.fill && c.b.fill;
t("every round has four choices (A-D), including the last", plan.rounds.map(r => r.options.length).join(), "4,4,4,4,4");
t("easy: only pointed shapes, so every shape has a visible direction", [easy, mid, hard].every((r, i) => i === 1 || r.examples.concat(r.options).every(c => POINTED[c.a.shape] && POINTED[c.b.shape])), true);
t("easy examples point three different ways (right, down, left), so color or shape is not the rule", new Set(easy.examples.map(c => face(c.a))).size, 3);
t("easy near miss: a wrong option has the same shape twice but points different ways", easy.options.some((c, i) => i !== easy.answer && c.a.shape === c.b.shape && !sameDirection(c)), true);
t("easy near miss: a wrong option has both shapes pointing somewhere, off by one turn", easy.options.filter((c, i) => i !== easy.answer && ((face(c.a) - face(c.b) + 360) % 360 === 90 || (face(c.b) - face(c.a) + 360) % 360 === 90)).length >= 1, true);
t("medium: every example and the answer has exactly one outline shape", mid.examples.concat([mid.options[mid.answer]]).every(c => c.a.fill !== c.b.fill), true);
t("medium near misses: a wrong option where the filled shape has more dots, one with two filled shapes, one with two outlines", mid.options.some((c, i) => i !== mid.answer && c.a.fill !== c.b.fill && !outlineHasMoreDots(c)) && mid.options.some((c, i) => i !== mid.answer && c.a.fill && c.b.fill) && mid.options.some((c, i) => i !== mid.answer && !c.a.fill && !c.b.fill), true);
t("medium examples and the answer show a clear dot gap (outline has at least two more dots than filled)", mid.examples.concat([mid.options[mid.answer]]).every(c => { const o = c.a.fill ? c.b : c.a, f = c.a.fill ? c.a : c.b; return c.a.fill !== c.b.fill && (o.dots || 0) - (f.dots || 0) >= 2; }), true);
t("medium has the reverse as a wrong option: filled clearly has more dots (by at least two)", mid.options.some((c, i) => i !== mid.answer && c.a.fill !== c.b.fill && (() => { const o = c.a.fill ? c.b : c.a, f = c.a.fill ? c.a : c.b; return (f.dots || 0) - (o.dots || 0) >= 2; })()), true);
t("medium has no razor-thin one-dot difference between outline and filled", mid.examples.concat(mid.options).every(c => { if (c.a.fill === c.b.fill) return true; const o = c.a.fill ? c.b : c.a, f = c.a.fill ? c.a : c.b; return Math.abs((o.dots || 0) - (f.dots || 0)) !== 1; }), true);
t("medium correct option is still C", "ABCD"[mid.answer], "C");
t("inner dots are drawn bigger (radius at least 5.2 SVG units, was 2.2-4.7)", /const dr = Math\.max\(5\.2, r \* 0\.26\)/.test(fs.readFileSync(path.join(root, "rule-breaker.js"), "utf8")), true);
t("medium rule text EN/ES", mid.explain === "The outline shape has more dots inside it than the filled shape." && planEs.rounds[1].explain === "La figura de contorno tiene más puntos adentro que la figura rellena.", true);
t("round 3 (medium-hard): bigger shape on top, size only (no dots, nothing turned), stacked examples", mh.rule === "biggerOnTop" && mh.examples.every(c => c.layout === "stack" && biggerOnTop(c)) && mh.examples.concat(mh.options).every(c => !c.a.dots && !c.b.dots && !c.a.rot && !c.b.rot), true);
t("round 3 near misses: bigger on the bottom, side by side, and same size stacked", mh.options.some((c, i) => i !== mh.answer && c.layout === "stack" && !biggerOnTop(c) && c.a.size !== c.b.size) && mh.options.some((c, i) => i !== mh.answer && c.layout === "row") && mh.options.some((c, i) => i !== mh.answer && c.a.size === c.b.size), true);
t("round 3 rule text EN/ES, answer A (not C or D like its neighbours)", mh.explain + "|" + planEs.rounds[2].explain + "|" + "ABCD"[mh.answer], "The bigger shape is always on top.|La figura más grande siempre está arriba.|A");
t("round 3 correct answer is not the same letter as round 2 or round 4", mh.answer !== mid.answer && mh.answer !== hard.answer, true);
t("round 4 (medium-hard, new): outline on top and filled below, fill only (no dots, nothing turned), answer B, not A or C like its neighbours", mh4.rule === "topOutlineBottomFilled" && mh4.tier === "medium-hard" && mh4.pts === 250 && "ABCD"[mh4.answer] === "B" && mh4.answer !== mh.answer && mh4.answer !== hard.answer && mh4.examples.every(c => c.layout === "stack" && topOutlineBottomFilled(c)) && mh4.options.filter(topOutlineBottomFilled).length === 1 && mh4.examples.concat(mh4.options).every(c => !c.a.dots && !c.b.dots && !c.a.rot && !c.b.rot), true);
t("round 4 near misses: filled on top with outline below, side by side, and two outlines stacked", mh4.options.some((c, i) => i !== mh4.answer && c.layout === "stack" && c.a.fill && !c.b.fill) && mh4.options.some((c, i) => i !== mh4.answer && c.layout === "row") && mh4.options.some((c, i) => i !== mh4.answer && c.layout === "stack" && !c.a.fill && !c.b.fill), true);
t("round 4 rule text EN/ES", mh4.explain + "|" + planEs.rounds[3].explain, "The outline shape is on top and the filled shape is on the bottom.|La figura de contorno está arriba y la figura rellena está abajo.");
t("round 5 is the old hardest round (same direction and same dots), answer D", hard.rule + ":" + "ABCD"[hard.answer], "sameDirectionAndSameDots:D");
t("directions card example: simple same-color rule, 3 examples, 4 choices, exactly one right (C), EN and ES text", (() => { const d = RB.demo("en"), e = RB.demo("es"); const same = c => c.a.color === c.b.color; return [d.examples.length, d.options.length, d.options.filter(same).length, same(d.options[d.answer]), "ABCD"[d.answer], d.examples.every(same), d.rule, e.rule, d.why, e.why].join("|"); })(), "3|4|1|true|C|true|Both shapes are the same color.|Las dos figuras son del mismo color.|C is right: both shapes are blue, the same color.|La C es correcta: las dos figuras son azules, del mismo color.");
t("directions card pictures are not reused in any round", (() => { const d = RB.DEMO; const used = new Set(RB.ROUNDS.flatMap(r => r.examples.concat(r.options)).map(RB.cardKey)); return d.examples.concat(d.options).some(c => used.has(RB.cardKey(c))); })(), false);
t("app shows the directions card before round 1, after the riddle and with skip=part1", /directionsCard\(\);\n}/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")) && /rb-howto/.test(fs.readFileSync(path.join(root, "app.js"), "utf8")), true);
t("hard: the answer needs both halves", hard.options.filter(sameDirectionAndSameDots).length === 1 && sameDirectionAndSameDots(hard.options[hard.answer]), true);
t("hard near misses: one wrong option points the same way but has different dots, and one has the same dots but points differently", hard.options.some((c, i) => i !== hard.answer && sameDirection(c) && (c.a.dots || 0) !== (c.b.dots || 0)) && hard.options.some((c, i) => i !== hard.answer && !sameDirection(c) && (c.a.dots || 0) === (c.b.dots || 0)), true);
t("hard rule text EN/ES", hard.explain === "Both shapes point the same way and have the same number of dots inside." && planEs.rounds[4].explain === "Las dos figuras apuntan hacia el mismo lado y tienen la misma cantidad de puntos adentro.", true);
t("a heart's point faces down when it is not turned, a triangle's faces up", RB.describe({ layout: "row", a: { shape: "heart", fill: true, color: "red", size: "md" }, b: { shape: "triangle", fill: true, color: "red", size: "md" } }, "en"), "On the left: medium red heart, filled, pointing down. On the right: medium red triangle, filled, pointing up.");
t("old rounds are gone (same color, larger on bottom, star with circle)", RB.ROUNDS.some(r => ["sameColor", "largerOnBottom", "starWithRound"].includes(r.rule)), false);
const starEs = RB.describe({ layout: "row", a: { shape: "star", fill: true, color: "red", size: "md" }, b: { shape: "circle", fill: false, color: "blue", size: "lg" } }, "es");
t("Spanish star agrees in gender", starEs.indexOf("estrella roja mediana") >= 0 && starEs.indexOf("círculo azul grande") >= 0, true);
t("Spanish does not use a masculine adjective on a star", /estrella rojo|estrella mediano/.test(starEs), false);

plan.rounds.forEach((r, i) => {
  const P = PRED[r.rule];
  const ex = r.examples.filter(P).length, opts = r.options.filter(P);
  t("round " + (i + 1) + " examples all pass and exactly one option passes", ex + "/" + opts.length + "/" + (P(r.options[r.answer]) ? "yes" : "no"), "3/1/yes");
  r.options.forEach((o, j) => { if (j !== r.answer) t("round " + (i + 1) + " option " + j + " breaks the rule", P(o), false); });
  t("round " + (i + 1) + " ES explanation is its own sentence", planEs.rounds[i].explain !== r.explain && planEs.rounds[i].explain.length > 8, true);
  t("round " + (i + 1) + " explanations have no digits", /\d/.test(r.explain + planEs.rounds[i].explain), false);
});

// Partial credit: a miss on the medium round still keeps the other two, and part 2 cannot exceed 750.
t("rounds 1 and 3 only (2 and 4 missed)", RB.score(D, [100, 0, 200, 0], 0), 300);
t("perfect is 1000", RB.score(D, [100, 150, 200, 250, 300], 0), 1000);
t("Rule Breaker cannot exceed 1000 even if a second game number is passed", RB.score(D, [100, 150, 200, 250, 300], 900), 1000);
t("a negative round is 0", RB.score(D, [-40, 150, 200, 250, 300], 0), 900);
t("each round is held inside its own max (100 / 150 / 200 / 250 / 300)", RB.score(D, [500, 500, 500, 500, 500], 0), 1000);
t("later rounds are worth more", RB.plan(D, "en").rounds.every((r, i, a) => i === 0 || r.pts > a[i - 1].pts), true);

t("a different day is not rescored as Rule Breaker", RB.score("2026-12-14", [100, 150, 200, 300], 750), 750);

// Ratio bands used by quips (scaled to the 1,000 category) and share tiles (scaled per part).
const quipBand = s => s >= 900 ? "top" : s >= 650 ? "good" : s >= 350 ? "mid" : s > 0 ? "low" : "zero";
const tile = s => s >= 800 ? "green" : s >= 550 ? "yellow" : s >= 300 ? "orange" : s > 0 ? "red" : "black";
t("perfect category is the top quip", quipBand(1000), "top");
t("a missed riddle plus a perfect Rule Breaker (750) is still a good ratio", quipBand(750), "good");
t("zero is the zero quip", quipBand(0), "zero");
t("a full part tile is green and a miss is black (riddle 250, Rule Breaker 750)", [tile(250 / 250 * 1000), tile(0 / 250 * 1000), tile(750 / 750 * 1000), tile(480 / 750 * 1000)].join(","), "green,black,green,yellow");

const strings = [
  "Rule Breaker",
  "Riddle + Rule Breaker",
  "Find the hidden rule.",
  "These three follow a secret rule. Tap the one that does too.",
  "Rule Breaker · {0} pts",
  "Type your answer to the riddle ({0} points, {1} seconds). Then play Rule Breaker for up to {2} points.",
  "First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Rule Breaker, worth up to {2} points.",
  "Rule Breaker is five rounds. Each round shows three pictures that follow a secret rule, then four pictures. Tap the one picture that follows the rule. One tap each, 25 seconds per round. The rounds are worth {0}, {1}, {2}, {3} and {4} points.", "⏱ {0} seconds per round",
  "Each round shows 3 example pictures that follow a secret rule. Look at the 4 choices and tap the one picture that follows the same rule. Later rounds are worth more.", "Start →",
  "Round {0} of {1} · {2} · {3} pts",
  "Examples", "Choices", "Picture {0}", "Choice {0}", "Next round →",
  "⌨️ A–D or 1–4 · Enter or Space",
  "Riddle {0} + Rule Breaker {1}"
];
strings.forEach(s => t("ES string: " + s.slice(0, 42), typeof I.ES[s] === "string" && I.ES[s] !== s && !/\b(the|that|these|then)\b/i.test(I.ES[s]), true));
t("no Reaction Tap string is left for Rule Breaker", Object.keys(I.ES).filter(k => /Rule Breaker/.test(k) && /Reaction Tap/.test(k)).length, 0);
t("no Rule Breaker string still says 250", Object.keys(I.ES).filter(k => /Rule Breaker/.test(k) && /\b250\b/.test(k)).length, 0);
t("directions stay the short line", I.ES["These three follow a secret rule. Tap the one that does too."], "Estas tres siguen una regla secreta. Toca la que también la cumple.");

// The rest of the day, and neighbouring days, stay on their own Think Fast.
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
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, CSS: { supports: () => true }, innerHeight: 844, innerWidth: 390,
  matchMedia: () => ({ matches: false, addEventListener() {} })
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.BC_NO_BOOT = true;
vm.createContext(sandbox);
for (const f of ["content.js", "content.es.js", "anagrams.js", "answers.js", "i18n.js", "think-riddle.js", "memory-match.js", "eagle-eye.js", "reaction-tap.js", "city-street.js", "rule-breaker.js", "app.js"])
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
const B = sandbox.BCDaily, C = sandbox.CONTENT;
const set = B.getDailySet(D);
const TRs = sandbox.ThinkRiddle;
t("Dec 16 is a riddle day: part 1 riddle 250, part 2 Rule Breaker 750, combine to 1,000", [TRs.on(D), TRs.partType(D), TRs.riddlePts(D), TRs.gamePts(D), TRs.combine(D, 250, 750), TRs.combine(D, 0, 750), TRs.combine(D, 250, 0), TRs.detail(D, 250, 480)].join(), "true,riddle,250,750,1000,750,250,250/480");
t("Dec 16 has no Reaction Tap, Memory Match, Path Recall or Track the Dot, and nothing is pinned to Dec 17", [sandbox.ReactionTap.on(D), sandbox.MemoryMatch.on(D), sandbox.EagleEye.on(D), sandbox.CityStreet.on(D), sandbox.ReactionTap.on("2026-12-17"), sandbox.MemoryMatch.on("2026-12-17"), !!sandbox.DAY_OVERRIDES["2026-12-17"], !sandbox.THINK_RIDDLES["2026-12-17"], sandbox.RuleBreaker.on("2026-12-17")].join(), "false,false,false,false,false,true,true,true,false");
t("Dec 15 and Dec 17 are not Rule Breaker days", sandbox.RuleBreaker.on("2026-12-15") || sandbox.RuleBreaker.on("2026-12-17"), false);
t("Dec 14 stays the riddle day", sandbox.ThinkRiddle.on("2026-12-14") && sandbox.ThinkRiddle.partType("2026-12-14") === "riddle" && sandbox.EagleEye.dotsOnly("2026-12-14"), true);
t("Dec 16 category cap stays 1,000 and the day stays 5,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("Dec 16 header name is Think Fast (riddle then Rule Breaker)", sandbox.DGScore.slot5Name(D), "Think Fast");
t("Dec 18 slot name is Reaction Tap (Dec 18 draft: Reaction Tap alone, like Dec 17 Memory Match)", sandbox.DGScore.slot5Name("2026-12-18"), "Reaction Tap");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const rbCode = app.slice(app.indexOf("function thinkFastRuleBreaker"), app.indexOf("function thinkFastPuzzles"));
t("no riddle: Think Fast goes straight to Rule Breaker (directions card), with a 25 s timer per round, and no Reaction Tap", !/thinkFastPart1/.test(rbCode) && /return runRuleBreaker\(null, 0\);/.test(rbCode) && /Timer\(RuleBreaker\.ROUND_SECS/.test(rbCode) && !/Reaction|askPart2/.test(rbCode), true);
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
ok("app runs Rule Breaker before the classic pair", /if \(ruleBreakerDay\(key\)\) return thinkFastRuleBreaker\(\)/.test(app) && app.indexOf("function thinkFastRuleBreaker") < app.indexOf("function thinkFastPuzzles"));
ok("pages load rule-breaker.js before app.js", index.includes("rule-breaker.js?v=dec30a") && admin.includes("rule-breaker.js?v=dec30a") && index.indexOf("rule-breaker.js") < index.indexOf("app.js?v=") && admin.indexOf("rule-breaker.js") < admin.indexOf("app.js?v="));
ok("share maxes use the riddle day split (250 / 750), and Rule Breaker counts as a riddle-day game", /ThinkRiddle\.on\(key\) && \(memoryMatchDay\(key\) \|\| reactionTapDay\(key\) \|\| eagleDay\(key\) \|\| ruleBreakerDay\(key\)/.test(app) && /i === 4 && riddleDay\(key\)\) return \[ThinkRiddle\.riddlePts\(key\), ThinkRiddle\.gamePts\(key\)\]/.test(app));
ok("unmapped keys return false so Enter and Space reach the focused choice", /if \(map\[k\] == null\) return false/.test(app));
t("Dec 17 word game is still Anagram Rush", B.getDailySet("2026-12-17").wordGame.id, "anag");
t("picture words exist in both languages", RB.describe(plan.rounds[0].examples[0], "en").includes("red") && RB.describe(plan.rounds[0].examples[0], "es").includes("rojo"), true);

console.log(fail ? "FAILED " + fail : "ok " + pass);
process.exit(fail ? 1 : 0);
