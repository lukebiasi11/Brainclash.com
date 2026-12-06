// World Rush globe aim (Dec 5 fix). Tester's live run: a place that looked centred under the ✛ scored 811 km on desktop
// and 311 km on a 375 phone, because letting go after holding still replayed the old flick (up to ~19° of glide), and a
// glide kept going after Lock in was pressed. This drives real mouse (1280x800) and touch (375x667) drags: put the pin
// target under the ✛, nudge past and back, hold still, let go, press Lock in, and requires the pin to be < 25 km from the
// point that was under the ✛ when the finger lifted. Also: a hold-then-release never glides, a fling glides <= 8°,
// Lock in pressed mid-glide freezes the globe, a tap on a gliding globe only stops it, and a wheel notch zooms <= 25%.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.GLOBE_SHOTS || "/tmp/globe-aim-shots";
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
const R = 6371, rad = Math.PI / 180;
const hav = (a, b) => { const dl = (b[1] - a[1]) * rad, dn = (b[0] - a[0]) * rad; const x = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const G = `document.querySelector(".lmap")._globe`;
const SCR = T => `(() => { const g = ${G}, r = document.querySelector(".lmap canvas.globe").getBoundingClientRect(), p = g._proj(${JSON.stringify(T)}), c = g._proj.translate(); return { x: r.left + p[0], y: r.top + p[1], cx: r.left + c[0], cy: r.top + c[1] }; })()`;
const SEEN = `(() => { const g = ${G}; return g._proj.invert(g._proj.translate()); })()`;

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-globe-"));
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
  let touch = false;
  const down = (x, y) => touch ? cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }) : cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
  const move = (x, y) => touch ? cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] }) : cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 });
  const up = (x, y) => touch ? cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [{ x, y }] }) : cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 });
  async function drag(pts, hold) { await down(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { await move(p[0], p[1]); await sleep(12); } await sleep(hold); }
  const line = (x0, y0, vx, vy, n = 10) => { const a = [[x0, y0]]; if (Math.hypot(vx, vy) < 10) a.push([x0 - 12, y0]); for (let i = 1; i <= n; i++) a.push([x0 + vx * i / n, y0 + vy * i / n]); return a; };
  async function open(w, h, isTouch) {
    touch = isTouch;
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: isTouch ? 2 : 1, mobile: isTouch });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: isTouch, maxTouchPoints: 5 });
    await cdp.send("Page.navigate", { url: origin + "/index.html?preview=2026-12-05&dgtest" });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => window.DGTest ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    await ev(cdp, `DGTest.at("2026-12-05", 0)`);
    const ok = await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { const l = document.querySelector(".lmap"); if (l && l._globe) return r(true); const b = [...document.querySelectorAll("button")].find(b => /Start/.test(b.textContent)); if (b) b.click(); Date.now() - t > 15000 ? r(false) : setTimeout(tick, 150); }; tick(); })`);
    if (!ok) throw new Error("globe never appeared");
    await sleep(900);
  }
  const target = () => ev(cdp, `(() => { const pins = DGTest.state().set.worldRush.pins, n = document.querySelector(".wr-prompt b").textContent, p = pins.find(p => p.name === n); return [p.lon, p.lat, n]; })()`);
  const lockBtn = `[...document.querySelectorAll("button")].find(b => /Lock in/.test(b.textContent))`;
  async function pressLock() { if (!(await ev(cdp, `!!(${lockBtn})`))) throw new Error("no Lock in; buttons: " + await ev(cdp, `[...document.querySelectorAll("button")].map(b => b.textContent).join(" / ")`)); const r = await ev(cdp, `(() => { const r = ${lockBtn}.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    const t = touch; touch = false; // a click is a click; the globe must freeze on its pointerdown
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: r[0], y: r[1], button: "left", buttons: 1, clickCount: 1 });
    const frozen = await ev(cdp, SEEN); await sleep(60);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: r[0], y: r[1], button: "left", buttons: 0, clickCount: 1 });
    touch = t; await sleep(250); return frozen; }
  const guess = async () => { const g = await ev(cdp, `${G}._state().guess`); return g && [g.lon, g.lat]; };
  const rot = () => ev(cdp, `${G}._state().rotate[0]`);
  const sizes = [[1280, 800, false, "desktop mouse"], [375, 667, true, "375 touch"]];
  try {
    for (const [w, h, isT, tag] of sizes) {
      await open(w, h, isT);
      for (let pin = 0; pin < 2; pin++) {
        const T = await target();
        let gain = 1;
        for (let it = 0; it < 14; it++) { // centre it the way a person would: drag, look, correct
          const s = await ev(cdp, SCR(T)), d = Math.hypot(s.x - s.cx, s.y - s.cy); if (d < 1) break;
          const vx = (s.cx - s.x) * gain, vy = (s.cy - s.y) * gain;
          await drag(line(s.cx - vx / 2 + 30, s.cy - vy / 2 + 20, vx, vy), 300); await up(s.cx, s.cy); await sleep(700);
          const s2 = await ev(cdp, SCR(T)), m = Math.hypot(s2.x - s.x, s2.y - s.y); if (m > 0.5) gain = Math.max(0.3, Math.min(4, gain * d / m));
        }
        const s = await ev(cdp, SCR(T)); const x0 = s.cx + 20, y0 = s.cy + 30; // nudge past and back, hold on it, let go
        const pts = [[x0, y0]]; for (let i = 1; i <= 5; i++) pts.push([x0 + 24 * i, y0]); for (let i = 1; i <= 5; i++) pts.push([x0 + 120 - 24 * i, y0]);
        await drag(pts, 150); const seen = await ev(cdp, SEEN); await up(x0, y0); await sleep(300);
        await pressLock(); const g = await guess();
        const err = g ? hav(g, seen) : Infinity;
        if (!(err < 25)) fail(tag + " " + T[2] + ": pin " + Math.round(err) + " km from the point under the ✛ at release"); else pass();
        if (pin === 0) { await sleep(800); await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { const b = [...document.querySelectorAll("button")].find(b => /Next pin/.test(b.textContent)); if (b) { b.click(); return r(true); } Date.now() - t > 5000 ? r(false) : setTimeout(tick, 80); }; tick(); })`);
          await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { const l = document.querySelector(".lmap"); l && l._globe && !${G}._state().guess ? r(true) : Date.now() - t > 8000 ? r(false) : setTimeout(tick, 80); }; tick(); })`); await sleep(900); }
      }
      // Glide checks on a fresh globe.
      await open(w, h, isT);
      const box = await ev(cdp, `(() => { const r = document.querySelector(".lmap canvas.globe").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      const fl = () => { const p = [[box[0] - 60, box[1]]]; for (let i = 1; i <= 8; i++) p.push([box[0] - 60 + 15 * i, box[1]]); return p; };
      let r0 = await rot(); await drag(fl(), 400); let r1 = await rot(); await up(box[0] + 60, box[1]); await sleep(1200);
      if (Math.abs(await rot() - r1) > 0.05) fail(tag + " hold-then-release still glides", (await rot()) - r1); else pass();
      r0 = await rot(); await drag(fl(), 0); r1 = await rot(); await up(box[0] + 60, box[1]); await sleep(1200);
      const gl = Math.abs(await rot() - r1); if (gl > 8.01) fail(tag + " fling glides " + gl.toFixed(1) + "°"); else pass();
      await drag(fl(), 0); await up(box[0] + 60, box[1]); await sleep(20); // Lock in mid-glide
      const frozen = await pressLock(); const g = await guess();
      if (!g || hav(g, frozen) > 25) fail(tag + " Lock in mid-glide: pin not where the ✛ was when pressed", g && hav(g, frozen)); else pass();
      const after = await rot(); await sleep(400); if (Math.abs(await rot() - after) > 0.01 && !(await ev(cdp, `${G}._state().target`))) fail(tag + " globe kept gliding after Lock in"); else pass();
    }
    // Tap on a gliding globe only stops it; wheel notch is capped.
    await open(1280, 800, false);
    const c = await ev(cdp, `(() => { const r = document.querySelector(".lmap canvas.globe").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    { const p = [[c[0] - 60, c[1]]]; for (let i = 1; i <= 8; i++) p.push([c[0] - 60 + 15 * i, c[1]]); await drag(p, 0); await up(c[0] + 60, c[1]); }
    await sleep(16); await down(c[0], c[1]); await up(c[0], c[1]); await sleep(200);
    if (await guess()) fail("tap on a gliding globe dropped a pin"); else pass();
    const k0 = await ev(cdp, `${G}._state().k`);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: c[0], y: c[1], deltaX: 0, deltaY: -1000 }); await sleep(200);
    const k1 = await ev(cdp, `${G}._state().k`); if (k1 / k0 > 1.2501) fail("one huge wheel event zoomed " + (k1 / k0).toFixed(2) + "×"); else pass();
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " globe-aim.browser.js failures (" + checks + " checks passed)" : "globe-aim.browser.js: all pass (" + checks + " checks)");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
