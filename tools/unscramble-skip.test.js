// node tools/unscramble-skip.test.js — Word Nerd Skip requeues. It does not reveal or score a miss.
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
t("skip locked while busy, over, or already skipping", /if \(over \|\| busy \|\| skipLock\) return/.test(flipFn));
t("skip does not mark the current word as a miss", flipFn.indexOf("results[i] = false") < 0);
t("skip does not reveal the word", !/answer: w, skipped: true, reveal: true/.test(flipFn));
t("skip does not add to total", !/total \+= .*skip|skip.*total \+=/.test(flipFn));
const skipOnly = flipFn.slice(flipFn.indexOf("const skipWord"), flipFn.indexOf("const end"));
t("skip does not stop or reset the timer", skipOnly.indexOf("timer") < 0);
t("skipped words come back", flipFn.indexOf("queue.push(queue.shift())") >= 0);
t("skip note is the words sentence", flipFn.indexOf('tr("Skipped words come back at the end if time remains.")') >= 0);
t("end removes the skip row", flipFn.indexOf("skipRow.remove()") >= 0);
t("EN and ES already have Skip / Skipped.", /"Skip": "Saltar"/.test(i18n) && /"Skipped\.": "Saltada\."/.test(i18n));
t("EN and ES say skipped words come back", /"Skipped words come back at the end if time remains\.": "Las palabras saltadas vuelven al final si queda tiempo\."/.test(i18n));

const a0 = app.indexOf("function anagramRush()");
const a1 = app.indexOf("\nfunction ", a0 + 10);
const anagFn = app.slice(a0, a1);
t("anagram rush still has no skipBtn", anagFn.indexOf("skipBtn") < 0);
t("word bridge still requeues on skip", /function wordBridge\(\) \{[\s\S]*queue\.push\(queue\.shift\(\)\)/.test(app));
t("word bridge still tells the player", /function wordBridge\(\) \{[\s\S]*Skipped puzzles come back at the end if time remains\./.test(app));
const oddFn = app.slice(app.indexOf("function oddOneOut()"), app.indexOf("\nfunction anagramRush()"));
t("imposter skip requeues and does not reveal", oddFn.indexOf("queue.push(queue.shift())") >= 0 && oddFn.indexOf("pickIt(-1)") < 0 && !/skipped: true/.test(oddFn));
t("imposter tells the player", oddFn.indexOf('tr("Skipped puzzles come back at the end if time remains.")') >= 0);
t("imposter wrong guess still reveals and leaves the queue", /showOdd\(k, ok\)/.test(oddFn) && oddFn.indexOf("queue.shift()") >= 0);
const connFn = app.slice(app.indexOf("function connections()"), app.indexOf("\nfunction oddOneOut()"));
t("clusters has no Skip button (Luke, Dec 20, 2026)", connFn.indexOf("skipBtn") < 0 && !/>skip-btn/.test(connFn));
t("clusters skip note is gone with the Skip button", connFn.indexOf("Unsolved groups stay on the board while time remains.") < 0 && connFn.indexOf("skip-note") < 0 && connFn.indexOf("skipNote") < 0);
t("clusters keeps Submit, Deselect and Shuffle", connFn.indexOf('id: "csub"') >= 0 && connFn.indexOf('tr(" Deselect")') >= 0 && connFn.indexOf('" " + tr("Shuffle")') >= 0);
t("clusters three wrong guesses still end the round", connFn.indexOf("if (mistakes >= 3) return end()") >= 0);


if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all unscramble-skip tests passed");
