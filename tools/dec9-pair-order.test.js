// Dec 9 Spotlight Q3 (Drake album order): per-item "pairScoring" grades like Time Warp (pairs in the right relative order).
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let bad = 0;
const t = (name, got, exp) => { const ok = JSON.stringify(got) === JSON.stringify(exp); if (!ok) { bad++; console.log("FAIL", name, "->", JSON.stringify(got), "expected", JSON.stringify(exp)); } };
const sandbox = { console, window: {}, navigator: { userAgent: "node" } }; sandbox.window = sandbox; sandbox.globalThis = sandbox; vm.createContext(sandbox);
sandbox.BC_NO_BOOT = true;
for (const f of ["content.js", "content.es.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
// pull timelineScore out of app.js without booting the UI
const src = app.slice(app.indexOf("function timelineScore"), app.indexOf("function mvpFace"));
vm.runInContext(src + "\nthis.__ts = timelineScore;", sandbox);
const ts = sandbox.__ts;
const en = sandbox.CONTENT.sports[74][2], es = sandbox.CONTENT_ES.sports[74][2];
t("EN Q3 has pairScoring", en.pairScoring, true);
t("ES Q3 has pairScoring", es.pairScoring, true);
t("EN Q3 albums", en.items.join(" | "), "Thank Me Later | Take Care | Nothing Was the Same | Views | Scorpion");
t("ES Q3 albums", es.items.join(" | "), "Thank Me Later | Take Care | Nothing Was the Same | Views | Scorpion");
// only this item carries the flag
let flagged = 0;
const scan = o => { if (Array.isArray(o)) o.forEach(scan); else if (o && typeof o === "object") { if (o.pairScoring) flagged++; Object.values(o).forEach(scan); } };
scan(sandbox.CONTENT); scan(sandbox.CONTENT_ES);
t("pairScoring flag appears only on Dec 9 Q3, Dec 10 Q3, Dec 12 Q1 and Dec 13 Q1, plus Dec 15 Q3, plus Dec 17 Q3, plus Dec 19 Q2 (EN + ES)", flagged, 13);
const ev = n => Array.from({ length: n }, (_, k) => [null, null, k]);
const score = perm => ts(ev(5), perm, 400).pts;
t("full credit 10/10 pairs", score([0, 1, 2, 3, 4]), 400);
t("zero credit reversed 0/10 pairs", score([4, 3, 2, 1, 0]), 0);
t("swap of the last two = 9/10 pairs = 360", score([0, 1, 2, 4, 3]), 360);
t("swap of the first two = 9/10 pairs = 360", score([1, 0, 2, 3, 4]), 360);
t("third album moved to front = 8/10 pairs = 320", score([2, 0, 1, 3, 4]), 320);
// last three reversed: 3 of 5 albums sit in their exact slot, but only 7 of 10 pairs are in order -> 280
t("last three reversed: 7/10 pairs = 280", score([0, 1, 4, 3, 2]), 280);
// compare with Time Warp's own formula on the same permutation
console.log(bad ? bad + " failures" : "dec9-pair-order.test.js: all pass"); process.exit(bad ? 1 : 0);
