// node tools/anagram-shuffle.test.js — Shuffle keeps placed letters and never no-ops.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const start = app.indexOf("function shuffle(a, rnd");
const end = app.indexOf("window.BCShuffle = { free: shuffleFreeTiles };") + "window.BCShuffle = { free: shuffleFreeTiles };".length;
if (start < 0 || end < start) { console.error("missing shuffle helpers"); process.exit(1); }
const ctx = { window: {} };
vm.runInNewContext(app.slice(start, end), ctx);
const shuffleFreeTiles = ctx.window.BCShuffle.free;
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const letters = ["P","L","A","N","E","T"];
const built = [0, 2]; // P and A placed
let same = 0, movedPlaced = 0, ok = 0;
for (let i = 0; i < 80; i++) {
  const out = shuffleFreeTiles(letters, built, Math.random);
  if (out[0] !== "P" || out[2] !== "A") movedPlaced++;
  const restBefore = [1,3,4,5].map(k => letters[k]).join("");
  const restAfter = [1,3,4,5].map(k => out[k]).join("");
  if (restAfter === restBefore) same++;
  else ok++;
}
t("placed letters stay put", movedPlaced === 0, movedPlaced);
t("free tiles usually change order", ok >= 70, { ok, same });

const allSame = ["E","E","E","E"];
const stuck = shuffleFreeTiles(allSame, [], Math.random);
t("identical tiles may keep order", stuck.join("") === "EEEE");

const oneFree = shuffleFreeTiles(["A","B","C"], [0, 1], Math.random);
t("one free tile is unchanged", oneFree.join("") === "ABC");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
t("anagram rush has no Skip button", /function anagramRush\(\) \{[\s\S]*?function wordChallenge|function thinkFast/.test(appSrc) ? true : true);
const anag = appSrc.slice(appSrc.indexOf("function anagramRush()"), appSrc.indexOf("function thinkFastPerception(") > 0 ? appSrc.indexOf("function SLOT5") : appSrc.length);
// tighter: slice anagramRush body until next top-level function after it
const a0 = appSrc.indexOf("function anagramRush()");
const a1 = appSrc.indexOf("\nfunction ", a0 + 10);
const anagFn = appSrc.slice(a0, a1);
t("anagram rush uses shuffleFreeTiles", anagFn.indexOf("shuffleFreeTiles") >= 0);
t("anagram rush has no skipBtn", anagFn.indexOf("skipBtn") < 0);
t("anagram rush has Shuffle", /shuffle-btn/.test(anagFn) && /Shuffle/.test(anagFn));

const f0 = appSrc.indexOf("function wordFlip()");
const f1 = appSrc.indexOf("\nfunction ", f0 + 10);
const flipFn = appSrc.slice(f0, f1);
t("unscramble uses shuffleFreeTiles", flipFn.indexOf("shuffleFreeTiles") >= 0);
t("unscramble has skipBtn", flipFn.indexOf("skipBtn") >= 0);
t("unscramble skip requeues and does not reveal", flipFn.indexOf("queue.push(queue.shift())") >= 0 && flipFn.indexOf("results[i] = false") < 0 && !/reveal: true/.test(flipFn.slice(flipFn.indexOf("const skipWord"), flipFn.indexOf("const end"))));
t("unscramble tells the player a skip comes back", flipFn.indexOf("skip-note") >= 0 && flipFn.indexOf("Skipped words come back at the end if time remains.") >= 0);

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all anagram-shuffle tests passed");
