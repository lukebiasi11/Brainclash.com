// New Year themes: preview gates, separate LIVE switches, no dates, reduced motion, EN+ES lines, CSS scoping, contrast.
// Run: node tools/newyear.test.js
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const gate = require("../newyear.js"), fx = require("../newyear-fx.js"), xmas = require("../xmas.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };

const ET = (date, time) => Date.parse(date + "T" + (time || "12:00:00") + "-05:00");
t("Dec 30 ET has no live New Year theme", gate.variantOf("", ET("2026-12-30")) === "" && gate.isOn("", ET("2026-12-30", "23:59:59")) === false);
t("Dec 31 ET is live New Year's Eve", gate.variantOf("", ET("2026-12-31", "00:00:00")) === "nye" && gate.variantOf("", ET("2026-12-31", "23:59:59")) === "nye");
t("Jan 1 2027 ET starts New Year's Day and it stays on", gate.variantOf("", ET("2027-01-01", "00:00:00")) === "newyear" && gate.variantOf("", Date.parse("2027-06-15T12:00:00-04:00")) === "newyear" && gate.variantOf("", Date.parse("2028-12-25T12:00:00-05:00")) === "newyear");
t("the live day key is America/New_York", gate.etKey(Date.parse("2027-01-01T04:59:59Z")) === "2026-12-31" && gate.etKey(Date.parse("2027-01-01T05:00:00Z")) === "2027-01-01");
t("?theme=nye turns New Year's Eve on", gate.variantOf("?theme=nye", ET("2026-12-30")) === "nye" && gate.isOn("?theme=nye", ET("2027-02-01")) && gate.isOn("?preview=2026-12-30&lang=en&theme=nye", ET("2026-12-30")));
t("?theme=newyear turns New Year's Day on", gate.variantOf("?theme=newyear", ET("2026-12-31")) === "newyear" && gate.isOn("?theme=newyear", ET("2026-12-30")) && gate.isOn("?theme=xmas&theme=newyear", ET("2026-12-31")));
t("the last New Year param wins", gate.variantOf("?theme=nye&theme=newyear", ET("2026-12-31")) === "newyear" && gate.variantOf("?theme=newyear&theme=nye", ET("2027-01-02")) === "nye");
t("?theme=off and ?theme=xmas keep both New Year variants off", !gate.isOn("?theme=off", ET("2026-12-31")) && !gate.isOn("?theme=xmas", ET("2027-01-01")) && !gate.isOn("?theme=newyearx", ET("2026-12-30")) && !gate.isOn("?theme=nyex", ET("2026-12-30")));
t("New Year's Day has no end date", gate.DAY_START === "2027-01-01" && gate.NYE_DAY === "2026-12-31" && !/\bEND\b/.test(read("newyear.js").replace(/\/\*[\s\S]*?\*\//g, "")));
t("Christmas preview still forces Christmas on", xmas.isOn(Date.parse("2026-12-30T17:00:00Z"), "?theme=xmas"));
t("Christmas is off by default", xmas.ON === false && !xmas.isOn(Date.parse("2026-12-31T17:00:00Z"), "") && !xmas.isOn(Date.parse("2027-01-01T17:00:00Z"), ""));
t("?theme=newyear turns Christmas off", !xmas.isOn(Date.parse("2026-12-20T17:00:00Z"), "?theme=newyear") && !xmas.isOn(Date.parse("2026-12-30T17:00:00Z"), "?theme=xmas&theme=newyear"));
t("?theme=nye turns Christmas off", !xmas.isOn(Date.parse("2026-12-20T17:00:00Z"), "?theme=nye") && !xmas.isOn(Date.parse("2026-12-30T17:00:00Z"), "?theme=xmas&theme=nye"));

t("motion allowed when on and not reduced", gate.motionOn(true, false) === true);
t("motion off with prefers-reduced-motion", gate.motionOn(true, true) === false);
t("motion off when theme off", gate.motionOn(false, false) === false);

const fxSrc = read("newyear-fx.js"), css = read("newyear.css"), js = read("newyear.js");
t("fx never starts under reduced motion", /function startFx\(\) \{\s*if \(reduced\(\)/.test(fxSrc));
t("canvas is removed on reduced motion", /reduced\(\)\) \{ de\.classList\.add\("newyear-still"\); stopFx\(true\)/.test(fxSrc));
t("canvas pauses while the tab is hidden", /visibilitychange/.test(fxSrc) && /doc\.hidden/.test(fxSrc));
t("canvas ignores the pointer", /#ny-fx\{[^}]*pointer-events:none/.test(css) && /\.ny-deco\{[^}]*pointer-events:none/.test(css));
t("CSS stops animations for reduced motion", /@media \(prefers-reduced-motion:reduce\)\{[^@]*animation:none!important/.test(css));
t("gameplay drops confetti", /sceneNow === "game" \|\| sceneNow === "intro"\) return 0/.test(fxSrc));
t("results keep a confetti fall", /sceneNow === "results"\) return small \? \(eve \? 64 : 72\)/.test(fxSrc));
t("Eve fireworks stay bigger than the Day sparkle", /if \(big && eve\)/.test(fxSrc) && /launch\(eve\)/.test(fxSrc) && /!cv \|\| !eve/.test(fxSrc));
t("canvas ignores the pointer and stays under the page chrome", /#ny-fx\{[^}]*pointer-events:none/.test(css) && /#ny-fx\{[^}]*z-index:3/.test(css));
t("home body stays transparent so sky effects can show", /html\.newyear body\{background:transparent/.test(css));
t("no sound", !/Audio|autoplay|\.mp3|\.ogg|speechSynthesis/i.test(js + fxSrc + css));

const app = read("app.js");
const bankKeys = [...(/const ROAST_BANK = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
const catKeys = [...(/const CAT_QUIP = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
[["New Year's Eve", fx.NYE], ["New Year's Day", fx.DAY]].forEach(([label, bank]) => {
  t(label + " has a bank for every score band", bankKeys.every(k => Array.isArray(bank.ROAST[k]) && bank.ROAST[k].length >= 3) && Object.keys(bank.ROAST).length === bankKeys.length, bankKeys);
  t(label + " has a line for every category band", catKeys.every(k => Array.isArray(bank.CAT[k]) && bank.CAT[k].length === 3), catKeys);
  const all = [].concat(...Object.values(bank.ROAST), ...Object.values(bank.CAT), bank.TEMPLATES);
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(",");
  t(label + " lines have English and Spanish", all.every(p => p.length === 2 && p[0].trim() && p[1].trim()));
  t(label + " Spanish differs from English", all.every(p => p[0] !== p[1]));
  t(label + " placeholders match", all.every(p => ph(p[0]) === ph(p[1])));
  t(label + " lines do not repeat", new Set(all.map(p => p[0])).size === all.length);
  t(label + " lines fit the result card", all.every(p => p[0].length <= 70 && p[1].length <= 78), all.filter(p => p[0].length > 70 || p[1].length > 78));
});
t("Eve and Day greetings are bilingual and distinct", fx.hello(0, "nye") === "Happy New Year's Eve" && fx.hello(1, "nye") === "Feliz víspera de Año Nuevo" && fx.hello(0, "newyear") === "Happy New Year · 2027" && fx.hello(1, "newyear") === "Feliz Año Nuevo · 2027");
global.window = {};
t("Day pool follows the language", fx.pool("great", {}, false, 0)[0].en !== fx.pool("great", {}, false, 1)[0].en);
t("Eve pool differs from Day pool", fx.poolFor("nye", "great", {}, false, 0)[0].en !== fx.poolFor("newyear", "great", {}, false, 0)[0].en);
t("category line is stable", fx.catQuip("top", 7, 0) === fx.catQuip("top", 7, 0));

t("app.js prefers New Year lines when BCNewYear.on", /window\.BCNewYear && BCNewYear\.on && BCNewYear\.catQuip/.test(app) && /window\.BCNewYear && BCNewYear\.on && BCNewYear\.pool/.test(app));
t("Christmas hooks remain", /window\.BCXmas && BCXmas\.on && BCXmas\.catQuip/.test(app) && /BCXmas\.pool/.test(app));
const index = read("index.html"), admin = read("admin.html");
t("index loads newyear.css after xmas.css", index.indexOf('href="xmas.css') < index.indexOf('href="newyear.css'));
t("newyear.js is in <head> before xmas.js", index.indexOf("newyear.js") > 0 && index.indexOf("newyear.js") < index.indexOf("xmas.js") && index.indexOf("newyear.js") < index.indexOf("</head>"));
t("fx script loads before app.js", index.indexOf("newyear-fx.js") > 0 && index.indexOf("newyear-fx.js") < index.indexOf("app.js?v="));
t("admin page is not themed", !/newyear|xmas/.test(admin.replace(/app\.js\?v=(xmas2|nopic1|dec30b)/g, "")));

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
const unscoped = sel.filter(s => !/^(html\.newyear|html\.nye|html\.nyday|html\.ny-scrolled|html\[data-ny-scene|html\.newyear-still|\.ny-|#ny-|html \.ny-orn-layer|#app:has\(> \.cta\) > \.ny-peek|#app\.hx-cta > \.ny-peek)/.test(s));
t("every selector is scoped to the New Year theme", unscoped.length === 0, unscoped);
t("keyframes are namespaced ny-", [...body.matchAll(/@keyframes\s+([\w-]+)/g)].every(m => /^ny-/.test(m[1])));
t("deco layers never take the pointer", /\.ny-deco>\*\{[^}]*pointer-events:none/.test(css) && /\.ny-orn-layer\{[^}]*pointer-events:none/.test(css));
t("deco layers sit behind the page", /\.ny-deco\{[^}]*z-index:-1/.test(css));

const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
[["ink on champagne", "#120B2E", "#F6E7C1"], ["ink on cream card", "#120B2E", "#FFF8EA"], ["cream on midnight", "#FFF6E8", "#152454"],
 ["gold on midnight", "#F2C230", "#152454"], ["midnight on gold date", "#152454", "#F2C230"], ["midnight on gold START", "#152454", "#F2C230"],
 ["cream quip on midnight card", "#FFF6E8", "#152454"], ["ink on locked strip", "#3B3F5C", "#E8DDB8"], ["ink on done gold", "#120B2E", "#F2C230"],
 ["midnight on day cream", "#152454", "#F6E7C1"], ["gold-brown on day cream", "#8A5A00", "#F6E7C1"],
 ["bright gold place name on midnight", "#F2C230", "#0E1738"],
 ["bright gold score on midnight card", "#F2C230", "#152454"],
 ["cream score caption on midnight card", "#FFF6E8", "#152454"],
 ["ink recap score on cream card", "#120B2E", "#FFF8EA"],
 ["cream share score on navy bubble", "#FFF6E8", "#1F2C7A"]
].forEach(([n, a, b]) => t("contrast >= 4.5: " + n, cr(a, b) >= 4.5, cr(a, b).toFixed(2)));
t("NYE score digits are locked to gold, not navy", /html\.newyear \.cat-score b[\s\S]{0,220}color:#F2C230!important/.test(css) && /html\.nye \.rv-panel h2\{color:#F2C230!important/.test(css) && /html\.nye \.share-card pre\.ch-bubble[\s\S]{0,80}#FFF6E8!important/.test(css));
t("no-theme score colors stay in style.css", /\.cat-score b,\.final b\{color:var\(--orange\)/.test(read("style.css")));

const files = ["newyear.js", "newyear-fx.js", "newyear.css"].concat(fs.readdirSync(path.join(ROOT, "assets", "newyear")).map(f => "assets/newyear/" + f));
const hosts = files.flatMap(f => (read(f).match(/https?:\/\/[^\s"')]+/g) || []).filter(u => u !== "http://www.w3.org/2000/svg"));
t("no external hosts in the theme files", hosts.length === 0, hosts);
t("theme makes no network or storage calls", !/fetch\(|XMLHttpRequest|localStorage|sessionStorage|supabase|sendBeacon/i.test((js + fxSrc).replace(/\/\*[\s\S]*?\*\//g, "")));
t("every referenced svg exists", [...css.matchAll(/assets\/newyear\/([\w-]+\.svg)/g)].every(m => fs.existsSync(path.join(ROOT, "assets", "newyear", m[1]))));
t("Day champagne is Day-only and stays untappable", /html\.nyday \.ny-champ\{[^}]*pointer-events:none/.test(css) && fxSrc.includes("ny-champ-") && fxSrc.includes("if (!eve)"));
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
