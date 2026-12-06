// Dec 6 fix: a dropped vendor/coast-50m.js request must be retried instead of leaving the 50m coast layer unloaded.
// Serves the repo locally, aborts the first two coast-50m.js requests, zooms the World Rush globe past 1.6x and
// requires the layer to load on a later try. Uses playwright-core + system Chrome (CHROME / PW paths via env).
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const PW = process.env.PW_CORE || "playwright-core";
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const { chromium } = require(PW);
let bad = 0;
const ok = (n, c, d) => { if (c) console.log("ok", n); else { bad++; console.log("FAIL", n, d || ""); } };
(async () => {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]); const fp = path.normalize(path.join(ROOT, rel === "/" ? "index.html" : rel.replace(/^\/+/, "")));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end(); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".svg": "image/svg+xml" }[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }); res.end(fs.readFileSync(fp));
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const b = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  let coastReqs = 0;
  await p.route("**/vendor/coast-50m.js*", route => { coastReqs++; if (coastReqs <= 2) return route.abort("timedout"); return route.continue(); });
  await p.goto("http://127.0.0.1:" + srv.address().port + "/?dgtest&cb=" + Date.now());
  await p.waitForSelector(".cta .btn.primary");
  await p.click(".cta .btn.primary");
  for (let i = 0; i < 5 && !(await p.$(".lmap canvas.globe")); i++) { const s = await p.$(".btn.primary.big"); if (s) await s.click().catch(() => {}); await p.waitForTimeout(700); }
  ok("globe is up", !!(await p.$(".lmap canvas.globe")));
  await p.waitForTimeout(1500);
  // zoom in with the + button (1.4x per tap) past 1.6x
  for (let i = 0; i < 3; i++) { await p.click('.lmap .zbtns button[aria-label="Zoom in"]'); await p.waitForTimeout(250); }
  const glReady = await p.evaluate(() => document.querySelector(".lmap")._globe._gl());
  let loaded = false;
  for (let i = 0; i < 40 && !loaded; i++) { await p.waitForTimeout(500); loaded = await p.evaluate(() => !!window.COAST_50M); }
  console.log("gl ready:", glReady, "coast requests:", coastReqs);
  ok("coast layer loads after two dropped requests", loaded && coastReqs === 3, "reqs=" + coastReqs);
  await b.close(); srv.close();
  console.log(bad ? bad + " failed" : "coast-retry.browser.js: all pass"); process.exit(bad ? 1 : 0);
})();
