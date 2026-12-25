/* Crowd Guess (Tuesday 2026-12-22 preview). Four estimation rounds, 750 points.
   node tools/crowd-guess.test.js */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const CG = require("../crowd-guess.js");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };

t("audit is clean: four rounds, 750 points, no overlapping dots", CG.audit(), []);
t("Crowd Guess is on for live Tuesday and off on every other date", [CG.on("2026-12-22"), CG.on("2026-12-21"), CG.on("2026-12-16")], [true, false, false]);
t("points are 150/175/200/225", CG.PTS.join("+") + "=" + CG.CAP, "150+175+200+225=750");
const en = CG.plan("en"), es = CG.plan("es");
t("round mix is whole, two-color, larger whole, three-color", en.rounds.map(r => r.kind + ":" + r.colors.length).join(), "whole:1,color:2,whole:1,color:3");
t("true counts", en.rounds.map(r => r.answer).join(), "26,42,48,29");
t("slider max sits above each answer so a player can overshoot", en.rounds.every(r => r.max > r.answer), true);
t("flash windows stay inside 2.5 to 3.5 seconds", en.rounds.map(r => r.flashMs).join(), "3500,3200,2900,2600");
t("English and Spanish prompts differ and Spanish names the color", [en.rounds[1].prompt, es.rounds[1].prompt, es.rounds[3].prompt].join(" | "), "How many orange dots are there? | ¿Cuántos puntos naranjas hay? | ¿Cuántos puntos rojos hay?");
t("layouts keep every requested color count and never overlap", en.rounds.every(r => {
  const dots = CG.layoutDots(r.counts, r.seed);
  const seen = {};
  dots.forEach(d => { seen[d.color] = (seen[d.color] || 0) + 1; });
  const minD = dots[0].r * 2 + 0.85;
  return dots.length === r.total && r.colors.every(c => seen[c] === r.counts[c]) && !CG.overlaps(dots, minD);
}), true);
t("exact guess scores the round, a 50% miss scores 0", [CG.scoreGuess(42, 42, 175), CG.scoreGuess(63, 42, 175), CG.scoreGuess(0, 42, 175)].join(), "175,0,0");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
t("pages load crowd-guess.js before app.js", index.includes("crowd-guess.js?v=dec25g") && admin.includes("crowd-guess.js?v=dec25g") && index.indexOf("crowd-guess.js") < index.indexOf("app.js?v=") && admin.indexOf("crowd-guess.js") < admin.indexOf("app.js?v="), true);
t("preview Think Fast routes to Crowd Guess after the riddle, and Rule Breaker stays Dec 16 only", /if \(crowdGuessDay\(key\)\) return thinkFastCrowdGuess\(\)/.test(app) && /function thinkFastRuleBreaker\(\) \{\n  \/\/ Dec 16/.test(app) && /return runRuleBreaker\(null, 0\);/.test(app), true);
t("skip=part1 or only=slot5 opens Crowd Guess directions without the riddle intro", /crowdGuessDay\(session\.key\) \|\| sliceItDay\(session\.key\)/.test(app) && /session\.previewOnly === 5/.test(app) && /skip=part1/.test(app), true);
t("Crowd Guess slider markup starts at 0", /range\.value = "0"/.test(fs.readFileSync(path.join(root, "crowd-guess.js"), "utf8")) && /slider-val", "0"/.test(fs.readFileSync(path.join(root, "crowd-guess.js"), "utf8")), true);
t("directions card uses the standard intro1 layout, time chips, and a visual example", (() => {
  const src = fs.readFileSync(path.join(root, "crowd-guess.js"), "utf8");
  const i18n = fs.readFileSync(path.join(root, "i18n.js"), "utf8");
  return /intro intro1 cg-intro/.test(src) && /How to play/.test(src) && /2\.5–3\.5 seconds/.test(src) && /cg-example/.test(src) && /slider-val", "0"/.test(src) && i18n.includes('"How to play": "Cómo jugar"') && i18n.includes('"Watch the flash. Then guess.": "Mira el destello. Luego adivina."') && i18n.includes('"⏱ 2.5–3.5 s flash": "⏱ 2.5–3.5 s de destello"');
})(), true);

if (fail) process.exitCode = 1;
console.log("crowd-guess.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
