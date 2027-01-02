/* Every section and sub-game has a How to play card in English and Spanish.
   Returning players must still see it: catIntro no longer skips via introSeen.
   Word Bridge uses the SUN / FLOWER / POT example, never a Dec 24 live answer.
   Memory Match tells the player the board is pairs of items to click and match.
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
t("Unscramble example is a mini in-game snapshot of LEMON", /data-example": "flip"/.test(app) && /class: "howto-flip"/.test(app) && /class: "hint"/.test(app) && /class: "tiles"/.test(app) && /class: "slots right"/.test(app) && /\["M", "O", "L", "N", "E"\]/.test(app) && /"LEMON"/.test(app) && /"LIMÓN"/.test(app) && /\.howto-flip\{/.test(css));

const need = [
  "How to play",
  "One word finishes the first word and starts the second.",
  "Type the one word that finishes the first word and starts the second.",
  "SUN + FLOWER = SUNFLOWER. FLOWER + POT = FLOWERPOT.",
  "You get 6 puzzles and 75 seconds. The first 4 are 150 points. The last 2 are 200.",
  "Read the hint, then tap the letters in order to spell the word.",
  "A citrus fruit",
  "Tap 3 words that belong together, then tap Submit.",
  "Tap {0} words that belong together, then tap Submit.",
  "Find all {0} groups of {1}. The groups are worth {2} points.",
  "RED, BLUE, GREEN are one group: colors.",
  "Four words appear. Tap the one word that does not belong.",
  "APPLE, PEAR, CARROT, BANANA. Carrot does not belong.",
  "Tap letters to make as many 3–6 letter words as you can, then Submit.",
  "Letters PLANET can make PLAN, LANE, and PLANET.",
  "Spin the globe until the crosshair sits on your guess, then tap Lock in.",
  "Drag the 5 picture cards into time order.",
  "Put the earliest event first and the latest event last.",
  "Tap one choice, match pairs, tap every correct choice, reveal clues, or drag items into order.",
  "The questions are worth 250, then 350, then 400 points.",
  "Matching and ordering give partial credit. You have 45 seconds per question.",
  "The board hides 8 pairs of matching items, face down.",
  "Click or tap two cards. If they show the same item, they stay face up. If they do not match, they flip back.",
  "Match every pair and clear the board before 60 seconds run out.",
  "Blue circles pop up and shrink. Tap each blue circle before it vanishes.",
  "This game is in English."
];
const missingEn = need.filter(s => !app.includes(s) && s !== "How to play");
t("English directions copy is in app.js", missingEn.length === 0, missingEn.join(" | "));
const missingEs = need.filter(s => !Object.prototype.hasOwnProperty.call(ES, s));
t("every directions string has Spanish", missingEs.length === 0, missingEs.join(" | "));
t("Spanish Word Bridge copy says the game is in English", ES["This game is in English."] === "Este juego es en inglés.");
t("Spanish How to play is Cómo jugar", ES["How to play"] === "Cómo jugar");
t("Spanish Memory Match copy says the board is pairs to match", /parejas de objetos iguales/.test(ES["The board hides 8 pairs of matching items, face down."] || "") && /Toca dos cartas/.test(ES["Click or tap two cards. If they show the same item, they stay face up. If they do not match, they flip back."] || ""));

const cardsStart = app.indexOf("const INTRO_CARDS");
const cards = new Function(app.slice(cardsStart, app.indexOf("\n};", cardsStart) + 3).replace("const INTRO_CARDS = ", "return "))();
const types = ["world", "history", "sports", "word:flip", "word:bridge", "word:conn", "word:odd", "word:anag", "think:memory", "think:city", "think:tap", "think:eagle", "think:path", "think:puzzles"];
t("14 section cards exist", types.every(k => cards[k] && cards[k].tag === "How to play" && cards[k].rule));
t("card rules have Spanish", types.every(k => ES[cards[k].rule]));

t("Think Fast Memory Match and Reaction Tap keep their own How to play cards", /function memoryDirectionsCard/.test(app) && /function reactionDirectionsCard/.test(app) && /How to play/.test(app.slice(app.indexOf("function memoryDirectionsCard"), app.indexOf("function memoryDirectionsCard") + 800)));
t("Memory Match directions name the pairs and the two-card tap", /function memoryHowtoLines/.test(app) && /The board hides 8 pairs of matching items/.test(app) && /memoryHowtoLines\(session && session\.key\)/.test(app.slice(app.indexOf("function memoryDirectionsCard"))));
t("Slice It, Crowd Guess, and Rule Breaker still open on How to play", /How to play/.test(read("slice-it.js")) && /How to play/.test(read("crowd-guess.js")) && /directionsCard\(\)/.test(app));
t("howto CSS is present and larger than the old 15px lines", /\.howto-card\{/.test(css) && /\.howto-line\{/.test(css) && /\.howto-example\{/.test(css) && /\.howto-line\{[^}]*font-size:19px/.test(css) && /\.howto-card \.intro1__tag\{[^}]*clamp\(28px/.test(css));
t("short screens no longer shrink How to play lines to 14px", !/@media \(max-height:700px\)\{\.howto-line\{font-size:14px/.test(css));
t("cache keys bumped for the larger directions cards", index.includes("app.js?v=snap1b") && index.includes("i18n.js?v=snap1b") && index.includes("style.css?v=snap1b") && index.includes("slice-it.js?v=snap1b") && index.includes("crowd-guess.js?v=snap1b") && index.includes("content.js?v=jan02c") && index.includes("reserve.js?v=dec25o") && !index.includes("app.js?v=dec25f"));
t("Word Nerd and Think Fast examples are mini snapshots", /howto-flip/.test(app) && /function thinkExample/.test(app) && /thinkExample\("memory"\)/.test(app) && /thinkExample\("path"\)/.test(app) && /thinkExample\("tap"\)/.test(app) && /thinkExample\("city"\)/.test(app) && /PLAN \+10/.test(app));
t("World Rush directions have no picture example", !/data-example": "world"/.test(app) && !/function worldExample/.test(app) && !/function mountHowtoGlobe/.test(app));
t("Time Warp and Spotlight directions have picture examples", /data-example": "history"/.test(app) && /data-example": "sports"/.test(app) && /Lock in order/.test(app));
t("tall examples collapse behind Tap to see an example", /Tap to see an example/.test(app) && /function foldExample/.test(app) && ES["Tap to see an example"] === "Toca para ver un ejemplo");
t("Slice It fold is not clipped by the old example height cap", /howto-example"\)/.test(read("slice-it.js")) && !/howto-example si-example/.test(read("slice-it.js")) && /\.si-example\{max-height:132px/.test(css));
t("Crowd Guess fold uses the same open mark as the other cards", /cg-example howto-example/.test(read("crowd-guess.js")) && /\.cg-example\.is-open \.howto-fold__mark/.test(css));
t("Clusters directions follow the day's group count", /Find all \{0\} groups of \{1\}\. The groups are worth \{2\} points\./.test(app) && /groups\.length === 3/.test(app));
t("Friday Path Recall opens on its own directions card", /function pathDirectionsDay\(key\) \{ return key === "2026-12-25" || key === "2027-01-01"; \}/.test(app) && /data-directions": "path"/.test(app) && /pathDirectionsDay\(session\.key\)/.test(app));
t("Saturday Reaction Tap opens on its own directions card", /function reactionDirectionsDay\(key\) \{ return key === "2026-12-18" \|\| key === "2026-12-26" \|\| key === "2027-01-02"; \}/.test(app) && /data-directions": "tap"/.test(app) && /reactionDirectionsDay\(session\.key\)/.test(app));
t("Sunday Memory Match opens on its own directions card", /function memoryDirectionsDay\(key\) \{ return key === "2026-12-17" \|\| key === "2026-12-24" \|\| key === "2026-12-27" \|\| key === "2026-12-31"; \}/.test(app) && /The board hides 8 pairs of matching items/.test(app) && /Click or tap two cards/.test(app) && /memoryDirectionsDay\(session\.key\)/.test(app));
t("Sunday Track the Dot directions stay off", /function dotsDirectionsDay\(key\) \{ return false; \}/.test(app));
t("Dec 24 live answers stay locked", /wordBridge":17/.test(read("content.js")) && /PAPER, BOARD, FISH, DOWN, YARD, BOW/.test(read("content.js")));
t("Word Bridge timer is 75 seconds everywhere it is shown", /WG_SECS = \{ flip: 60, bridge: 75,/.test(app) && /Timer\(WG_SECS\.bridge/.test(app) && /Finish the first word, start the second · 75s/.test(app) && ES["Finish the first word, start the second · 75s"] === "Termina la primera palabra, empieza la segunda · 75 s");

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all passed");
