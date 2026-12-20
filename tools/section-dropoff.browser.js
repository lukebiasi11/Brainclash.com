/* Section drop-off tracking preview: section starts/finishes recorded once per daily run in GoatCounter.
   Needs google-chrome. node tools/section-dropoff.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_DIR || "/workspace/device-sweep/node_modules/playwright");
const ROOT = path.resolve(__dirname, "..");
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const eq = (n, got, want) => JSON.stringify(got) === JSON.stringify(want) ? pass(n) : fail(n, { got, want });

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

(async () => {
  const srv = await startServer();
  const base = "http://127.0.0.1:" + srv.address().port + "/";
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const day = await (async () => { const p = await browser.newPage(); await p.goto(base); const d = await p.evaluate(() => { const f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }); return f.format(new Date()); }); await p.close(); return d; })();
  const S = n => "category_start/" + day + "/" + n, F = n => "category_finish/" + day + "/" + n;

  async function open(query, pre) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { window.__gc = []; window.goatcounter = { count: o => window.__gc.push(o.path) }; });
    if (pre) await ctx.addInitScript(pre);
    const page = await ctx.newPage();
    page.on("dialog", d => d.accept());
    const net = [];
    page.on("request", r => { if (/goatcounter|supabase/.test(r.url()) && !/goatcounter\.com\/count\.js/.test(r.url())) net.push(r.url()); });
    await page.goto(base + query);
    await page.waitForTimeout(1200);
    return { ctx, page, net, gc: () => page.evaluate(() => window.__gc.slice()), saved: () => page.evaluate(d => localStorage.getItem("dg-" + d), day) };
  }
  const click = async (page, re) => { await page.getByRole("button", { name: re }).first().click(); await page.waitForTimeout(900); };

  // 1. New player, age question never answered: section start is still recorded.
  {
    const t = await open("");
    await click(t.page, /Start the Clash/);
    eq("new player before age question: game_start + World Rush start", await t.gc(), ["game_start", S("1-world-rush")]);
    await t.page.reload(); await t.page.waitForTimeout(1200);
    // Back on the home screen: starting again resumes the same saved run.
    await click(t.page, /Continue the Clash|Start the Clash/);
    eq("reload on the World Rush intro does not repeat the start", await t.gc(), []);
    await click(t.page, /Start World Rush/);
    await t.page.reload(); await t.page.waitForTimeout(1200);
    eq("leaving mid World Rush and returning locks it: finish recorded once", await t.gc(), ["category_finish/1-world-rush", F("1-world-rush")]);
    await click(t.page, /Continue the Clash/);
    eq("Time Warp start recorded on reaching it", (await t.gc()).slice(2), [S("2-time-warp")]);
    const flag = await t.page.evaluate(() => localStorage.getItem("bc-board-eligible"));
    eq("age question still unanswered (flag unset)", flag, null);
    await t.ctx.close();
  }
  // 2. Under-13 device and sticky tester send nothing.
  for (const [k, label] of [["bc-board-eligible", "under-13"], ["bc-board-tester", "tester"]]) {
    const t = await open("", `try { localStorage.setItem("${k}", "${k === "bc-board-tester" ? "1" : "no"}"); } catch (e) {}`);
    await click(t.page, /Start the Clash/);
    eq(label + " device sends no events", await t.gc(), []);
    await t.ctx.close();
  }
  // 3. Practice sends nothing.
  {
    const t = await open("");
    await click(t.page, /Practice mode/);
    eq("practice sends no events", await t.gc(), []);
    await t.ctx.close();
  }
  // 4. Preview link with ?tracklog=1 shows the events and sends nothing.
  {
    const t = await open("?preview=" + day + "&tracklog=1");
    let txt = await t.page.locator("#gc-tracklog").innerText().catch(() => "");
    eq("preview log shows World Rush start, not sent", txt.includes("not sent (preview link): " + S("1-world-rush")), true);
    eq("preview sends nothing to GoatCounter", await t.gc(), []);
    eq("preview writes no saved run", await t.saved(), null);
    await t.ctx.close();
  }
  await browser.close();
  srv.close();
  console.log(bad ? bad + " failed" : "all passed");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
