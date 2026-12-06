// Breeze and rain must sit behind ALL results content (Competition card, leaderboard, logo,
// share buttons, rank line). Confetti may still burst over the page. Preview + dgtest, nothing posts.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.BREEZE_SHOTS || "/tmp/breeze-layer-shots";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0, checks = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = () => { checks++; };

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" }[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const msg = JSON.parse(ev.data);
      if (msg.method === "Page.javascriptDialogOpening") this.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}); if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result || {}); } });
  }
  send(method, params = {}, ms = 20000) {
    const id = ++this.next;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { this.pending.delete(id); reject(new Error("timeout " + method)); }, ms);
      this.pending.set(id, { resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); } });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}
function wsOpen(url) { const ws = new WebSocket(url); return new Promise((resolve, reject) => { ws.addEventListener("open", () => resolve(ws)); ws.addEventListener("error", () => reject(new Error("ws"))); }); }
async function ev(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
  return r.result ? r.result.value : undefined;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SCORES = [472, 200, 1000, 700, 200]; // 2,572, mid / breeze band
(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-breeze-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  chrome.stderr.on("data", d => { log += d; });
  chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const watch = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); chrome.stdout.on("data", watch); watch();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  const sizes = [[360, 740], [375, 667], [390, 844]];
  try {
    for (const [w, h] of sizes) {
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await cdp.send("Page.navigate", { url: origin + "/index.html?preview=2026-12-05&dgtest&lang=en" });
      await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => window.DGTest ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
      await ev(cdp, `DGTest.completionPopup("2026-12-05", ${JSON.stringify(SCORES)}, { practice: true, fx: "breeze", immediate: true })`);
      const overlay = await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => {
        const c = document.querySelector("canvas.breeze-layer, canvas.fx-canvas");
        const modal = document.querySelector(".result-modal");
        const card = document.querySelector(".result-modal__card");
        const see = [...document.querySelectorAll(".result-modal button, .result-modal a")].find(b => /See results/i.test(b.textContent));
        const score = document.querySelector(".result-modal__score");
        if (!c || !modal || !card || !see || !document.body.classList.contains("fx-breeze")) {
          return Date.now() - t > 8000 ? r({ missing: true, body: document.body.className, hasModal: !!modal }) : setTimeout(tick, 50);
        }
        const z = el => parseInt(getComputedStyle(el).zIndex, 10) || 0;
        const pe = getComputedStyle(c).pointerEvents;
        const br = see.getBoundingClientRect();
        const hit = document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2);
        r({ zModal: z(modal), zCard: z(card), zCanvas: z(c), pe, hit: hit && (hit === see || see.contains(hit) || (hit.closest && hit.closest(".result-modal__card"))), fx: card.getAttribute("data-fx") });
      }; tick(); })`);
      const tag = w + "x" + h;
      if (!overlay || overlay.missing || overlay.fx !== "breeze") fail(tag + " overlay breeze never appeared", overlay);
      else if (!(overlay.zModal > overlay.zCanvas && overlay.zCard > overlay.zCanvas)) fail(tag + " overlay card not above tumbleweeds", overlay);
      else if (overlay.pe !== "none") fail(tag + " fx canvas still captures pointers", overlay);
      else if (!overlay.hit) fail(tag + " See results not on top of weeds", overlay);
      else pass();
      const STACK = `(() => {
        const z = el => { if (!el) return null; const n = parseInt(getComputedStyle(el).zIndex, 10); return Number.isFinite(n) ? n : 0; };
        const canvas = document.querySelector("canvas.breeze-layer, canvas.rain-layer, canvas.fx-canvas:not(.confetti-canvas)");
        const confetti = document.querySelector("canvas.confetti-canvas");
        const g1 = document.getElementById("results-g1") || document.querySelector(".g1-card");
        const board = document.querySelector("[data-day-board], .board, #day-board");
        const logo = document.querySelector(".hero.small");
        const row = document.querySelector(".share-row");
        const final = document.querySelector(".final");
        const rank = document.querySelector(".board-rankline");
        if (g1) g1.scrollIntoView({ block: "center" });
        const zCanvas = z(canvas);
        const bits = [logo, row, final, g1, board, rank].filter(Boolean);
        const behind = bits.every(el => z(el) > zCanvas);
        return {
          zCanvas, zConfetti: z(confetti), zLogo: z(logo), zRow: z(row), zFinal: z(final),
          zG1: z(g1), zBoard: z(board), zRank: z(rank), pe: canvas && getComputedStyle(canvas).pointerEvents,
          fx: final && final.getAttribute("data-fx"), body: document.body.className, behind,
          hasG1: !!g1, hasBoard: !!board
        };
      })()`;

      async function resultsFx(kind, scores) {
        await ev(cdp, `DGTest.openResults("2026-12-05", ${JSON.stringify(scores).replace('`','')}, { practice: true, fx: "${kind}", immediate: true })`);
        const info = await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => {
          const c = document.querySelector("${kind}" === "confetti" || "${kind}" === "finale" ? "canvas.confetti-canvas" : "${kind}" === "rain" ? "canvas.rain-layer, canvas.fx-canvas" : "canvas.breeze-layer, canvas.fx-canvas");
          if (!c) return Date.now() - t > 6000 ? r({ missing: true, body: document.body.className }) : setTimeout(tick, 40);
          const g1 = document.getElementById("results-g1");
          if (g1) g1.scrollIntoView({ block: "center" });
          r(${STACK});
        }; tick(); })`);
        return info;
      }

      const breeze = await resultsFx("breeze", [472, 200, 750, 700, 200]);
      if (!breeze || breeze.missing) fail(tag + " results breeze never appeared", breeze);
      else if (!(breeze.behind && breeze.hasG1 && breeze.pe === "none" && breeze.zCanvas < 0)) fail(tag + " breeze not behind all results content", breeze);
      else pass();
      const g1Hit = await ev(cdp, `(() => { const g = document.getElementById("results-g1") || document.querySelector(".g1-card"); if (!g) return false; g.scrollIntoView({ block: "center" }); const r = g.getBoundingClientRect(); const el = document.elementFromPoint(r.left + 24, r.top + 48); return !!(el && (el === g || (el.closest && el.closest("#results-g1, .g1-card")))); })()`);
      if (!g1Hit) fail(tag + " Competition card not on top of weeds at its left edge", g1Hit);
      else pass();
      const boardEl = await ev(cdp, `(() => { const b = document.querySelector("[data-day-board]"); if (b) b.scrollIntoView({ block: "center" }); return ${STACK}; })()`);
      if (!(boardEl && boardEl.behind && (boardEl.hasBoard ? boardEl.zBoard > boardEl.zCanvas : true))) fail(tag + " leaderboard not above breeze", boardEl);
      else pass();

      const rain = await resultsFx("rain", [300, 300, 300, 300, 300]);
      if (!rain || rain.missing) fail(tag + " results rain never appeared", rain);
      else if (!(rain.behind && rain.hasG1 && rain.pe === "none" && rain.zCanvas < 0)) fail(tag + " rain not behind all results content", rain);
      else pass();

      const confetti = await resultsFx("confetti", [800, 800, 800, 800, 751]);
      if (!confetti || confetti.missing) fail(tag + " results confetti never appeared", confetti);
      else if (!(confetti.zConfetti >= 2001)) fail(tag + " confetti should still burst over the page", confetti);
      else pass();
    }
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " breeze-layer.browser.js failures (" + checks + " checks passed)" : "breeze-layer.browser.js: all pass (" + checks + " checks)");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
