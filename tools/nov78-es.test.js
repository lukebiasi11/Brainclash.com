/* Spanish merge for Nov 7–8 only. Anagram Rush and Word Bridge stay the English objects. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const A = require("../answers.js");
const root = path.join(__dirname, "..");
let pass = 0, fail = 0;
const t = (ok, why) => { if (ok) pass++; else { fail++; console.log("FAIL", why); } };
const eq = (got, exp, why) => t(JSON.stringify(got) === JSON.stringify(exp), why + " (got " + JSON.stringify(got) + ")");
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(root, "content.js"), "utf8"), { window: win });
vm.runInNewContext(fs.readFileSync(path.join(root, "content.es.js"), "utf8"), { window: win });
vm.runInNewContext(fs.readFileSync(path.join(root, "anagrams.js"), "utf8"), { window: win });
const src = fs.readFileSync(path.join(root, "app.js"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw Error("missing " + a); return src.slice(i, j); };
const code = cut("const WORD_GAMES = [", "];") + "];\n" + cut("function keyOf(day)", "\n") + cut("function dayOfKey(k)", "\n") + cut("const pick =", "\n") + cut("const FROZEN = {", "// Practice replays");
const ctx = { window: win, C: win.CONTENT, LANG: "en" };
vm.runInNewContext(code + "\nthis.getDailySet = getDailySet; this.esMerge = esMerge;", ctx);
const en = k => { ctx.LANG = "en"; return ctx.getDailySet(k); };
const es = k => { ctx.LANG = "es"; return ctx.getDailySet(k); };
const n7 = en("2026-11-07"), s7 = es("2026-11-07"), n8 = en("2026-11-08"), s8 = es("2026-11-08");
eq(n7.wordGame.id, "anag", "Nov 7 game is Anagram Rush");
eq(s7.wordGame.id, "anag", "Nov 7 Spanish mode is still Anagram Rush");
eq(s7.anagram, n7.anagram, "Nov 7 anagram letters stay English in Spanish mode");
eq(s7.wordBridge, n7.wordBridge, "Word Bridge stays English in Spanish mode");
eq(n8.wordGame.id, "flip", "Nov 8 game is Unscramble (Word Flip), not Anagram Rush");
eq(n8.wordFlip.map(w => w[0]), ["PUMPKIN", "RAINBOW", "GIRAFFE", "PICKLE", "CACTUS", "WALRUS"], "Nov 8 Unscramble English answers");
eq(n8.wordFlip.map(w => w[2]), ["A harvest favourite with a tough outer shell", "A fleeting display with a full spectrum", "A spotted browser with a lofty outlook", "A tangy guest in a sandwich", "A slow grower with built-in defences", "A heavyweight that lounges near icy seas"], "approved EN Nov 8 hints kept");
eq(s8.wordFlip.map(w => [w[0], w[2]]), [
  ["CALABAZA", "Una favorita de la cosecha con una cáscara dura."],
  ["ARCOÍRIS", "Un espectáculo pasajero de muchos colores."],
  ["JIRAFA", "Un animal de manchas con una vista desde las alturas."],
  ["PEPINILLO", "Un acompañante ácido en un sándwich."],
  ["CACTUS", "Crece despacio y tiene sus propias defensas."],
  ["MORSA", "Un peso pesado que descansa junto a mares helados."]
], "ES Nov 8 Unscramble approved rows");
t(s8.wordFlip.every(w => w[0].length >= 5 && !w[2].toUpperCase().includes(w[0].normalize("NFD").replace(/\p{M}/gu, ""))), "ES hints do not contain the answer and words are full");
eq(s8.anagram, n8.anagram, "Nov 8 anagram object stays English even though that day plays Unscramble");
eq(s7.worldRush.pins[1].name, "Honolulu, Hawái, EE. UU.", "ES Honolulu name");
eq([s7.worldRush.pins[1].lat, s7.worldRush.pins[1].lon], [21.3069, -157.8583], "ES Honolulu coordinates");
eq(s7.worldRush.mc.options[s7.worldRush.mc.a], "Egipto", "ES Giza answer");
eq(s7.sports.filter(q => q.type === "mc").length, 1, "ES Nov 7 one MC");
eq(s7.sports.filter(q => q.type === "text").length, 2, "ES Nov 7 two typed");
eq(s7.sports[0].options[s7.sports[0].a], "Iguales", "ES deuce option");
eq(s8.sports.filter(q => ["mc", "bracket", "order", "match"].includes(q.type)).length, 1, "ES Nov 8 one choice");
eq(s8.sports[2].type, "text", "ES tennis typed");
eq(s8.sports[2].answers.concat(s8.sports[2].aliases), ["tu oponente", "oponente", "your opponent", "opponent", "tu rival", "rival"], "ES tennis accepted list");
function opts(q) { return { aliases: q.aliases, wrong: q.wrong, person: q.person, given: q.given, q: q.q }; }
function check(q, input, exp) { t(A.checkAnswer(input, q.answers, opts(q)) === exp, (exp ? "accept " : "reject ") + JSON.stringify(input)); }
["tu oponente", "Tu oponente", "oponente", "el oponente", "your opponent", "opponent", "Your Opponent", "tu rival", "rival", "Tu rival", "Rival"].forEach(s => check(s8.sports[2], s, true));
["tú", "yo", "you", "tu"].forEach(s => check(s8.sports[2], s, false));
["6", "seis", "6 pares", "seis pares", "six", "6 pairs"].forEach(s => check(s8.thinkFast[0], s, true));
["Ben", "ben termina primero", "ben finishes first"].forEach(s => check(s8.thinkFast[1], s, true));
["Ava", "Cy"].forEach(s => check(s8.thinkFast[1], s, false));
const favre = s8.sports[1];
eq(favre.given, ["brett", "bret"], "ES Favre keeps the given-name allowlist");
["Brett", "Bret", "BRETT", "Farve", "Favre", "Brett Favre", "Bret Favre", "Fávre", "Favre."].forEach(s => check(favre, s, true));
["brent", "rodgers", "packers", "green bay", "", "asdf", "br", "karl", "hakeem", "brandi"].forEach(s => check(favre, s, false));
const n9 = es("2026-11-09");
t(n9.sports[0].q !== en("2026-11-09").sports[0].q && /Dominique Wilkins/.test(n9.sports[0].q), "Nov 9 MVP is Spanish (Dec 7 QA, PR B)");
t(n9.history.r2.events[0][1] !== en("2026-11-09").history.r2.events[0][1], "Nov 9 timeline is Spanish (Dec 7 QA, PR B)");
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
