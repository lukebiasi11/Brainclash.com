// node tools/unscramble-skip.test.js — Unscramble Skip is a mid-screen miss, not a requeue.
const fs = require("fs");
const path = require("path");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const i18n = fs.readFileSync(path.join(__dirname, "..", "i18n.js"), "utf8");
const f0 = app.indexOf("function wordFlip()");
const f1 = app.indexOf("\nfunction ", f0 + 10);
if (f0 < 0 || f1 < 0) { console.error("missing wordFlip"); process.exit(1); }
const flipFn = app.slice(f0, f1);
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

t("skip button is present", flipFn.indexOf("skipBtn") >= 0 && flipFn.indexOf("flip-skip-row") >= 0);
t("skip locked while busy or over", /if \(over \|\| busy\) return/.test(flipFn));
t("skip marks the current word as a miss", flipFn.indexOf("results[i] = false") >= 0);
t("skip awards 0 points", /answerBanner\(body, \{ ok: false, answer: w, skipped: true, reveal: true, quiet: true, pts: 0 \}\)/.test(flipFn));
t("skip does not add to total", !/total \+= .*skip|skip.*total \+=/.test(flipFn));
const skipOnly = flipFn.slice(flipFn.indexOf("const skipWord"), flipFn.indexOf("const end"));
t("skip does not stop or reset the timer", skipOnly.indexOf("timer") < 0);
t("skipped words do not come back", flipFn.indexOf("queue.push(queue.shift())") < 0);
t("skip advances after a short hold", /setTimeout\(\(\) => \{[\s\S]*advance\(\);/.test(flipFn.slice(flipFn.indexOf("const skipWord"))));
t("end removes the skip row", flipFn.indexOf("skipRow.remove()") >= 0);
t("EN and ES already have Skip / Skipped.", /"Skip": "Saltar"/.test(i18n) && /"Skipped\.": "Saltada\."/.test(i18n));

const a0 = app.indexOf("function anagramRush()");
const a1 = app.indexOf("\nfunction ", a0 + 10);
const anagFn = app.slice(a0, a1);
t("anagram rush still has no skipBtn", anagFn.indexOf("skipBtn") < 0);
t("word bridge still requeues on skip", /function wordBridge\(\) \{[\s\S]*queue\.push\(queue\.shift\(\)\)/.test(app));
t("imposter skip is a miss", /function oddOneOut\(\) \{[\s\S]*skipBtn\(\(\) => pickIt\(-1\)\)/.test(app));
t("clusters skip ends the game", /function connections\(\) \{[\s\S]*skipBtn\(\(\) => end\(\)\)/.test(app));

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all unscramble-skip tests passed");
