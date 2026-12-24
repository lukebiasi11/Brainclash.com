/* Every section and sub-game has a How to play card in English and Spanish.
   Returning players must still see it: catIntro no longer skips via introSeen.
   Word Bridge uses the SUN / FLOWER / POT example, never a Dec 24 live answer.
   node tools/directions.test.js */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const app = read("app.js"), i18n = read("i18n.js"), index = read("index.html"), css = read("style.css");
const I18N = require("../i18n.js");
const ES = I18N.ES;

t("catIntro never skips a seen intro", /function catIntro\(i, start\) \{[\s\S]*introCard\(i, type, "always", go\);/.test(app) && !/introSeen\(type\)\) \{ tapShield/.test(app));
t("How to play is the card title", /intro1__tag" \}, tr\("How to play"\)/.test(app) && ES["How to play"] === "Cómo jugar");
t("Word Bridge example is SUN FLOWER POT", /SUN/.test(app) && /FLOWER/.test(app) && /POT/.test(app) && /SUNFLOWER/.test(app) && /FLOWERPOT/.test(app));
t("Word Bridge example does not reuse Dec 24 live answers", (() => {
  const block = app.slice(app.indexOf('data-example": "bridge"'), app.indexOf('data-example": "flip"'));
  return !/\b(PAPER|BOARD|BACK|DOWN|CASE|BELL|FISH|YARD|BOW)\b/.test(block);
})());
t("every Word Nerd mode has an example", ["bridge", "flip", "conn", "odd", "anag"].every(id => app.includes('data-example": "' + id + '"')));

const need = [
  "How to play",
  "One word finishes the first word and starts the second.",
  "Type the one word that finishes the first word and starts the second.",
  "SUN + FLOWER = SUNFLOWER. FLOWER + POT = FLOWERPOT.",
  "Six puzzles, 75 seconds. First 4 are 150 points. Last 2 are 200.",
  "Read the hint. Tap the letters to spell the word.",
  "Hint: a citrus fruit. Letters: N M O L E. Answer: LEMON.",
  "Tap 3 words that belong together, then Submit.",
  "RED, BLUE, GREEN are one group: colors.",
  "Four words appear. Tap the one that does not belong.",
  "APPLE, PEAR, CARROT, BANANA. Carrot does not belong.",
  "Make as many 3–6 letter words as you can from the six letters.",
  "Letters PLANET can make PLAN, LANE, and PLANET.",
  "Spin the globe. Put the ✛ on your guess, then tap Lock in.",
  "Drag the picture cards into time order, earliest first.",
  "Worth 250, then 350, then 400 points.",
  "45 seconds per question.",
  "Peek, then match all 8 pairs.",
  "Tap two cards at a time to find a pair.",
  "Tap the blue circles before they vanish. Red ones are decoys.",
  "This game is in English."
];
const missingEn = need.filter(s => !app.includes(s) && s !== "How to play");
t("English directions copy is in app.js", missingEn.length === 0, missingEn.join(" | "));
const missingEs = need.filter(s => !Object.prototype.hasOwnProperty.call(ES, s));
t("every directions string has Spanish", missingEs.length === 0, missingEs.join(" | "));
t("Spanish Word Bridge copy says the game is in English", ES["This game is in English."] === "Este juego es en inglés.");
t("Spanish How to play is Cómo jugar", ES["How to play"] === "Cómo jugar");

const cardsStart = app.indexOf("const INTRO_CARDS");
const cards = new Function(app.slice(cardsStart, app.indexOf("\n};", cardsStart) + 3).replace("const INTRO_CARDS = ", "return "))();
const types = ["world", "history", "sports", "word:flip", "word:bridge", "word:conn", "word:odd", "word:anag", "think:memory", "think:city", "think:tap", "think:eagle", "think:path", "think:puzzles"];
t("14 section cards exist", types.every(k => cards[k] && cards[k].tag === "How to play" && cards[k].rule));
t("card rules have Spanish", types.every(k => ES[cards[k].rule]));

t("Think Fast Memory Match and Reaction Tap keep their own How to play cards", /function memoryDirectionsCard/.test(app) && /function reactionDirectionsCard/.test(app) && /How to play/.test(app.slice(app.indexOf("function memoryDirectionsCard"), app.indexOf("function memoryDirectionsCard") + 800)));
t("Slice It, Crowd Guess, and Rule Breaker still open on How to play", /How to play/.test(read("slice-it.js")) && /How to play/.test(read("crowd-guess.js")) && /directionsCard\(\)/.test(app));
t("howto CSS is present", /\.howto-card\{/.test(css) && /\.howto-line\{/.test(css) && /\.howto-example\{/.test(css));
t("cache keys bumped for the directions fix", index.includes("app.js?v=dec24i") && index.includes("i18n.js?v=dec24f") && index.includes("style.css?v=dec24h") && !index.includes("app.js?v=dec24e"));
t("Dec 24 live answers stay locked", /wordBridge":17/.test(read("content.js")) && /PAPER, BOARD, FISH, DOWN, YARD, BOW/.test(read("content.js")));
t("Word Bridge timer is 75 seconds everywhere it is shown", /WG_SECS = \{ flip: 60, bridge: 75,/.test(app) && /Timer\(WG_SECS\.bridge/.test(app) && /6 puzzles · 75 seconds/.test(app) && /Finish the first word, start the second · 75s/.test(app) && ES["6 puzzles · 75 seconds"] === "6 acertijos · 75 segundos" && ES["Finish the first word, start the second · 75s"] === "Termina la primera palabra, empieza la segunda · 75 s");

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all passed");
