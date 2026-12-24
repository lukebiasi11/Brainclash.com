/* Actual word-bridge checker from app.js. Extra answers are exact after the
   existing case/space normalization, plus that puzzle's own left+answer and answer+right compounds. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw Error("missing " + a); return src.slice(i, j); };
const code = cut("const norm = ", "\n") + "\n" + cut("function bridgeDict(", "function wordBridge");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "answers.js"), "utf8"), ctx);
ctx.window.Answers = ctx.Answers;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "anagrams.js"), "utf8"), ctx);
ctx.window.ANAGRAM_SETS = ctx.ANAGRAM_SETS;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "content.js"), "utf8"), ctx);
ctx.window.CONTENT = ctx.CONTENT;
vm.runInNewContext(code + "\nthis.bridgeHit = bridgeHit; this.bridgeExact = bridgeExact; this.bridgeDict = bridgeDict; this.bridgeShown = bridgeShown;", ctx);
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };
const rain = ["RAIN", "BOX", "CHECK", "DROP"];
const single = ["HOT", "HOUSE", "DOG"];
function check(puzzle, input, exp) {
  t(ctx.bridgeHit(puzzle, input) === exp, (exp ? "accept " : "reject ") + JSON.stringify(input));
}
["check", "CHECK", "Check", " check ", "rain check", "raincheck", "checkbox", "check box", "CHECK BOX"].forEach(s => check(rain, s, true));
["drop", "DROP", "Drop", "raindrop", "rain drop", "drop box", "dropbox", "DROP BOX"].forEach(s => check(rain, s, true));
["paper", "sand", "box", "rain box", "rain", "checkdrop", "hotdog"].forEach(s => check(rain, s, false));
["dog", "DOG", " dog "].forEach(s => check(single, s, true));
["hotdog", "doghouse", "hot dog", "house"].forEach(s => check(single, s, false));

// 2026-12-09 Word Bridge: puzzle 2 is CHAIN ? MILL -> SAW (chainsaw, sawmill), position 2 of 6 = 150 pts.
(() => {
  const fs2 = require("fs"), vm2 = require("vm");
  const w = {}; vm2.runInNewContext(fs2.readFileSync(path.join(__dirname, "..", "content.js"), "utf8"), { window: w });
  const day = w.CONTENT.wordBridge[15];
  t(JSON.stringify(day[1]) === JSON.stringify(["CHAIN", "MILL", "SAW"]), "dec9 word bridge puzzle 2 is CHAIN / MILL / SAW");
  t(JSON.stringify(day[0]) === JSON.stringify(["BUMBLE", "HIVE", "BEE"]), "dec9 word bridge puzzle 1 unchanged");
  ["saw", "SAW", " saw "].forEach(x => t(ctx.bridgeHit(day[1], x) === true, "dec9 chainsaw/sawmill accepts " + x));
  ["mill", "chain", "mail", "man"].forEach(x => t(ctx.bridgeHit(day[1], x) === false, "dec9 chainsaw/sawmill rejects " + x));
})();
// Close spelling of the missing word is accepted; a different real word is not.
t(ctx.bridgeHit(rain, "chek") === true, "close spelling chek accepted for check");
t(ctx.bridgeHit(rain, "chcek") === true, "transposed chcek accepted for check");
t(ctx.bridgeHit(rain, "cheek") === false, "different word cheek is not accepted for check");
t(ctx.bridgeHit(["SUN", "HOUSE", "LIGHT"], "night") === false, "different word night is not accepted for light");
t(ctx.bridgeHit(single, "dgo") === false, "short word dog stays exact");
t(ctx.bridgeHit(["CHAIN", "MILL", "SAW"], "sawmill") === false, "compound side mill is not a typo of saw");
// 2026-12-24 Word Bridge: KEY ? GAME accepts BOARD and WORD.
(() => {
  const fs2 = require("fs"), vm2 = require("vm");
  const w = {}; vm2.runInNewContext(fs2.readFileSync(path.join(__dirname, "..", "content.js"), "utf8"), { window: w });
  const day = w.CONTENT.wordBridge[17];
  t(JSON.stringify(day[1]) === JSON.stringify(["KEY", "GAME", "BOARD", "WORD"]), "dec24 word bridge puzzle 2 is KEY / GAME / BOARD / WORD");
  ["board", "BOARD", " board ", "bord"].forEach(x => t(ctx.bridgeHit(day[1], x) === true, "dec24 keyboard/board game accepts " + x));
  ["word", "WORD", " Word ", "wrod"].forEach(x => t(ctx.bridgeHit(day[1], x) === true, "dec24 keyword/word game accepts " + x));
  ["fish", "key", "game", "paper", "bored"].forEach(x => t(ctx.bridgeHit(day[1], x) === false, "dec24 key/game rejects " + x));
  t(ctx.bridgeExact(day[1], "BOARD") === true && ctx.bridgeExact(day[1], "WORD") === true, "dec24 BOARD and WORD are exact matches");
  t(ctx.bridgeShown(day[1], "wrod") === "WORD", "dec24 close spelling of WORD reveals WORD");
  t(ctx.bridgeShown(day[1], "bord") === "BOARD", "dec24 close spelling of BOARD still reveals BOARD");
})();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
