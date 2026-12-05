// MVP Next button after every explanation (Dec 5 fix, Tester: Q3 Next below the fold at 375). Disabling the focused
// answer box does not fire blur, so a phone keyboard stayed up and the explanation, category score and Next sat under
// it. A mocked visual viewport plays the keyboard: it opens when the answer box gets focus and closes only on a real
// blur. At 360x640, 360x740, 375x548 (iPhone SE with Safari bars), 375x667 and 390x844, right and wrong answers, Next
// must be fully on screen after each of the three MVP explanations with no page or card scrolling.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.MVPNEXT_SHOTS || "/tmp/mvp-next-shots";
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
const MOCK_VV = `(() => {
  const m = new EventTarget(), st = { h: null };
  Object.defineProperties(m, { height: { get: () => st.h == null ? innerHeight : st.h }, width: { get: () => innerWidth }, offsetTop: { value: 0 }, offsetLeft: { value: 0 }, pageTop: { get: () => scrollY }, pageLeft: { value: 0 }, scale: { value: 1 } });
  Object.defineProperty(window, "visualViewport", { get: () => m, configurable: true });
  const kb = px => { st.h = px ? innerHeight - px : null; m.dispatchEvent(new Event("resize")); dispatchEvent(new Event("resize")); };
  document.addEventListener("focusin", e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) kb(Math.round(innerHeight * 0.42)); });
  document.addEventListener("focusout", e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) kb(0); }, 250); });
})()`;
(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-mvpnext-"));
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
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: MOCK_VV });
  const waitFor = (expr, ms) => ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let v; try { v = ${expr}; } catch (e) {} if (v) return r(true); Date.now() - t > ${ms} ? r(null) : setTimeout(tick, 60); }; tick(); })`);
  const NEXT = `[...document.querySelectorAll("#app .game-body .btn.primary.big")].filter(b => /Next/.test(b.textContent)).pop()`;
  const MEASURE = `(() => { const b = ${NEXT}; if (!b) return null; const r = b.getBoundingClientRect(), vv = visualViewport, body = document.querySelector(".game-body");
    const x = r.left + r.width / 2, y = Math.min(r.bottom - 4, vv.height - 2), hit = document.elementFromPoint(x, y);
    return { label: b.textContent.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: Math.round(vv.height), scrollY: scrollY, bodyScroll: body ? body.scrollTop : 0, visible: !!hit && (hit === b || b.contains(hit)), fb: ((document.querySelector(".fb") || {}).textContent || "").trim().slice(0, 40) }; })()`;
  const sizes = [[360, 640], [360, 740], [375, 548], [375, 667], [390, 844]];
  try {
    for (const [w, h] of sizes) for (const right of [true, false]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await cdp.send("Page.navigate", { url: origin + "/index.html?preview=2026-12-05&dgtest&lang=en" });
      await waitFor("window.DGTest", 10000);
      await ev(cdp, `DGTest.at("2026-12-05", 2)`);
      await waitFor(`(() => { const b = [...document.querySelectorAll("button")].find(b => /Start/.test(b.textContent)); if (b) b.click(); return !!document.querySelector(".game-head"); })()`, 8000);
      for (let q = 0; q < 3; q++) {
        if (q === 0) {
          const pick = right ? "Simone Biles" : "Gabby Douglas";
          await waitFor(`(() => { const o = [...document.querySelectorAll("#app button")].find(b => b.textContent.includes("${pick}")); if (o) return o; const s = [...document.querySelectorAll("button")].find(b => /Start/.test(b.textContent)); if (s) s.click(); return null; })()`, 8000);
          await sleep(400);
          await ev(cdp, `[...document.querySelectorAll("#app button")].find(b => b.textContent.includes("${pick}")).click(), 1`);
        } else {
          await waitFor(`document.querySelector("form.answer .txt")`, 6000);
          await sleep(500);
          const ans = q === 1 ? (right ? "eminem" : "dr dre") : (right ? "robin williams" : "tom hanks");
          const tries = q === 2 && !right ? 3 : 1;
          for (let k = 0; k < tries; k++) {
            await ev(cdp, `(() => { const i = document.querySelector("form.answer .txt"); i.focus(); i.value = ${JSON.stringify(ans)}; i.dispatchEvent(new Event("input", { bubbles: true })); return 1; })()`);
            await sleep(150);
            await ev(cdp, `(() => { const f = document.querySelector("form.answer"), i = f && f.querySelector(".txt"); if (f && i && !i.disabled && i.value) f.requestSubmit(); return 1; })()`);
            await sleep(450);
          }
        }
        await waitFor(NEXT, 8000);
        await sleep(1500);
        const m = await ev(cdp, MEASURE);
        const tag = w + "x" + h + " " + (right ? "right" : "wrong") + " Q" + (q + 1);
        if (!m || !m.visible || m.top < 0 || m.bottom > m.vh + 1 || m.scrollY || m.bodyScroll) fail(tag + ": Next not fully on screen", m); else pass();
        if (q < 2) await ev(cdp, `(() => { const b = ${NEXT}; b.click(); return 1; })()`);
        await sleep(400);
      }
    }
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " mvp-next-fold.browser.js failures (" + checks + " checks passed)" : "mvp-next-fold.browser.js: all pass (" + checks + " checks)");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
