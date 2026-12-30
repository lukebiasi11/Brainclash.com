// New Year theme: preview gate, LIVE switch, no dates, reduced motion, EN+ES lines, CSS scoping, contrast.
// Run: node tools/newyear.test.js
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const gate = require("../newyear.js"), fx = require("../newyear-fx.js"), xmas = require("../xmas.js");
let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); } };

t("preview is off by default", gate.LIVE === false && gate.isOn("") === false && gate.isOn("?preview=2026-12-30") === false);
t("?theme=newyear turns the preview on", gate.isOn("?theme=newyear") && gate.isOn("?preview=2026-12-30&lang=en&theme=newyear") && gate.isOn("?theme=xmas&theme=newyear"));
t("?theme=off and ?theme=xmas keep New Year off", !gate.isOn("?theme=off") && !gate.isOn("?theme=xmas") && !gate.isOn("?theme=newyearx"));
t("no start or end date in the New Year gate", !/\bSTART\b|\bEND\b|2026-12-|2027-01-/.test(read("newyear.js").replace(/\/\*[\s\S]*?\*\//g, "")));
t("LIVE is the one manual switch", /var LIVE = false/.test(read("newyear.js")));
t("Christmas preview still forces Christmas on", xmas.isOn(Date.parse("2026-12-30T17:00:00Z"), "?theme=xmas"));
t("?theme=newyear turns Christmas off even if Christmas would be on", !xmas.isOn(Date.parse("2026-12-20T17:00:00Z"), "?theme=newyear") && !xmas.isOn(Date.parse("2026-12-30T17:00:00Z"), "?theme=xmas&theme=newyear"));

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
t("results keep a confetti fall", /sceneNow === "results"\) return small \? 64 : 96/.test(fxSrc));
t("canvas ignores the pointer and stays under the page chrome", /#ny-fx\{[^}]*pointer-events:none/.test(css) && /#ny-fx\{[^}]*z-index:3/.test(css));
t("home body stays transparent so sky effects can show", /html\.newyear body\{background:transparent/.test(css));
t("no sound", !/Audio|autoplay|\.mp3|\.ogg|speechSynthesis/i.test(js + fxSrc + css));

const app = read("app.js");
const bankKeys = [...(/const ROAST_BANK = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
t("a New Year bank for every score band", bankKeys.every(k => Array.isArray(fx.ROAST[k]) && fx.ROAST[k].length >= 3) && Object.keys(fx.ROAST).length === bankKeys.length, bankKeys);
const catKeys = [...(/const CAT_QUIP = \{([\s\S]*?)\n\};/.exec(app)[1].matchAll(/^  (\w+): \[/gm))].map(m => m[1]);
t("a New Year line for every category band", catKeys.every(k => Array.isArray(fx.CAT[k]) && fx.CAT[k].length === 3), catKeys);
const all = [].concat(...Object.values(fx.ROAST), ...Object.values(fx.CAT), fx.TEMPLATES, [["Happy New Year · 2027", "Feliz Año Nuevo · 2027"]]);
const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(",");
t("every line has English and Spanish", all.every(p => p.length === 2 && p[0].trim() && p[1].trim()));
t("Spanish differs from English", all.every(p => p[0] !== p[1]));
t("placeholders match across languages", all.every(p => ph(p[0]) === ph(p[1])));
t("no line repeats", new Set(all.map(p => p[0])).size === all.length);
t("lines are short enough for the result card", all.every(p => p[0].length <= 70 && p[1].length <= 78), all.filter(p => p[0].length > 70 || p[1].length > 78));
t("hello() is bilingual", fx.hello(0) === "Happy New Year · 2027" && fx.hello(1) === "Feliz Año Nuevo · 2027");
global.window = {};
t("pool follows the language", fx.pool("great", {}, false, 0)[0].en !== fx.pool("great", {}, false, 1)[0].en);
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
const unscoped = sel.filter(s => !/^(html\.newyear|html\.ny-scrolled|html\[data-ny-scene|html\.newyear-still|\.ny-|#ny-|html \.ny-orn-layer|#app:has\(> \.cta\) > \.ny-peek|#app\.hx-cta > \.ny-peek)/.test(s));
t("every selector is scoped to the New Year theme", unscoped.length === 0, unscoped);
t("keyframes are namespaced ny-", [...body.matchAll(/@keyframes\s+([\w-]+)/g)].every(m => /^ny-/.test(m[1])));
t("deco layers never take the pointer", /\.ny-deco>\*\{[^}]*pointer-events:none/.test(css) && /\.ny-orn-layer\{[^}]*pointer-events:none/.test(css));
t("deco layers sit behind the page", /\.ny-deco\{[^}]*z-index:-1/.test(css));

const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
[["ink on champagne", "#120B2E", "#F6E7C1"], ["ink on cream card", "#120B2E", "#FFF8EA"], ["cream on midnight", "#FFF6E8", "#152454"],
 ["gold on midnight", "#F2C230", "#152454"], ["midnight on gold date", "#152454", "#F2C230"], ["midnight on gold START", "#152454", "#F2C230"],
 ["cream quip on midnight card", "#FFF6E8", "#152454"], ["ink on locked strip", "#3B3F5C", "#E8DDB8"], ["ink on done gold", "#120B2E", "#F2C230"]
].forEach(([n, a, b]) => t("contrast >= 4.5: " + n, cr(a, b) >= 4.5, cr(a, b).toFixed(2)));

const files = ["newyear.js", "newyear-fx.js", "newyear.css"].concat(fs.readdirSync(path.join(ROOT, "assets", "newyear")).map(f => "assets/newyear/" + f));
const hosts = files.flatMap(f => (read(f).match(/https?:\/\/[^\s"')]+/g) || []).filter(u => u !== "http://www.w3.org/2000/svg"));
t("no external hosts in the theme files", hosts.length === 0, hosts);
t("theme makes no network or storage calls", !/fetch\(|XMLHttpRequest|localStorage|sessionStorage|supabase|sendBeacon/i.test((js + fxSrc).replace(/\/\*[\s\S]*?\*\//g, "")));
t("every referenced svg exists", [...css.matchAll(/assets\/newyear\/([\w-]+\.svg)/g)].every(m => fs.existsSync(path.join(ROOT, "assets", "newyear", m[1]))));
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
