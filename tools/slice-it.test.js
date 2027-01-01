/* Slice It (2026-12-20): four rounds 150+175+200+225=750. Releasing a pointer
   never confirms the cut; only Confirm scores. node tools/slice-it.test.js */
const fs = require("fs"), path = require("path");
const SI = require("../slice-it.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (name, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) pass++; else { fail++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const ok = (name, cond) => t(name, !!cond, true);

t("Dec 20 and Dec 28 are scheduled", [SI.on("2026-12-20"), SI.on("2026-12-28"), SI.on("2026-12-19"), SI.on("2026-12-21"), SI.on("2026-12-27"), SI.on(null)], [true, true, false, false, false, false]);
t("Dec 28 rounds add up to 1,000 and keep Dec 20 on 750", [SI.PTS_28.join("+") + "=" + SI.PTS_28.reduce((a, b) => a + b, 0), SI.ptsFor("2026-12-20").join(), SI.shapesFor("2026-12-20") === SI.SHAPES, SI.SHAPES_28.length, SI.SHAPES_28.every((poly, i) => JSON.stringify(poly) !== JSON.stringify(SI.SHAPES[i]))].join(" | "), "200+233+267+300=1000 | 150,175,200,225 | true | 4 | true");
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
SI.SHAPES_28.forEach((poly, i) => {
  ok("Dec 28 shape " + (i + 1) + " has area", SI.polyArea(poly) > 8);
  ok("Dec 28 shape " + (i + 1) + " can be split within 2 of 50/50", bestDev(poly) <= 2);
});
const ex = SI.splitOf(SI.EXAMPLE.poly, SI.EXAMPLE.a, SI.EXAMPLE.b);
ok("directions example is a near 50/50 split", ex && Math.abs(ex.p1 - 50) <= 2);

const TABLE = {
  0: [150, 175, 200, 225],
  1: [145, 170, 195, 220],
  2: [129, 150, 171, 193],
  3: [107, 125, 143, 161],
  4: [86, 100, 114, 129],
  5: [64, 75, 86, 96],
  6: [43, 50, 57, 64],
  7: [21, 25, 29, 32],
  8: [0, 0, 0, 0]
};
SI.PTS.forEach((roundPts, ri) => {
  t("round " + (ri + 1) + " full points at 50/50", SI.scoreSplit(50, roundPts).pts, TABLE[0][ri]);
  t("round " + (ri + 1) + " 51/49 is 5 off full", SI.scoreSplit(51, roundPts).pts, TABLE[1][ri]);
  t("round " + (ri + 1) + " 49/51 is 5 off full", SI.scoreSplit(49, roundPts).pts, TABLE[1][ri]);
  t("round " + (ri + 1) + " 51/49 is exactly 5 less than full", SI.scoreSplit(51, roundPts).pts, roundPts - 5);
  for (let dev = 2; dev <= 8; dev++) {
    const hi = 50 + dev, lo = 50 - dev;
    const exp = TABLE[dev][ri];
    t("round " + (ri + 1) + " " + hi + "/" + lo, SI.scoreSplit(hi, roundPts).pts, exp);
    t("round " + (ri + 1) + " " + lo + "/" + hi, SI.scoreSplit(lo, roundPts).pts, exp);
    t("round " + (ri + 1) + " formula at deviation " + dev, exp, dev >= 8 ? 0 : Math.round(roundPts * (8 - dev) / 7));
  }
  ok("round " + (ri + 1) + " only 50/50 is full points", SI.scoreSplit(50, roundPts).ok === true && SI.scoreSplit(51, roundPts).ok !== true && SI.scoreSplit(49, roundPts).pts < roundPts);
  for (let dev = 1; dev <= 8; dev++) {
    ok("round " + (ri + 1) + " deviation " + dev + " scores less than deviation " + (dev - 1), SI.scoreSplit(50 + dev, roundPts).pts < SI.scoreSplit(50 + (dev - 1), roundPts).pts);
  }
});
t("displayed 50.4% rounds to 50 and stays full", [Math.round(50.4), SI.scoreSplit(50.4, 150).pts], [50, 150]);
t("displayed 50.5% rounds to 51 and is 5 off", [Math.round(50.5), SI.scoreSplit(50.5, 150).pts], [51, 145]);
t("displayed 51.4% rounds to 51 and is 5 off", [Math.round(51.4), SI.scoreSplit(51.4, 150).pts], [51, 145]);
t("displayed 51.5% rounds to 52 and uses the 52/48 row", [Math.round(51.5), SI.scoreSplit(51.5, 150).pts], [52, 129]);
t("displayed 49.6% rounds to 50 and stays full", [Math.round(49.6), SI.scoreSplit(49.6, 150).pts], [50, 150]);
t("displayed 49.4% rounds to 49 and is 5 off", [Math.round(49.4), SI.scoreSplit(49.4, 150).pts], [49, 145]);
t("displayed 48.6% rounds to 49 and is 5 off", [Math.round(48.6), SI.scoreSplit(48.6, 150).pts], [49, 145]);
t("displayed 48.4% rounds to 48 and uses the 52/48 row", [Math.round(48.4), SI.scoreSplit(48.4, 150).pts], [48, 129]);
t("zero points at 8 off", SI.scoreSplit(58, 150).pts, 0);
t("zero points at 42/58", SI.scoreSplit(42, 150).pts, 0);
t("a line that misses the shape scores 0", SI.scoreCut(SI.SHAPES[0], [-20, 0], [-20, 5], 150).pts, 0);

function findShownCut(poly, shown) {
  let best = null;
  for (let ang = 0; ang < 180; ang += 1) {
    const r = ang * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r);
    for (let s = -4; s <= 4; s += 0.02) {
      const a = [3.2 - dy * s - dx * 6, 2.8 + dx * s - dy * 6];
      const b = [a[0] + dx * 12, a[1] + dy * 12];
      const sp = SI.splitOf(poly, a, b);
      if (!sp) continue;
      const r1 = Math.round(sp.p1);
      if (r1 === shown || r1 === 100 - shown) {
        const err = Math.abs(sp.p1 - shown);
        if (!best || err < best.err) best = { a, b, p1: sp.p1, shown: r1, err };
      }
    }
  }
  return best;
}
SI.SHAPES.forEach((poly, i) => {
  [50, 51, 52, 53, 57, 58].forEach(shown => {
    const found = findShownCut(poly, shown);
    ok("shape " + (i + 1) + " can show " + shown + "/" + (100 - shown), !!found);
    if (!found) return;
    const cut = SI.scoreCut(poly, found.a, found.b, SI.PTS[i]);
    const displayed = Math.round(cut.p1);
    const exp = SI.scoreSplit(displayed, SI.PTS[i]).pts;
    t("shape " + (i + 1) + " displayed " + displayed + "/" + (100 - displayed) + " awards the table points", [displayed === found.shown, cut.pts, cut.pts === exp], [true, exp, true]);
    if (Math.abs(displayed - 50) === 0) ok("shape " + (i + 1) + " displayed " + displayed + " is full points", cut.pts === SI.PTS[i] && cut.ok === true);
    else if (Math.abs(displayed - 50) === 1) ok("shape " + (i + 1) + " displayed " + displayed + " is 5 off full", cut.pts === SI.PTS[i] - 5 && cut.ok === "partial");
    else if (Math.abs(displayed - 50) >= 8) ok("shape " + (i + 1) + " displayed " + displayed + " is zero", cut.pts === 0);
    else ok("shape " + (i + 1) + " displayed " + displayed + " is reduced", cut.pts > 0 && cut.pts < SI.PTS[i]);
  });
});

