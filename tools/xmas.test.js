// Holiday theme: manual on/off switch, reduced-motion snow, Christmas score lines (EN + ES), CSS scoping, contrast, no new hosts.
// Run: node tools/xmas.test.js
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const gate = require("../xmas.js"), fx = require("../xmas-fx.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };
const ET = (date, time) => Date.parse(date + "T" + (time || "12:00:00") + (isDst(date) ? "-04:00" : "-05:00"));
function isDst() { return false; } // all dates tested are in December/January: EST (UTC-5)

// ---- manual switch (no automatic end date) ----
for (let d = 9; d <= 31; d++) {
  const day = "2026-12-" + String(d).padStart(2, "0");
  t("on " + day + " noon", gate.isOn(ET(day), ""));
  t("on " + day + " 00:00:00 ET", gate.isOn(ET(day, "00:00:00"), ""));
  t("on " + day + " 23:59:59 ET", gate.isOn(ET(day, "23:59:59"), ""));
}
t("on Dec 30 00:00:00 ET", gate.isOn(ET("2026-12-30", "00:00:00"), ""));
t("on Dec 30 noon", gate.isOn(ET("2026-12-30"), ""));
t("on Dec 31", gate.isOn(ET("2026-12-31"), ""));
t("on Jan 1 2027", gate.isOn(ET("2027-01-01"), ""));
t("on Jan 2 2027", gate.isOn(ET("2027-01-02"), ""));
t("on Jun 2027", gate.isOn(Date.parse("2027-06-15T12:00:00-04:00"), ""));
t("on Dec 2028", gate.isOn(Date.parse("2028-12-25T12:00:00-05:00"), ""));
t("off before December", !gate.isOn(ET("2026-11-30"), ""));
t("etKey still reports America/New_York dates", gate.etKey(Date.parse("2026-12-30T04:59:59Z")) === "2026-12-29" && gate.etKey(Date.parse("2026-12-30T05:00:00Z")) === "2026-12-30");
t("preview param forces on", gate.isOn(ET("2027-02-01"), "?theme=xmas") && gate.isOn(ET("2026-12-30"), "?x=1&theme=xmas") && gate.isOn(ET("2026-11-30"), "?theme=xmas"));
t("off param forces off while the switch is on", !gate.isOn(ET("2026-12-10"), "?theme=off") && !gate.isOn(ET("2026-12-30"), "?theme=off") && !gate.isOn(ET("2027-01-01"), "?theme=off"));
t("other theme values are ignored", gate.isOn(ET("2026-12-30"), "?theme=xmasx") && gate.isOn(ET("2026-12-10"), "?theme=other"));
t("manual switch is on and there is no end date", gate.ON === true && gate.START === "2026-12-01" && gate.END === undefined);
t("xmas.js has no automatic end date", !/\bEND\s*=/.test(read("xmas.js")) && /var ON = true/.test(read("xmas.js")));

// ---- reduced motion: no snow, no animation ----
t("snow allowed when on and motion ok", gate.motionOn(true, false) === true);
t("snow OFF with prefers-reduced-motion", gate.motionOn(true, true) === false);
t("snow off when theme off", gate.motionOn(false, false) === false && gate.motionOn(false, true) === false);
t("theme off + reduced motion stays off", gate.motionOn(gate.isOn(ET("2026-12-30"), "?theme=off"), true) === false);
const fxSrc = read("xmas-fx.js"), css = read("xmas.css");
t("snow never starts under reduced motion (JS)", /function startSnow\(\) \{\s*if \(reduced\(\)/.test(fxSrc));
t("snow canvas is removed on reduced motion", /reduced\(\)\) \{ de\.classList\.add\("xmas-still"\); stopSnow\(true\)/.test(fxSrc));
t("snow canvas is paused while the tab is hidden", /visibilitychange/.test(fxSrc) && /doc\.hidden/.test(fxSrc));
t("snow canvas ignores the pointer", /#xm-snow\{[^}]*pointer-events:none/.test(css) && /\.xm-deco\{[^}]*pointer-events:none/.test(css));
t("CSS stops every holiday animation for reduced motion", /@media \(prefers-reduced-motion:reduce\)\{[^@]*animation:none!important/.test(css) && /#xm-snow\{?[^}]*display:none!important|html\.xmas #xm-snow\{display:none!important\}/.test(css));
t("particle counts are small", /small \? 26 : 56/.test(fxSrc));

// ---- Christmas score lines ----
const app = read("app.js");
const bankKeys = [...(/const ROAST_BANK = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
t("a Christmas bank for every score band", bankKeys.every(k => Array.isArray(fx.ROAST[k]) && fx.ROAST[k].length >= 3) && Object.keys(fx.ROAST).length === bankKeys.length, bankKeys);
const catKeys = [...(/const CAT_QUIP = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
t("a Christmas line for every category band", catKeys.every(k => Array.isArray(fx.CAT[k]) && fx.CAT[k].length === 3), catKeys);
const all = [].concat(...Object.values(fx.ROAST), ...Object.values(fx.CAT), fx.TEMPLATES);
const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(",");
t("every line has English and Spanish", all.every(p => p.length === 2 && p[0].trim() && p[1].trim()));
t("Spanish differs from English", all.every(p => p[0] !== p[1]));
t("placeholders match across languages", all.every(p => ph(p[0]) === ph(p[1])));
t("no line repeats within the Christmas set", new Set(all.map(p => p[0])).size === all.length);
t("no licensed names in the lines", !all.some(p => /rudolph|grinch|frosty the|elf on the shelf|disney|olaf|buddy/i.test(p.join(" "))));
t("lines are short enough for the result card", all.every(p => p[0].length <= 70 && p[1].length <= 78), all.filter(p => p[0].length > 70 || p[1].length > 78));
global.window = {}; // pool() reads the language from window.BC_I18N when no language is passed
const en = fx.pool("great", {}, false, 0), es = fx.pool("great", {}, false, 1);
t("pool follows the language", en.length === 5 && es.length === 5 && en[0].en !== es[0].en && en[0].id === "xm:great:0");
t("templates need their data", fx.pool("mid", {}, false, 0).every(p => !p.tpl) && fx.pool("mid", { best: "A", worst: "B", unique: true, streak: 3, pct: 12 }, false, 0).filter(p => p.tpl).length === 3);
t("streak line hidden on practice runs", fx.pool("mid", { streak: 5, pct: 1, unique: true }, true, 0).filter(p => p.tpl && p.en.indexOf("streak") >= 0).length === 0);
t("zero and perfect never get templates", fx.pool("zero", { streak: 5, pct: 1, unique: true }, false, 0).every(p => !p.tpl) && fx.pool("perfect", { streak: 5, pct: 1, unique: true }, false, 0).every(p => !p.tpl));
t("category line is stable for a day and category", fx.catQuip("top", 7, 0) === fx.catQuip("top", 7, 0) && fx.catQuip("top", 7, 0) !== fx.catQuip("top", 8, 0));
t("category line index wraps (negative days too)", typeof fx.catQuip("low", -3, 1) === "string" && fx.catQuip("low", -3, 1).length > 0);
t("unknown band falls back to mid", fx.catQuip("nope", 0, 0) === fx.CAT.mid[0][0]);

// ---- wiring: the hooks only run while the theme is on; originals stay otherwise ----
t("app.js uses Christmas lines only when BCXmas.on", /window\.BCXmas && BCXmas\.on && BCXmas\.catQuip/.test(app) && /window\.BCXmas && BCXmas\.on && BCXmas\.pool/.test(app));
t("original roast bank and category lines still in app.js", /Zero\. Impressive in its own way\./.test(app) && /Showing off now, are we\?/.test(app));
const index = read("index.html"), admin = read("admin.html");
t("index loads xmas.css after style.css", index.indexOf('href="style.css') < index.indexOf('href="xmas.css'));
t("gate script is in <head> before first paint", index.indexOf("xmas.js") > 0 && index.indexOf("xmas.js") < index.indexOf("</head>"));
t("fx script loads before app.js", index.indexOf("xmas-fx.js") > 0 && index.indexOf("xmas-fx.js") < index.indexOf("app.js?v="));
t("cache keys bumped together (xmas.js/css xmas4; app.js stays dec30b)", index.includes("app.js?v=dec30b") && admin.includes("app.js?v=dec30b") && index.includes("xmas.css?v=xmas4") && index.includes("xmas.js?v=xmas4") && index.includes("xmas-fx.js?v=phase0b"));
t("admin page is not themed", !/xmas/.test(admin.replace(/app\.js\?v=(xmas2|nopic1)/g, "")));

// ---- CSS scoping: nothing leaks when html.xmas is absent ----
const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
const sel = [];
(function walk(src) {
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf("{", i); if (open < 0) break;
    const head = src.slice(i, open).trim();
    let depth = 1, j = open + 1; while (j < src.length && depth) { if (src[j] === "{") depth++; else if (src[j] === "}") depth--; j++; }
    const inner = src.slice(open + 1, j - 1);
    if (head.startsWith("@media") || head.startsWith("@supports")) walk(inner); else if (!head.startsWith("@")) sel.push(...head.split(/,(?![^(]*\))/).map(s => s.trim()));
    i = j;
  }
})(body);
const unscoped = sel.filter(s => !/^(html\.xmas|html\.xm-scrolled|html\[data-xm-scene|html\.xmas-still|\.xm-|#xm-|#app:has\(> \.cta\) > \.xm-peek|#app\.hx-cta > \.xm-peek|html \.xm-orn-layer)/.test(s));
t("every selector is scoped to the holiday theme", unscoped.length === 0, unscoped);
t("keyframes are namespaced xm-/bc-", [...body.matchAll(/@keyframes\s+([\w-]+)/g)].every(m => /^xm-/.test(m[1])));

// ---- no layout shift / no click blocking in the layers ----
t("deco layers never take the pointer", /\.xm-deco>\*\{[^}]*pointer-events:none/.test(css) && /\.xm-orn-layer\{[^}]*pointer-events:none/.test(css) && /\.xm-santa\{[^}]*pointer-events:none/.test(css) && /\.xm-deer\{[^}]*pointer-events:none/.test(css));
t("deco layers sit behind the page", /\.xm-deco\{[^}]*z-index:-1/.test(css));
t("injected art is absolutely positioned", /\.xm-santa\{position:absolute/.test(css) && /\.xm-deer\{position:absolute/.test(css) && /\.xm-mini\{position:absolute/.test(css));

// ---- contrast (WCAG AA) for the colours the theme sets ----
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, p) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, "0")).join("");
const INK = "#120B2E", RED = "#D41F36", BTN = "#C21A2F", PINE = "#0B5233", ICE_TOP = "#B3D6EE", ICE_MID = "#C6E2F4", ICE_BOT = "#DCEEF9", FROST = "#F7FBFF";
[["ink on page top", INK, ICE_TOP], ["ink on page mid", INK, ICE_MID], ["ink on page bottom", INK, ICE_BOT], ["ink on frosted card", INK, FROST], ["ink on card frost edge", INK, "#A8D5F2"],
 ["ink on candy-cane strip", INK, "#FFD3D9"], ["ink on locked strip", INK, "#E4F1FA"], ["ink on done strip", INK, "#9DE6B9"],
 ["white on pine button", "#FFFFFF", PINE], ["white on pine stats", "#FFFFFF", PINE], ["gold score on pine card", "#FFE27A", PINE], ["white quip on pine card", "#FFFFFF", PINE],
 ["white on red date tag", "#FFFFFF", RED], ["white on START (striped red)", "#FFFFFF", mix(BTN, "#FFFFFF", 0.12)], ["white on candy timer green", "#FFFFFF", "#0E7A3E"], ["dark red highlight on page", "#B3122E", ICE_MID]
].forEach(([n, a, b]) => t("contrast >= 4.5: " + n, cr(a, b) >= 4.5, cr(a, b).toFixed(2)));
t("START label (large text) clears 3:1 even on its stripes", cr("#FFFFFF", mix(BTN, "#FFFFFF", 0.12)) >= 4.5);

// ---- original art, no new hosts ----
const files = ["xmas.js", "xmas-fx.js", "xmas.css"].concat(fs.readdirSync(path.join(ROOT, "assets", "xmas")).map(f => "assets/xmas/" + f));
const hosts = files.flatMap(f => (read(f).match(/https?:\/\/[^\s"')]+/g) || []).filter(u => u !== "http://www.w3.org/2000/svg"));
t("no external hosts in the theme files", hosts.length === 0, hosts);
t("theme makes no network or storage calls", !/fetch\(|XMLHttpRequest|localStorage|sessionStorage|supabase|sendBeacon/i.test((read("xmas.js") + fxSrc).replace(/\/\*[\s\S]*?\*\//g, "")));
t("every referenced svg exists", [...css.matchAll(/assets\/xmas\/([\w-]+\.svg)/g)].every(m => fs.existsSync(path.join(ROOT, "assets", "xmas", m[1]))));
t("reindeer has a plain dark nose (no Rudolph)", !/#(ff0000|e02a3a|d41f36)[^>]*cx="141"/i.test(read("assets/xmas/reindeer.svg")) && /<ellipse cx="141" cy="48"[^>]*fill="#120B2E"/.test(read("assets/xmas/reindeer.svg")));
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
