/* Slice It (2026-12-20): four rounds 150+175+200+225=750. Releasing a pointer
   never confirms the cut; only Confirm scores. node tools/slice-it.test.js */
const fs = require("fs"), path = require("path");
const SI = require("../slice-it.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

t("only Dec 20 is scheduled", [SI.on("2026-12-20"), SI.on("2026-12-19"), SI.on("2026-12-21"), SI.on(null)], [true, false, false, false]);
t("four rounds add up to 750", SI.PTS.join("+") + "=" + SI.PTS.reduce((a, b) => a + b, 0), "150+175+200+225=750");
t("later rounds are worth at least as much as earlier ones", SI.PTS.every((p, i) => i === 0 || p >= SI.PTS[i - 1]), true);
t("four shapes", SI.SHAPES.length, 4);

function bestDev(poly) {
  let best = 99;
  for (let ang = 0; ang < 180; ang += 2) {
    const r = ang * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r);
    for (let s = -4; s <= 4; s += 0.05) {
      const a = [3.2 - dy * s - dx * 6, 2.8 + dx * s - dy * 6];
      const b = [a[0] + dx * 12, a[1] + dy * 12];
      const sp = SI.splitOf(poly, a, b);
      if (sp) best = Math.min(best, Math.abs(sp.p1 - 50));
    }
  }
  return best;
}
SI.SHAPES.forEach((poly, i) => {
  ok("shape " + (i + 1) + " has area", SI.polyArea(poly) > 8);
  ok("shape " + (i + 1) + " can be split within 2 of 50/50", bestDev(poly) <= 2);
});
const ex = SI.splitOf(SI.EXAMPLE.poly, SI.EXAMPLE.a, SI.EXAMPLE.b);
ok("directions example is a near 50/50 split", ex && Math.abs(ex.p1 - 50) <= 2);

t("full points within 2 of 50", SI.scoreSplit(50, 150).pts, 150);
t("full points at 48", SI.scoreSplit(48, 150).pts, 150);
t("partial points at 5 off", SI.scoreSplit(55, 150).pts, Math.round(150 * (8 - 5) / 6));
t("zero points at 8 off", SI.scoreSplit(58, 150).pts, 0);
t("a line that misses the shape scores 0", SI.scoreCut(SI.SHAPES[0], [-20, 0], [-20, 5], 150).pts, 0);

const src = fs.readFileSync(path.join(root, "slice-it.js"), "utf8");
ok("pointerup handler does not call confirm or score", /const onUp = e => \{[\s\S]*?drag = null;[\s\S]*?paint\(\); confirmBtnState\(\);/.test(src) && !/const onUp = e => \{[\s\S]*?confirm\(\)/.test(src));
ok("Confirm is a button, and pointerup is documented as never scoring", /si-confirm/.test(src) && /Releasing a finger or mouse keeps the line adjustable. It never scores./.test(src));
ok("Slice It never creates a Skip button", !/tr\("Skip"\)|skipBtn|class: \"btn skip-btn\"|\"btn skip-btn\"/.test(src) && !/append\(sk\)/.test(src));
ok("after Confirm, the Confirm button is removed before Next", /si-confirm, \.skip-btn/.test(src) && /btn\.remove\(\)/.test(src));
ok("directions card comes before round 1", /directionsScreen\(\);/.test(src) && /si-directions/.test(src) && /Start →/.test(src));
ok("unconfirmed cut is a dotted line with no endpoint circles", /"stroke-dasharray": locked \? "" : "3 2"/.test(src) && /stroke: locked \? "#1a1033" : "#f43f5e"/.test(src) && !/svgEl\("circle"/.test(src));
ok("endpoint and line drag stay wired without visible circles", /if \(da <= 0\.7\) \{ drag = "a"; return; \}/.test(src) && /if \(db <= 0\.7\) \{ drag = "b"; return; \}/.test(src) && /distToSeg\(p, a, b\) <= 0\.55/.test(src));
ok("pointerUpKeepsOpen stays true until Confirm", SI.pointerUpKeepsOpen({ confirmed: false }) && !SI.pointerUpKeepsOpen({ confirmed: true }));
ok("index.html loads slice-it.js at dec20f", /slice-it\.js\?v=dec20f/.test(fs.readFileSync(path.join(root, "index.html"), "utf8")) && !/slice-it\.js\?v=dec20e/.test(fs.readFileSync(path.join(root, "index.html"), "utf8")));
ok("rounds 2-4 are the harder irregular outlines", SI.SHAPES[1][4][0] === 6.7 && SI.SHAPES[2][1][0] === 6.55 && SI.SHAPES[3].length === 15);
ok("later rounds stay at least as concave as earlier ones", (() => {
  const hull = pts => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lower = [];
    for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
    const upper = [];
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
    lower.pop(); upper.pop();
    return lower.concat(upper);
  };
  const conc = poly => 1 - SI.polyArea(poly) / SI.polyArea(hull(poly));
  return conc(SI.SHAPES[1]) >= 0.2 && conc(SI.SHAPES[2]) > conc(SI.SHAPES[1]) && conc(SI.SHAPES[3]) > conc(SI.SHAPES[2]);
})());

const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
ok("Sunday Think Fast routes to Slice It after the riddle", /function sliceItDay/.test(app) && /if \(sliceItDay\(key\)\) return thinkFastSliceIt\(\);/.test(app) && /sliceItDay\(key\)/.test(app));
ok("Sunday intro says four Slice It rounds", /Four rounds\. Drag a line/.test(app) && /150, 175, 200, 225/.test(app));

if (fail) process.exitCode = 1;
console.log("slice-it.test.js: " + (fail ? fail + " failed, " : "all pass (") + pass + (fail ? " passed" : ")"));
