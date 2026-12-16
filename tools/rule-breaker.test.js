/* Rule Breaker (2026-12-16): Think Fast part 2 after the Dec 16 riddle, three logic rounds, partial credit.
   Part 1 is the riddle at 250. Part 2 is Rule Breaker alone at 750 = 180 + 270 + 300. Category stays 1,000. Day stays 5,000.
   node tools/rule-breaker.test.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const RB = require("../rule-breaker.js");
const I = require("../i18n.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (got === exp) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

const D = "2026-12-16";
const sameColor = c => c.a.color === c.b.color;
const largerOnBottom = c => c.layout === "stack" && { sm: 1, md: 2, lg: 3 }[c.b.size] > { sm: 1, md: 2, lg: 3 }[c.a.size];
const ROUND = { circle: 1, heart: 1 };
const starWithRound = c => {
  const shapes = [c.a.shape, c.b.shape];
  return shapes.indexOf("star") >= 0 && shapes.indexOf("circle") >= 0;
};
const PRED = { sameColor: sameColor, largerOnBottom: largerOnBottom, starWithRound: starWithRound };

ok("audit is clean", RB.audit().length === 0);
t("only Dec 16 is scheduled", RB.on(D) && !RB.on("2026-12-17") && !RB.on("2026-12-18") && !RB.on("2026-12-14") && !RB.on("2026-12-15") && !RB.on(null), true);
const plan = RB.plan(D, "en"), planEs = RB.plan(D, "es");
t("part 2 is 180+270+300=750, no second game, category cap stays inside the 1,000", [plan.rounds.map(r => r.pts).join("+"), plan.slot1, plan.slot2, plan.cap].join("|"), "180+270+300|750|0|750");
t("day total stays unset", plan.dayTotal, null);
t("tiers easy, medium, hard", plan.tiers.join(","), "easy,medium,hard");
t("rules and correct letters", plan.rounds.map(r => r.rule + ":" + "ABCD"[r.answer]).join("|"), "sameColor:C|largerOnBottom:A|starWithRound:B");
const letters = plan.rounds.map(r => "ABCD"[r.answer]);
t("correct letters differ and are not all A", new Set(letters).size === letters.length && letters.some(l => l !== "A"), true);

const mid = plan.rounds[1];
const ratio = c => RB.pieceArea(c.b) / RB.pieceArea(c.a);
const follows = mid.examples.concat([mid.options[mid.answer]]);
t("medium rule cards have no hearts", follows.concat(mid.options).every(c => c.a.shape !== "heart" && c.b.shape !== "heart"), true);
t("medium rendered bottom is at least twice the top when the rule holds", follows.every(c => ratio(c) >= 2), true);
t("medium wrong options are not a larger bottom", mid.options.every((c, i) => i === mid.answer || ratio(c) < 1), true);
t("no wrong medium option has a circle or square on the bottom", mid.options.every((c, i) => i === mid.answer || (c.b.shape !== "circle" && c.b.shape !== "square")), true);
t("a large triangle outweighs a medium square", RB.pieceArea({ shape: "triangle", size: "lg" }) > RB.pieceArea({ shape: "square", size: "md" }), true);
const heartW = RB.drawnWidth({ shape: "heart", size: "lg" });
const smallCircleW = RB.drawnWidth({ shape: "circle", size: "sm" });
const largeCircleW = RB.drawnWidth({ shape: "circle", size: "lg" });
t("a large heart is wider than a small circle", heartW > smallCircleW && heartW >= largeCircleW * 0.95, true);
const hard = plan.rounds[2];
t("hard round uses circles, never hearts", hard.examples.concat(hard.options).every(c => c.a.shape !== "heart" && c.b.shape !== "heart"), true);
t("hard answer is the only picture with both a star and a circle", hard.options.filter(starWithRound).length === 1 && starWithRound(hard.options[hard.answer]), true);
t("hard examples each have a star and a circle", hard.examples.every(starWithRound), true);
t("hard has a circle with no star and a star with no circle", hard.options.some((c, i) => i !== hard.answer && (c.a.shape === "circle" || c.b.shape === "circle") && c.a.shape !== "star" && c.b.shape !== "star") && hard.options.some((c, i) => i !== hard.answer && (c.a.shape === "star" || c.b.shape === "star") && c.a.shape !== "circle" && c.b.shape !== "circle"), true);
t("hard rule text names both shapes", hard.explain === "Every picture has a star and a circle." && planEs.rounds[2].explain === "Cada imagen tiene una estrella y un círculo.", true);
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
t("two of three rounds (medium missed)", RB.score(D, [180, 0, 300], 0), 480);
t("perfect is 750", RB.score(D, [180, 270, 300], 0), 750);
t("Rule Breaker cannot exceed 750 even if a second game number is passed", RB.score(D, [180, 270, 300], 900), 750);
t("a negative round is 0", RB.score(D, [-40, 270, 300], 0), 570);
t("each round is held inside its own max (180 / 270 / 300)", RB.score(D, [500, 500, 500], 0), 750);
t("the three rounds are three times the 60 / 90 / 100 of the old 250 version", RB.maxes(D).join("/") + "|" + plan.rounds.map((r, i) => r.pts / [60, 90, 100][i]).join(), "750/0|3,3,3");
t("a different day is not rescored as Rule Breaker", RB.score("2026-12-14", [180, 270, 300], 750), 750);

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
  "Rule Breaker is three rounds. Each round shows three pictures that follow a secret rule, then four pictures. Tap the one picture that follows the rule. One tap each. Easy is {0} points, medium is {1}, and hard is {2}.",
  "Round {0} of 3 · {1} · {2} pts",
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
t("Dec 16 has no Reaction Tap, Memory Match, Path Recall or Track the Dot, and nothing is pinned to Dec 17", [sandbox.ReactionTap.on(D), sandbox.MemoryMatch.on(D), sandbox.EagleEye.on(D), sandbox.CityStreet.on(D), sandbox.ReactionTap.on("2026-12-17"), sandbox.MemoryMatch.on("2026-12-17"), !!sandbox.DAY_OVERRIDES["2026-12-17"], !!sandbox.THINK_RIDDLES["2026-12-17"], sandbox.RuleBreaker.on("2026-12-17")].join(), "false,false,false,false,false,false,false,false,false");
t("Dec 15 and Dec 17 are not Rule Breaker days", sandbox.RuleBreaker.on("2026-12-15") || sandbox.RuleBreaker.on("2026-12-17"), false);
t("Dec 14 stays the riddle day", sandbox.ThinkRiddle.on("2026-12-14") && sandbox.ThinkRiddle.partType("2026-12-14") === "riddle" && sandbox.EagleEye.dotsOnly("2026-12-14"), true);
t("Dec 16 category cap stays 1,000 and the day stays 5,000", [0, 1, 2, 3, 4].map(i => sandbox.DGTest.cap(D, i)).join(), "1000,1000,1000,1000,1000");
t("Dec 16 header name is Think Fast (riddle then Rule Breaker)", sandbox.DGScore.slot5Name(D), "Think Fast");
t("Dec 18 slot name stays Think Fast", sandbox.DGScore.slot5Name("2026-12-18"), "Think Fast");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const rbCode = app.slice(app.indexOf("function thinkFastRuleBreaker"), app.indexOf("function thinkFastPuzzles"));
t("the riddle comes first, then Rule Breaker banks its points on top of it, with no Reaction Tap in the flow", /thinkFastPart1\(rplan, earned => runRuleBreaker\(rplan, earned\)\)/.test(rbCode) && /track\(base \+ soFar\)/.test(rbCode) && /ThinkRiddle\.combine\(session\.key, base, g\)/.test(rbCode) && !/Reaction|askPart2/.test(rbCode), true);
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
ok("app runs Rule Breaker before the classic pair", /if \(ruleBreakerDay\(key\)\) return thinkFastRuleBreaker\(\)/.test(app) && app.indexOf("function thinkFastRuleBreaker") < app.indexOf("function thinkFastPuzzles"));
ok("pages load rule-breaker.js before app.js", index.includes("rule-breaker.js?v=dec16c") && admin.includes("rule-breaker.js?v=dec16c") && index.indexOf("rule-breaker.js") < index.indexOf("app.js?v=") && admin.indexOf("rule-breaker.js") < admin.indexOf("app.js?v="));
ok("share maxes use the riddle day split (250 / 750), and Rule Breaker counts as a riddle-day game", /ThinkRiddle\.on\(key\) && \(memoryMatchDay\(key\) \|\| reactionTapDay\(key\) \|\| eagleDay\(key\) \|\| ruleBreakerDay\(key\)\)/.test(app) && /i === 4 && riddleDay\(key\)\) return \[ThinkRiddle\.riddlePts\(key\), ThinkRiddle\.gamePts\(key\)\]/.test(app));
ok("unmapped keys return false so Enter and Space reach the focused choice", /if \(map\[k\] == null\) return false/.test(app));
t("Dec 17 word game is still Anagram Rush", B.getDailySet("2026-12-17").wordGame.id, "anag");
t("picture words exist in both languages", RB.describe(plan.rounds[0].examples[0], "en").includes("red") && RB.describe(plan.rounds[0].examples[0], "es").includes("rojo"), true);

console.log(fail ? "FAILED " + fail : "ok " + pass);
process.exit(fail ? 1 : 0);
