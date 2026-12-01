// node tools/auto-name.test.js — client-side automatic board names.
const Board = require("../leaderboard.js");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

t("lists are 100 x 100", Board.AUTO_ADJ.length === 100 && Board.AUTO_ANIMAL.length === 100 && new Set(Board.AUTO_ADJ).size === 100 && new Set(Board.AUTO_ANIMAL).size === 100);
t("same tag is stable", Board.autoNameFromSeed("tag:1456", "en") === Board.autoNameFromSeed("tag:1456", "en"));
t("same tag ES is stable", Board.autoNameFromSeed("tag:1456", "es") === Board.autoNameFromSeed("tag:1456", "es"));
const en = Board.autoNameFromSeed("tag:1456", "en");
const es = Board.autoNameFromSeed("tag:1456", "es");
t("en is Adjective Animal", /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(en), en);
t("es is Animal Adjective", /^\S+ \S+$/.test(es) && es !== en, es);
t("includes gracious penguin style example words", Board.AUTO_ADJ.indexOf("Gracious") >= 0 && Board.AUTO_ANIMAL.indexOf("Penguin") >= 0);
t("named row keeps the real name", Board.publicName({ name: "Luna", tag: 1456 }) === "Luna");
t("anonymous tag is not Player NNNN", !/^Player\b/.test(Board.publicName({ name: "", tag: 1456 })) && !/^Jugador\b/.test(Board.publicName({ name: "", tag: 1456 }, "en")));
t("anonymous uses auto name", Board.publicName({ name: "", tag: 1456 }) === Board.autoNameFromSeed("tag:1456", "en"));
t("isAutoRow only when nameless", Board.isAutoRow({ name: "", tag: 1456 }) === true && Board.isAutoRow({ name: "Luna", tag: 1456 }) === false);
t("seed prefers tag over token", Board.autoNameSeed({ tag: 2211, token: "abc" }) === "tag:2211");
t("seed falls back to token", Board.autoNameSeed({ token: "abc" }) === "token:abc");
t("different tags differ often", Board.autoNameFromSeed("tag:1000", "en") !== Board.autoNameFromSeed("tag:9999", "en"));
const names = new Set();
for (let i = 1000; i <= 9999; i++) names.add(Board.autoNameFromSeed("tag:" + i, "en"));
t("9000 tags map to many names", names.size >= 2000, names.size);

const fs = require("fs");
const path = require("path");
const css = fs.readFileSync(path.join(__dirname, "../style.css"), "utf8");
t("auto names share the typed-name font", !/\.board-name\.board-auto\{[^}]*font-style:italic/.test(css) && !/board-name\.board-auto::after\{[^}]*✦/.test(css));

if (bad) { console.log(bad + " failed"); process.exit(1); }
console.log("all " + (16) + " auto-name tests passed");
