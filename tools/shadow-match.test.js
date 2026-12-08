/* Shadow Match PROTOTYPE (slot 5, not scheduled). Silhouettes come from the block model,
   exactly one option is right (even allowing rotation), wrong options are near-misses,
   every block is visible in the drawing, scoring caps at 1,000, and ES strings exist. */
const fs = require("fs");
const path = require("path");
const S = require("../shadow-match.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };

t(S.ROUNDS.length === 5 && S.ROUNDS.reduce((a, r) => a + r.pts, 0) === 1000 && S.CAP === 1000, "5 rounds worth 1,000 in total");
t(S.ROUNDS.every((r, i) => i === 0 || r.pts > S.ROUNDS[i - 1].pts), "rounds rise in value");
t(new Set(S.ROUNDS.map(r => r.view)).size === 3, "rounds use top, front and side views");

// Projection basics on a known build: an L of three with a block on top of the corner.
const L = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
t(S.sig(S.project(L, "top")) === "0,0;1,0;0,1", "top view is the footprint");
t(S.sig(S.project(L, "front")) === "0,0;1,0;0,1", "front view is x by height");
t(S.sig(S.project(L, "side")) === "0,0;1,0;1,1", "side view from the right runs +y to the viewer's left");
t(S.sameTurned([[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]]), "a turned bar matches");
t(!S.sameTurned([[0, 0], [1, 0], [2, 0], [2, 1]], S.mirror([[0, 0], [1, 0], [2, 0], [2, 1]])), "an L and its mirror never match by turning");

const SEEDS = ["proto|shadow"].concat(Array.from({ length: 300 }, (_, i) => "s" + i));
S.BANK.forEach((tier, i) => tier.forEach((blocks, j) => {
  const id = "round " + (i + 1) + " build " + (j + 1);
  const view = S.ROUNDS[i].view;
  t(new Set(blocks.map(b => b.join(","))).size === blocks.length, id + " has no duplicate blocks");
  t(blocks.every(b => b[2] === 0 || blocks.some(o => o[0] === b[0] && o[1] === b[1] && o[2] === b[2] - 1)), id + " has no floating blocks");
  t(S.allVisible(blocks), id + " shows every block (or it holds one up)");
  const right = S.project(blocks, view);
  t(S.connected4(right), id + " shadow is one piece");
  t(S.sig(S.mirror(right)) !== S.sig(right) && !S.sameTurned(right, S.mirror(right)), id + " shadow is not symmetric, so its mirror is a real trap");
  let ok = true, mirrorSeen = false, kinds = new Set();
  SEEDS.forEach(sd => {
    const opts = S.optionsFor(blocks, view, S.rngFor(sd + id));
    if (opts.length !== 4) ok = false;
    const rights = opts.filter(o => o.kind === "right");
    if (rights.length !== 1 || S.sig(rights[0].cells) !== S.sig(right)) ok = false;
    // Exactly one option equals the projection, even allowing any of the 4 turns.
    if (opts.filter(o => S.sameTurned(right, o.cells)).length !== 1) ok = false;
    // No two options are the same shape turned.
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (S.sameTurned(opts[a].cells, opts[b].cells)) ok = false;
    opts.forEach(o => {
      kinds.add(o.kind);
      if (!S.connected4(o.cells)) ok = false;
      if (view !== "top" && !S.grounded(o.cells)) ok = false;
      if (o.kind === "mirror") { mirrorSeen = true; if (S.sig(o.cells) !== S.sig(S.mirror(right))) ok = false; }
      if (o.kind === "moved" && o.cells.length !== right.length) ok = false;
    });
  });
  t(ok, id + " always has 4 options, exactly one right, all distinct even turned, all near-misses");
  t(mirrorSeen, id + " offers the mirror image as a trap");
  t(kinds.has("moved"), id + " offers a one-square-moved trap");
  if (view !== "top") t(kinds.has("view"), id + " offers the other side's shadow as a trap");
}));

let same = true, reach = new Set();
SEEDS.forEach(sd => {
  const a = S.plan(sd), b = S.plan(sd);
  if (JSON.stringify(a) !== JSON.stringify(b)) same = false;
  a.forEach(r => { reach.add(r.index + ":" + S.BANK[r.index].indexOf(r.blocks)); if (r.options[r.answer].kind !== "right") same = false; });
});
t(same, "plans are deterministic and the answer index points at the right option");
t(reach.size === S.BANK.reduce((n, tier) => n + tier.length, 0), "seeds reach every build");
const answers = new Set(); SEEDS.forEach(sd => S.plan(sd).forEach(r => answers.add(r.answer)));
t(answers.size === 4, "the right answer lands in every slot across seeds");

t(S.scoreRound(false, 500, 150, 20000) === 0, "wrong scores 0");
t(S.scoreRound(true, 3000, 150, 20000) === 150 && S.scoreRound(true, 4000, 250, 20000) === 250, "right inside 4 s is the whole round");
t(S.scoreRound(true, 20000, 200, 20000) === 140, "right at the buzzer is 70%");
t(S.scoreTotal([150, 175, 200, 225, 250]) === 1000 && S.scoreTotal([600, 600]) === 1000, "total caps at 1,000");

const ES = S.ES;
[S.NAME, S.INTRO, S.DESC, S.CARD.tag, S.CARD.rule].concat(S.CARD.chips, S.HOW, Object.values(S.PROMPTS), ["TOP", "FRONT", "RIGHT", "Round {0} of 5 · {1} pts", "Right! +{0}", "Not quite. The green one is right.", "Time's up. The green one is right.", "That one is the mirror image.", "That one is the build seen from another side.", "That one has a square out of place.", "Next round →"])
  .forEach(k => t(typeof ES[k] === "string" && ES[k].length > 0, "ES string for: " + k));

t(S.DAYS === undefined && typeof S.on !== "function", "Shadow Match is not scheduled on any day");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
t(html.indexOf('<script src="shadow-match.js') >= 0 && html.indexOf('<script src="shadow-match.js') < html.indexOf('<script src="app.js'), "index.html loads shadow-match.js before app.js");
t(!/Skip/.test(fs.readFileSync(path.join(root, "shadow-match.js"), "utf8")), "no Skip button in the game");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
