// Spanish content added for Dec 7 QA (PR B): every item that played Oct 23 – Dec 7 now has Spanish, and merging
// into the English item changes only text: keys, answer indexes, coordinates, years and images are untouched.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "content.js"), "utf8"), { window: win });
vm.runInNewContext(fs.readFileSync(path.join(root, "content.es.js"), "utf8"), { window: win });
const src = fs.readFileSync(path.join(root, "app.js"), "utf8");
const i0 = src.indexOf("function esMerge(en, es)"), i1 = src.indexOf("function esLocalize(set)");
const ctx = {}; vm.runInNewContext(src.slice(i0, i1) + "\nthis.esMerge = esMerge;", ctx);
const C = win.CONTENT, E = win.CONTENT_ES, M = ctx.esMerge;
const TEXT = new Set(["q", "prompt", "explain", "theme", "name", "options", "right", "round", "unit"]);
// walk: same keys and same non-text values; strings under text keys may differ; arrays never shrink
function same(en, es, key, p, bad) {
  if (typeof en === "string") { if (!TEXT.has(key) && !/^\[|\.(answers|aliases|wrong|events|clues|left|items|matchup|words|why|a)\b/.test(p) && es !== en) bad.push(p + " changed " + JSON.stringify(en) + " -> " + JSON.stringify(es)); return; }
  if (Array.isArray(en)) { if (!Array.isArray(es) || es.length < en.length) { bad.push(p + " array shrank"); return; } en.forEach((x, i) => same(x, es[i], key, p + "[" + i + "]", bad)); return; }
  if (en && typeof en === "object") { for (const k of Object.keys(en)) same(en[k], es && es[k], k, p + "." + k, bad); return; }
  if (es !== en) bad.push(p + " value changed " + JSON.stringify(en) + " -> " + JSON.stringify(es));
}
const ADDED = { worldRush: [0, 1, 2, 3, 13, 14, 15, 16, 17, 32, 40, 41, 42, 44, 50, 53, 57], history: [0, 1, 2, 3, 13, 14, 15, 16, 17, 32, 40, 41, 42, 44],
  sports: [0, 1, 2, 3, 13, 14, 15, 16, 17, 32, 40, 41, 42, 44], thinkFast: [0, 1, 2, 3, 4, 5, 6, 7, 8, 20, 21, 22, 24, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 41, 54] };
for (const k of Object.keys(ADDED)) for (const i of ADDED[k]) {
  t(E[k][i] != null, k + " " + i + " has Spanish");
  const merged = M(C[k][i], E[k][i]), bad = [];
  same(C[k][i], merged, "", k + "[" + i + "]", bad);
  t(bad.length === 0, bad.slice(0, 3).join(" | "));
  t(JSON.stringify(merged) !== JSON.stringify(C[k][i]), k + " " + i + " differs from English");
}
// English answers are still accepted: every English answer / alias / wrong entry is still in the merged list.
for (const k of ["sports", "thinkFast"]) for (const i of ADDED[k]) {
  const en = C[k][i], es = M(en, E[k][i]);
  en.forEach((q, n) => ["answers", "aliases", "wrong"].forEach(f => { if (q[f]) t(q[f].every((a, j) => es[n][f][j] === a), k + " " + i + " Q" + (n + 1) + " English " + f + " kept"); }));
}
// Spanish spot checks (the strings Tester saw in English).
t(M(C.worldRush[40], E.worldRush[40]).pins[0].name === "Lisboa, Portugal", "Lisboa");
t(M(C.worldRush[40], E.worldRush[40]).mc.options[1] === "Inglaterra", "Inglaterra");
t(M(C.worldRush[50], E.worldRush[50]).pins[0].name === "Lago del Cráter, Oregón, EE. UU.", "Crater Lake");
t(M(C.history[40], E.history[40]).r1.theme === "Exploradores y descubrimientos", "TW theme");
t(M(C.history[40], E.history[40]).r2.events[1][1].startsWith("Yorktown:"), "TW card");
t(M(C.thinkFast[19], E.thinkFast[19])[0].answers.includes("seis"), "existing Spanish untouched");
// No Spanish text left English for the days that already played (prose fields only).
const used = [0, 1, 2, 3, 13, 14, 15, 16, 17, 32, 40, 41, 42, 44];
used.forEach(i => { const m = M(C.history[i], E.history[i]); t(m.r1.theme !== C.history[i].r1.theme && m.r2.theme !== C.history[i].r2.theme, "history " + i + " themes translated"); });
console.log(fail ? "FAILED " + fail : "all " + pass + " passed");
process.exit(fail ? 1 : 0);
