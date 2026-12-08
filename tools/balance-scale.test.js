/* Balance Scale PROTOTYPE (slot 5, not scheduled). Every bank puzzle has exactly one answer,
   every plan has exactly one right option, scoring caps at 1,000, ES strings exist,
   and the game is not tied to any date. */
const fs = require("fs");
const path = require("path");
const B = require("../balance-scale.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

t(B.ROUNDS.length === 3 && B.ROUNDS.reduce((a, r) => a + r.pts, 0) === 1000 && B.CAP === 1000, "3 rounds worth 250 + 350 + 400 = 1,000");
t(B.ROUNDS[0].pts < B.ROUNDS[1].pts && B.ROUNDS[1].pts < B.ROUNDS[2].pts, "rounds rise in value");
t(B.BANK.length === 3 && B.BANK.every(tier => tier.length >= 2), "each round has at least two bank puzzles");

B.BANK.forEach((tier, i) => tier.forEach((p, j) => {
  const id = "round " + (i + 1) + " puzzle " + (j + 1);
  const s = B.solve(p);
  t(s.solutions > 0, id + " has at least one weighting that balances every scale");
  t(s.answers.length === 1, id + " has exactly one answer (got " + s.answers.join(",") + ")");
  // A wider search must not find a second answer either.
  const wide = B.solve(p, 30);
  t(wide.answers.length === 1 && wide.answers[0] === s.answers[0], id + " answer holds for weights up to 30");
  t(Number.isInteger(B.answerOf(p)) && B.answerOf(p) > 0, id + " answer is a whole number of circles");
  t(p.scales.length === (i === 0 ? 1 : 2), id + " shows " + (i === 0 ? "one rule" : "two rules"));
  t(/^[ctsr]+$/.test(p.q) && p.scales.every(sc => /^[ctsr]+$/.test(sc[0]) && /^[c]+$|^[ctsr]+$/.test(sc[1])), id + " uses known shapes");
  t(p.scales.every(sc => sc[0].length <= 6 && sc[1].length <= 6), id + " fits six shapes per pan");
  t(typeof p.explain === "string" && typeof p.explain_es === "string" && p.explain.indexOf(String(B.answerOf(p))) >= 0 && p.explain_es.indexOf(String(B.answerOf(p))) >= 0, id + " explains its answer in EN and ES");
  const opts = B.optionsFor(p, B.answerOf(p), B.rngFor("x" + i + j));
  t(opts.length === 4 && new Set(opts).size === 4 && opts.every(v => Number.isInteger(v) && v > 0), id + " has four distinct positive options");
  t(opts.filter(v => v === B.answerOf(p)).length === 1, id + " has exactly one right option");
}));

// A broken puzzle is caught: two answers, or none.
t(B.solve({ scales: [["s", "tt"]], q: "s" }).answers.length > 1, "a puzzle with no circle link is reported as ambiguous");
t(B.solve({ scales: [["s", "ccc"], ["s", "cc"]], q: "s" }).solutions === 0, "contradictory scales are reported as unsolvable");

const seeds = ["proto|balance"].concat(Array.from({ length: 200 }, (_, i) => "seed" + i));
let allGood = true, picks = new Set();
seeds.forEach(sd => {
  const plan = B.plan(sd);
  const again = B.plan(sd);
  if (JSON.stringify(plan.map(r => [r.answer, r.options])) !== JSON.stringify(again.map(r => [r.answer, r.options]))) allGood = false;
  plan.forEach(r => {
    picks.add(r.index + ":" + B.BANK[r.index].indexOf(r.puzzle));
    if (r.options.length !== 4 || r.options.filter(v => v === r.answer).length !== 1 || new Set(r.options).size !== 4) allGood = false;
  });
});
t(allGood, "every seed gives the same plan twice with exactly one right option per round");
t(picks.size === B.BANK.reduce((a, tier) => a + tier.length, 0), "seeds reach every bank puzzle");

t(B.scoreRound(false, 1000, 250, 20000) === 0, "a wrong answer scores 0");
t(B.scoreRound(true, 1000, 250, 20000) === 250 && B.scoreRound(true, 5000, 250, 20000) === 250, "a right answer inside 5 s is the whole round");
t(B.scoreRound(true, 20000, 250, 20000) === 175, "a right answer at the buzzer is 70%");
t(B.scoreRound(true, 12500, 250, 20000) === 175 + 38, "the speed bonus falls in a straight line");
t(B.scoreTotal([250, 350, 400]) === 1000 && B.scoreTotal([250, 350, 400, 500]) === 1000, "the total caps at 1,000");
t(B.ROUNDS.every(r => B.scoreRound(true, 0, r.pts, r.time) === r.pts), "a perfect fast game is 1,000");

const ES = B.ES;
const needEs = [B.NAME, B.INTRO, B.DESC, B.CARD.tag, B.CARD.rule].concat(B.CARD.chips, B.HOW, ["Round {0} of 3 · {1} pts", "How many circles balance {0}?", "Right! +{0}", "Not quite. It's {0}.", "Time's up. It's {0}.", "Next round →", "1 square", "2 squares", "1 triangle", "2 triangles", "1 star"]);
needEs.forEach(k => t(typeof ES[k] === "string" && ES[k].length > 0, "ES string for: " + k));
// Every question phrase the bank can produce has an ES string.
B.BANK.forEach(tier => tier.forEach(p => {
  const n = B.count(p.q); const id = Object.keys(n).find(k => n[k] > 0); const k = n[id];
  const phrase = k + " " + B.SHAPES[id].en + (k > 1 ? "s" : "");
  t(typeof ES[phrase] === "string", "ES question phrase for " + phrase);
}));

// Prototype only: no date list, and the app only runs it from ?proto=balance.
t(B.DAYS === undefined && typeof B.on !== "function", "Balance Scale is not scheduled on any day");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
t(/const PROTO_ID = \(location\.search\.match\(\/\[\?&\]proto=/.test(app) && /session\.practice && session\.protoGame === PROTO_ID/.test(app), "app runs prototypes only from ?proto= in a practice session");
t(html.indexOf('<script src="balance-scale.js') >= 0 && html.indexOf('<script src="balance-scale.js') < html.indexOf('<script src="app.js'), "index.html loads balance-scale.js before app.js");
t(!/Skip/.test(fs.readFileSync(path.join(root, "balance-scale.js"), "utf8")), "no Skip button in the game");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
