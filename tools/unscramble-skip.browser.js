// node tools/unscramble-skip.browser.js — 375px EN/ES shots and skip scoring checks.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SHOTS || "/workspace/skip-unscramble";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const msg = JSON.parse(ev.data); if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result || {}); } });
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
async function pause(cdp, ms) { await ev(cdp, `new Promise(r => setTimeout(r, ${ms}))`); }
async function waitFor(cdp, expr, ms = 8000) {
  return ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let hit = false; try { hit = !!(${expr}); } catch (e) {} if (hit) return r(true); if (Date.now() - t > ${ms}) return r(false); setTimeout(tick, 40); }; tick(); })`);
}
async function clickRe(cdp, re) {
  return ev(cdp, `(() => { const b = [...document.querySelectorAll("button")].find(el => ${re}.test((el.textContent || "").replace(/\\s+/g, " ").trim())); if (!b || b.disabled) return false; b.click(); return true; })()`);
}

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-uskip-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9361", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  chrome.stderr.on("data", d => { log += d; });
  chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const watch = () => { const m = log.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); chrome.stdout.on("data", watch); watch();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  async function open(url) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 667, deviceScaleFactor: 2, mobile: true });
    await cdp.send("Page.navigate", { url: origin + url });
    await pause(cdp, 500);
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    const fp = path.join(SHOTS, name);
    fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
    console.log("wrote", fp);
  }
  async function startFlip(lang) {
    await open("/index.html?preview=2026-12-03&dgtest&lang=" + lang);
    if (!await waitFor(cdp, "window.DGTest && window.DGTest.at")) throw new Error("DGTest " + lang);
    await ev(cdp, `DGTest.at("2026-12-03", 3)`);
    await pause(cdp, 450);
    const started = await clickRe(cdp, lang === "es" ? "/empezar descifra/i" : "/start unscramble/i");
    if (!started) throw new Error("start " + lang);
    if (!await waitFor(cdp, `document.querySelector(".tiles") && document.querySelector(".skip-btn")`)) throw new Error("board " + lang);
    await pause(cdp, 400);
  }
  const layoutExpr = `(() => {
    const skip = document.querySelector(".skip-btn");
    const row = document.querySelector(".flip-skip-row");
    const r = skip ? skip.getBoundingClientRect() : null;
    const buttons = [...document.querySelectorAll(".game-body .btn, .game-body .tile")].map(el => {
      const b = el.getBoundingClientRect();
      return { t: (el.textContent || "").trim(), w: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.top), x: Math.round(b.left), overflow: b.right > 375 + 1 || b.left < -1 };
    });
    return {
      title: (document.querySelector(".game-head h2") || {}).textContent || "",
      prog: (document.querySelector(".prog") || {}).textContent || "",
      skip: skip ? skip.textContent.trim() : "",
      skipBox: r ? { w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.top), x: Math.round(r.left) } : null,
      skipVisible: !!(r && r.width > 0 && r.height >= 44 && r.top >= 0 && r.bottom <= 667 && r.right <= 375 + 1),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      saved: Object.keys(localStorage).filter(k => /^dg-\\d{4}-/.test(k)),
      buttons
    };
  })()`;
  try {
    for (const lang of ["en", "es"]) {
      await startFlip(lang);
      const before = await ev(cdp, layoutExpr);
      if (before.overflow > 0) fail("overflow " + lang, before.overflow); else pass("no overflow " + lang);
      if (!before.skipVisible) fail("skip visible " + lang, before); else pass("skip visible " + lang);
      if (lang === "en" && before.skip !== "Skip") fail("skip label en", before.skip); else if (lang === "en") pass("skip label en");
      if (lang === "es" && before.skip !== "Saltar") fail("skip label es", before.skip); else if (lang === "es") pass("skip label es");
      if (!/Word 1\/6|Palabra 1\/6/.test(before.prog) || !/0/.test(before.prog)) fail("start score " + lang, before.prog); else pass("start score " + lang);
      await shot("unscramble-skip-" + lang + "-375.png");

      const timerBefore = await ev(cdp, `(document.querySelector(".timer-text") || document.querySelector(".timer") || {}).textContent || ""`);
      const skipped = await ev(cdp, `(() => { const b = document.querySelector(".skip-btn"); if (!b) return false; b.click(); b.click(); return true; })()`);
      if (!skipped) fail("click skip " + lang); else pass("click skip " + lang);
      await pause(cdp, 120);
      const mid = await ev(cdp, `(() => ({ fb: (document.querySelector(".ans-pop") || {}).textContent || "", prog: (document.querySelector(".prog") || {}).textContent || "", total: (window.DGTest && DGTest.state() && DGTest.state().partial) || 0 }))()`);
      if (!/Skipped|Saltada/i.test(mid.fb)) fail("skip banner " + lang, mid.fb); else pass("skip banner " + lang);
      await pause(cdp, 450);
      const after = await ev(cdp, layoutExpr);
      if (!/Word 2\/6|Palabra 2\/6/.test(after.prog)) fail("advanced " + lang, after.prog); else pass("advanced " + lang);
      if (!/Score 0\/1,000|Puntaje 0\/1,000/.test(after.prog.replace(/\s+/g, " "))) fail("still zero " + lang, after.prog); else pass("still zero " + lang);
      const timerAfter = await ev(cdp, `(document.querySelector(".timer-text") || document.querySelector(".timer") || {}).textContent || ""`);
      if (timerAfter && timerBefore && timerAfter === "0") fail("timer died " + lang, { timerBefore, timerAfter }); else pass("timer still running " + lang);
      await shot("unscramble-skip-" + lang + "-375-after-skip.png");
    }

    // Scoring: solve word 1, skip the rest, bank 150, preview must not save.
    await startFlip("en");
    const solved = await ev(cdp, `(() => {
      const st = DGTest.state();
      const word = st.set.wordFlip[0][0];
      const tiles = [...document.querySelectorAll(".tiles .tile")];
      const used = new Set();
      for (const ch of word.split("")) {
        const t = tiles.find((el, i) => !used.has(i) && !el.disabled && el.textContent === ch);
        if (!t) return { ok: false, word };
        used.add(tiles.indexOf(t));
        t.click();
      }
      return { ok: true, word };
    })()`);
    if (!solved || !solved.ok) fail("solve word 1", solved); else pass("solve word 1 " + solved.word);
    await pause(cdp, 500);
    const afterSolve = await ev(cdp, layoutExpr);
    if (!/Word 2\/6/.test(afterSolve.prog) || !/150/.test(afterSolve.prog)) fail("scored 150", afterSolve.prog); else pass("scored 150");
    for (let n = 0; n < 5; n++) {
      const ok = await ev(cdp, `(() => { const b = document.querySelector(".skip-btn"); if (!b) return false; b.click(); return true; })()`);
      if (!ok) { fail("skip remaining " + n); break; }
      await pause(cdp, 500);
    }
    await pause(cdp, 300);
    const endState = await ev(cdp, `(() => {
      const st = DGTest.state();
      const review = [...document.querySelectorAll(".review li")].map(li => li.textContent.trim());
      return {
        scores: st && st.scores,
        practice: st && st.practice,
        key: st && st.key,
        review,
        cat: (document.querySelector(".cat-score") || {}).textContent || "",
        saved: Object.keys(localStorage).filter(k => /^dg-\\d{4}-/.test(k) || k === "dg-stats")
      };
    })()`);
    const banked = endState.scores && endState.scores[3];
    if (banked !== 150) fail("banked 150 only", endState); else pass("banked 150 only");
    if (endState.review.length !== 6) fail("review 6", endState.review); else pass("review 6");
    if (!(endState.review[0] || "").startsWith("✓")) fail("first is hit", endState.review[0]); else pass("first is hit");
    if (!endState.review.slice(1).every(t => t.startsWith("✗"))) fail("rest are misses", endState.review); else pass("rest are misses");
    if (!endState.practice) fail("preview is practice", endState); else pass("preview is practice");
    if (endState.saved.length) fail("preview saved a day record", endState.saved); else pass("preview saved no day record");
    await shot("unscramble-skip-en-375-results.png");
  } catch (e) {
    fail("run", String(e && e.stack || e));
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("all unscramble-skip browser tests passed");
})().catch(e => { console.error(e); process.exit(1); });
