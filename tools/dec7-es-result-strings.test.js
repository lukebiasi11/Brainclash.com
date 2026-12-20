// Dec 7 recheck: Anagram result "N words · N raw points" and screen-reader "selected" notes are translated.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const I = require("../i18n.js");
let pass = 0, fail = 0;
const t = (n, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", n); } };
const keys = [
  "{0} word · {1} raw points", "{0} words · {1} raw points",
  "{0} selected",
  "{0} selected. Tap another name to swap.", "{0} selected. Tap another team to swap.",
  "{0} selected. Choose another name to swap.", "{0} selected. Choose another team to swap.",
  "{0} selected. Tap a clue to pair.", "{0} selected. Tap a record to pair.",
  "Selection cleared.",
  "{0} moved to position {1} of {2}",
  "Swapped {0} and {1}",
  "Unpaired {0} from {1}", "Unpaired {0}",
  "Paired {0} with {1}"
];
keys.forEach(k => t("ES entry for " + k, Object.prototype.hasOwnProperty.call(I.ES, k) && I.ES[k] && I.ES[k] !== k && !/\bselected\b|\braw points\b/.test(I.ES[k])));
t("English t() keeps the result line", I.t("{0} words · {1} raw points", 5, "310") === "5 words · 310 raw points");
t("English t() keeps the selected note", I.t("{0} selected", "Alemania") === "Alemania selected");
t("Spanish result line (plural)", I.ES["{0} words · {1} raw points"] === "{0} palabras · {1} puntos brutos");
t("Spanish result line (singular)", I.ES["{0} word · {1} raw points"] === "{0} palabra · {1} puntos brutos");
t("Spanish selected note is not mixed English", I.ES["{0} selected"] === "Seleccionaste {0}");
t("anagram result uses tr with singular/plural keys", /tr\(found\.length === 1 \? "\{0\} word · \{1\} raw points" : "\{0\} words · \{1\} raw points", found\.length, fmt\(raw\)\)/.test(app));
t("no leftover English raw-points template", !app.includes("raw points`") && !app.includes(" raw points')"));
t("bracket live region uses tr", app.includes('live.textContent = tr("{0} selected", name)'));
t("no leftover 'X selected' concatenation", !app.includes(' + " selected') && !app.includes('+ " selected'));
t("order/match announce strings go through tr", app.includes('tr("{0} moved to position {1} of {2}"') && app.includes('tr("Swapped {0} and {1}"') && app.includes('tr("Selection cleared.")') && app.includes('tr("Paired {0} with {1}"') && app.includes('tr("Unpaired {0}"'));
t("cache tags: app, i18n and style are dec8b", (() => {
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const admin = fs.readFileSync(path.join(root, "admin.html"), "utf8");
  return index.includes("app.js?v=dec20noskip") && admin.includes("app.js?v=dec20noskip") && index.includes("i18n.js?v=dec20j") && admin.includes("i18n.js?v=dec20j") && index.includes("style.css?v=phase0b") && !index.includes("app.js?v=dec7e") && !index.includes("i18n.js?v=dec7e") && !index.includes("style.css?v=dec7c");
})());
console.log(fail ? "FAILED " + fail : "all " + pass + " passed");
process.exit(fail ? 1 : 0);
