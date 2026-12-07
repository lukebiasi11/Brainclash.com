// Dec 7 QA fixes: Spanish UI strings, the stray "null" on practice results, the toast lift, and the name dialog's slow-save message.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const app = read("app.js"), css = read("style.css"), lb = read("leaderboard.js"), idx = read("index.html");
const I = require("../i18n.js");
let pass = 0, fail = 0;
const t = (n, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", n); } };
// Every UI string that was still English in Spanish mode now has a Spanish entry and is routed through tr().
const keys = ["{0} km away → +{1}", "Time's up — no pin placed → +0", "Zoom in", "Zoom out", "6 puzzles · 60 seconds", "Word Bridge", "Clash complete", "practice", "Still saving…",
  "Globe. Drag or use arrow keys to spin, plus and minus to zoom, Enter to drop a pin at the centre crosshair.", "Map data: Natural Earth · Imagery: NASA Blue Marble",
  "Map data: Natural Earth. Imagery: NASA Earth Observatory / Blue Marble: Next Generation (Reto Stöckli).",
  "Not affiliated with or endorsed by any league, team, or player. Team names are trademarks of their owners.",
  "This is taking longer than usual. Hang on a moment.", "Couldn't save just now. Check your connection and tap Save again."];
keys.forEach(k => t("ES entry for " + k.slice(0, 40), Object.prototype.hasOwnProperty.call(I.ES, k) && I.ES[k] && I.ES[k] !== k));
t("km feedback uses tr with both values", app.includes('tr("{0} km away → +{1}", fmt(d), pts)'));
t("km feedback has no English template left", !app.includes("km away → +${pts}"));
t("no-pin timeout line is translated", app.includes('msg = tr("Time\'s up — no pin placed → +0")'));
t("globe aria and zoom buttons use tr", app.includes('"aria-label": tr("Zoom in")') && app.includes('"aria-label": tr("Zoom out")') && app.includes('"aria-label": tr("Globe. Drag'));
t("map credit uses tr", app.includes('tr("Map data: Natural Earth · Imagery: NASA Blue Marble")'));
t("Word Bridge heading and subtitle use tr", app.includes('screen("📝 " + tr("Word Bridge"), tr("6 puzzles · 60 seconds"))'));
t("end dialog aria-label uses tr", app.includes('"aria-label": tr("Clash complete")'));
t("practice share text uses tr", app.includes('head += " (" + tr("practice") + ")"') && I.ES["practice"] === "práctica");
t("footer is swapped only in Spanish mode", /if \(LANG === "es"\) \{[^}]*site-footer/.test(app));
t("English footer in index.html is unchanged", idx.includes("Map data: Natural Earth. Imagery: NASA Earth Observatory"));
// English mode is byte-identical: t() returns the English key.
t("English t() is the identity", I.LANG === "en" && I.t("{0} km away → +{1}", "5", 7) === "5 km away → +7");
// "null" on practice results: no bare null may be passed to app.append in results().
const res = app.slice(app.indexOf("app.append(\n    h(\"div\", { class: \"hero small\" }"), app.indexOf("app.append(statBoxes())"));
t("results() passes no bare null to app.append", res.length > 100 && !/DailyBoard\.nameBar\([^\n]*\) : null/.test(res));
t("Word Nerd row subtitle wraps instead of ellipsis", app.includes('{ class: "sub-wrap" }') && css.includes("small.sub-wrap{white-space:normal"));
t("Reaction Tap toast sits above the bottom button", /\.rt-toast\{bottom:calc\(132px/.test(css));
t("MVP answered clue list tightens instead of scrolling", app.includes("const fitOver = () =>") && app.includes("fitOver();"));
t("name dialog says so when saving is slow, and shows an error on failure", lb.includes("slowTimer") && lb.includes('tr("Still saving…")') && lb.includes("finally { clearTimeout(slowTimer); }"));
console.log(fail ? "FAILED " + fail : "all " + pass + " passed");
process.exit(fail ? 1 : 0);
