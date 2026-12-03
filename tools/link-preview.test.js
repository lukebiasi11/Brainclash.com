// node tools/link-preview.test.js: link previews (Open Graph + X card), icons, manifest, robots, sitemap.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0;
const t = (name, ok, d) => { if (!ok) { bad++; console.log("FAIL", name, d == null ? "" : d); } };
const ORIGIN = "https://dailydosetrivia.com/";
const html = read("index.html");
const meta = (attr, key) => { const m = html.match(new RegExp("<meta[^>]+" + attr + '="' + key + '"[^>]*content="([^"]*)"')); return m ? m[1] : null; };
const KEY = "grow1a";

t("description", /5-round brain challenge every midnight ET/.test(meta("name", "description") || ""));
["og:type", "og:url", "og:title", "og:description", "og:image", "og:image:width", "og:image:height", "og:image:alt", "og:site_name"].forEach(k => t("has " + k, !!meta("property", k)));
t("og:image:width/height are 1200/630", meta("property", "og:image:width") === "1200" && meta("property", "og:image:height") === "630");
["twitter:card", "twitter:title", "twitter:description", "twitter:image"].forEach(k => t("has " + k, !!meta("name", k)));
t("twitter:card is summary_large_image", meta("name", "twitter:card") === "summary_large_image");
t("og:url is the site", meta("property", "og:url") === ORIGIN);
t("og:image absolute, versioned", meta("property", "og:image") === ORIGIN + "assets/og-1200x630.png?v=" + KEY);
t("twitter:image matches og:image", meta("name", "twitter:image") === meta("property", "og:image"));
t("canonical", html.includes('<link rel="canonical" href="' + ORIGIN + '">'));
t("apple-touch-icon absolute", html.includes('<link rel="apple-touch-icon" href="' + ORIGIN + "assets/apple-touch-icon.png?v=" + KEY + '">'));
t("manifest link", html.includes('<link rel="manifest" href="manifest.json?v=' + KEY + '">'));
t("existing viewport and theme-color kept", html.includes("viewport-fit=cover") && html.includes('name="theme-color" content="#E8582A"'));

function png(f) {
  const b = fs.readFileSync(path.join(ROOT, f));
  if (b.slice(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), size: b.length };
}
const og = png("assets/og-1200x630.png");
t("og image is a 1200x630 PNG under 5 MB", og && og.w === 1200 && og.h === 630 && og.size < 5 * 1024 * 1024, JSON.stringify(og));
[["assets/apple-touch-icon.png", 180], ["assets/icon-192.png", 192], ["assets/icon-512.png", 512]].forEach(([f, n]) => { const p = png(f); t(f + " is " + n + "px square PNG", p && p.w === n && p.h === n, JSON.stringify(p)); });

let man = null;
try { man = JSON.parse(read("manifest.json")); } catch (e) { t("manifest parses", false, e.message); }
if (man) {
  t("manifest names", man.name === "Daily Dose" && !!man.short_name);
  t("manifest start_url and colors", man.start_url === "/" && man.theme_color === "#E8582A" && man.background_color === "#E8582A");
  t("manifest icons are absolute, exist, and have the right size", Array.isArray(man.icons) && man.icons.length >= 2 && man.icons.every(i => {
    if (!i.src.startsWith(ORIGIN + "assets/")) return false;
    const f = i.src.slice(ORIGIN.length).split("?")[0];
    const p = png(f); return p && i.sizes === p.w + "x" + p.h;
  }));
}
const robots = read("robots.txt");
t("robots allows the site, hides admin, points to the sitemap", /User-agent: \*/.test(robots) && /Allow: \//.test(robots) && /Disallow: \/admin\.html/.test(robots) && robots.includes("Sitemap: " + ORIGIN + "sitemap.xml"));
const sm = read("sitemap.xml");
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
t("sitemap lists absolute pages that exist", locs.length >= 1 && locs.every(u => u.startsWith(ORIGIN) && fs.existsSync(path.join(ROOT, u.slice(ORIGIN.length) || "index.html"))), locs.join(","));
t("sitemap does not list admin", !locs.some(u => /admin/.test(u)));
console.log(bad ? bad + " failures" : "link-preview.test.js: all pass");
process.exit(bad ? 1 : 0);
