/* Slice It (2026-12-20 draft): three rounds 180+270+300=750. Releasing a pointer
   never confirms the cut; only Confirm scores. node tools/slice-it.test.js */
const fs = require("fs"), path = require("path");
const SI = require("../slice-it.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

t("only Dec 20 is scheduled", [SI.on("2026-12-20"), SI.on("2026-12-19"), SI.on("2026-12-21"), SI.on(null)], [true, false, false, false]);
t("three rounds add up to 750", SI.PTS.join("+") + "=" + SI.PTS.reduce((a, b) => a + b, 0), "180+270+300=750");
t("three prototype shapes", SI.SHAPES.length, 3);

const poly = SI.SHAPES[0];
const mid = SI.scoreCut(poly, [0, 2.5], [6, 2.5], 180);
ok("a near-middle cut of the L scores", mid.split && mid.pts >= 0);
t("full points within 2 of 50", SI.scoreSplit(50, 180).pts, 180);
t("full points at 48", SI.scoreSplit(48, 180).pts, 180);
t("partial points at 5 off", SI.scoreSplit(55, 180).pts, Math.round(180 * (8 - 5) / 6));
t("zero points at 8 off", SI.scoreSplit(58, 180).pts, 0);
t("a line that misses the shape scores 0", SI.scoreCut(poly, [-20, 0], [-20, 5], 180).pts, 0);

const src = fs.readFileSync(path.join(root, "slice-it.js"), "utf8");
ok("pointerup handler does not call confirm or score", /const onUp = e => \{[\s\S]*?drag = null;[\s\S]*?paint\(\); confirmBtnState\(\);/.test(src) && !/const onUp = e => \{[\s\S]*?confirm\(\)/.test(src));
ok("Confirm is a button, and pointerup is documented as never scoring", /si-confirm/.test(src) && /Releasing a finger or mouse keeps the line adjustable. It never scores./.test(src));
ok("pointerUpKeepsOpen stays true until Confirm", SI.pointerUpKeepsOpen({ confirmed: false }) && !SI.pointerUpKeepsOpen({ confirmed: true }));

const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
ok("Sunday Think Fast routes to Slice It after the riddle", /function sliceItDay/.test(app) && /if \(sliceItDay\(key\)\) return thinkFastSliceIt\(\);/.test(app) && /sliceItDay\(key\)/.test(app));

if (fail) process.exitCode = 1;
console.log("slice-it.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