const src = fs.readFileSync(path.join(root, "slice-it.js"), "utf8");
ok("pointerup handler does not call confirm or score", /const onUp = e => \{[\s\S]*?drag = null;[\s\S]*?paint\(\); confirmBtnState\(\);/.test(src) && !/const onUp = e => \{[\s\S]*?confirm\(\)/.test(src));
ok("Confirm is a button, and pointerup is documented as never scoring", /si-confirm/.test(src) && /Releasing a finger or mouse keeps the line adjustable. It never scores./.test(src));
ok("Slice It never creates a Skip button", !/tr\("Skip"\)|skipBtn|class: \"btn skip-btn\"|\"btn skip-btn\"/.test(src) && !/append\(sk\)/.test(src));
ok("after Confirm, the Confirm button is removed before Next", /si-confirm, \.skip-btn/.test(src) && /btn\.remove\(\)/.test(src));
ok("directions card comes before round 1", /directionsScreen\(\);/.test(src) && /si-directions/.test(src) && /Start →/.test(src));
ok("unconfirmed cut is a dotted line with no endpoint circles", /"stroke-dasharray": locked \? "" : "3 2"/.test(src) && /stroke: locked \? "#1a1033" : "#f43f5e"/.test(src) && !/svgEl\("circle"/.test(src));
ok("endpoint and line drag stay wired without visible circles", /if \(da <= 0\.7\) \{ drag = "a"; return; \}/.test(src) && /if \(db <= 0\.7\) \{ drag = "b"; return; \}/.test(src) && /distToSeg\(p, a, b\) <= 0\.55/.test(src));
ok("pointerUpKeepsOpen stays true until Confirm", SI.pointerUpKeepsOpen({ confirmed: false }) && !SI.pointerUpKeepsOpen({ confirmed: true }));
ok("index.html loads slice-it.js at dec28a", /slice-it\.js\?v=snap1a/.test(fs.readFileSync(path.join(root, "index.html"), "utf8")) && !/slice-it\.js\?v=dec20f/.test(fs.readFileSync(path.join(root, "index.html"), "utf8")));
ok("admin.html loads slice-it.js at dec28a", /slice-it\.js\?v=snap1a/.test(fs.readFileSync(path.join(root, "admin.html"), "utf8")) && !/slice-it\.js\?v=dec20f/.test(fs.readFileSync(path.join(root, "admin.html"), "utf8")));
ok("zero-point message says only 50/50 is full points", /Too uneven for points\. Full points need a 50\/50 split\./.test(src) && !/Full points need a split of 50\/50 or 51\/49/.test(src) && !/within 2% of 50/.test(src));
ok("Spanish zero-point message says only 50/50 is full points", /Too uneven for points\. Full points need a 50\/50 split\.": "Demasiado desigual para sumar puntos\. Los puntos completos piden un corte de 50\/50\./.test(fs.readFileSync(path.join(root, "i18n.js"), "utf8")) && !/50\/50 or 51\/49/.test(fs.readFileSync(path.join(root, "i18n.js"), "utf8")));
ok("score uses the rounded displayed percentage", /const shown = Math\.round\(p1\);/.test(src) && /const dev = Math\.abs\(shown - 50\);/.test(src));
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
