// MVP multi-clue reveal layout (Dec 4 fix). For every reveal question that has shipped (EN + ES) at 360x640, 360x780,
// 375x667, 390x844 and 430x932, with and without the on-screen keyboard, check that all revealed clues, the timer,
// Next clue and Lock in are on screen at once with no scrolling and no overlap, that the input is >= 16px, that nothing
// zooms, and that each new clue pops in (200 ms scale+fade, fade only under Reduce Motion) without moving the answer bar.
// The keyboard is simulated two ways: the layout viewport shrinks (older Android), and only window.visualViewport shrinks
// (iOS Safari and current Android Chrome, mocked). Screenshots: SHOTS dir (env MVP_SHOTS, default /tmp/mvp-reveal-shots).
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.MVP_SHOTS || "/tmp/mvp-reveal-shots";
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
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Mock visualViewport whose height shrinks while the layout viewport stays full (what iOS and current Android Chrome do).
const MOCK_VV = `(() => {
  const m = new EventTarget(), st = { h: null, top: 0 };
  Object.defineProperties(m, { height: { get: () => st.h == null ? innerHeight : st.h }, width: { get: () => innerWidth }, offsetTop: { get: () => st.top }, offsetLeft: { value: 0 }, pageTop: { get: () => st.top + scrollY }, pageLeft: { value: 0 }, scale: { value: 1 } });
  Object.defineProperty(window, "visualViewport", { get: () => m, configurable: true });
  window.__kb = (px, top) => { st.h = px ? innerHeight - px : null; st.top = top || 0; m.dispatchEvent(new Event("resize")); m.dispatchEvent(new Event("scroll")); };
})()`;

// Collect every shipped reveal question (all days since reveals launched, EN and ES) from the live day sets.
const COLLECT = `(() => {
  const out = [], seen = new Set();
  const walk = (o, d) => { if (!o || typeof o !== "object" || d > 6) return; if (o.type === "reveal" && Array.isArray(o.clues)) { const k = o.clues.join("|"); if (!seen.has(k)) { seen.add(k); out.push(o); } return; } for (const k in o) walk(o[k], d + 1); };
  const D = window.BCDaily;
  for (let d = D.dayOfKey("2026-11-10"); d <= D.dayOfKey("2026-12-31"); d++) { try { walk(D.getDailySet(D.keyOf(d)), 0); } catch (e) {} }
  window.__reveals = out; return out.length;
})()`;

const MEASURE = `(() => {
  const vv = window.visualViewport, top = Math.round(vv.offsetTop), bottom = top + Math.round(vv.height);
  const box = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { t: r.top, b: r.bottom, l: r.left, r: r.right, vis: cs.visibility !== "hidden" && r.height > 0 }; };
  const sc = document.querySelector(".reveal-scroll");
  return { w: innerWidth, top, bottom, scale: vv.scale, scrollX: scrollX, scrollY: scrollY, docOver: document.scrollingElement.scrollHeight - innerHeight,
    timer: box(".game-head .timer"), next: box(".clue-btn"), lock: box("form.answer .btn"), input: box("form.answer .txt"), head: box(".game-head"), prompt: box(".prompt"),
    nextShown: !!document.querySelector(".clue-btn") && !document.querySelector(".clue-btn").classList.contains("rv-off"),
    clues: [...document.querySelectorAll(".reveal-clue")].map(e => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; }),
    scrollOver: sc ? sc.scrollHeight - sc.clientHeight : null, fs: parseFloat(getComputedStyle(document.querySelector("form.answer .txt")).fontSize),
    zoomed: [...document.querySelectorAll(".game-body > *")].filter(e => e.style.zoom).length, ovx: document.documentElement.scrollWidth - document.documentElement.clientWidth };
})()`;

function verdict(m) {
  const b = [], T = m.top - 1, B = m.bottom + 1;
  const need = (n, r) => { if (!r) b.push(n + " missing"); else if (r.t < T || r.b > B) b.push(n + " off screen " + Math.round(r.t) + "-" + Math.round(r.b) + " of " + m.top + "-" + m.bottom); };
  need("timer", m.timer); need("input", m.input); need("lock", m.lock);
  if (m.nextShown) need("next", m.next);
  m.clues.forEach((c, i) => { if (c.t < T || c.b > B) b.push("clue" + (i + 1) + " off screen"); });
  if (m.scrollOver > 1) b.push("clue area scrolls by " + m.scrollOver);
  const hit = (x, y) => x && y && x.t < y.b - 1 && y.t < x.b - 1 && x.l < y.r - 1 && y.l < x.r - 1;
  if (m.nextShown && hit(m.next, m.timer)) b.push("next overlaps timer");
  if (hit(m.lock, m.input)) b.push("lock overlaps input");
  m.clues.forEach((c, i) => { if (hit(c, m.lock) || hit(c, m.input)) b.push("clue" + (i + 1) + " overlaps the answer bar"); if (i && m.clues[i - 1].b > c.t + 1) b.push("clues overlap"); if (m.head && c.t < m.head.b - 1) b.push("clue" + (i + 1) + " under the header"); if (c.l < -1 || c.r > m.w + 1) b.push("clue sideways"); });
  if (m.fs < 16) b.push("input font " + m.fs + "px (iOS zooms below 16px)");
  if (m.scale !== 1) b.push("page zoom " + m.scale);
  if (m.scrollX || m.scrollY) b.push("page scrolled " + m.scrollX + "," + m.scrollY);
  if (m.zoomed) b.push("fit pass zoomed " + m.zoomed + " blocks");
  if (m.ovx > 1) b.push("sideways overflow " + m.ovx);
  return b;
}

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-mvprv-"));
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
  let mockId = null;
  async function open(lang, w, h, mock) {
    if (mockId) { await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: mockId }); mockId = null; }
    if (mock) mockId = (await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: MOCK_VV })).identifier;
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true });
    await cdp.send("Page.navigate", { url: origin + "/index.html?preview=2026-12-05&dgtest&lang=" + lang });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => window.DGTest && window.BCDaily ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
  }
  async function start(i) {
    await ev(cdp, `window.DGTest.sportsSet([window.__reveals[${i}], window.__reveals[${i}], window.__reveals[${i}]])`);
    return ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { if (document.querySelector(".reveal-clue")) return r(true); const b = document.querySelector(".action-bar .btn, .game-body > .btn.big, .btn.primary.big"); if (b) b.click(); Date.now() - t > 8000 ? r(false) : setTimeout(tick, 60); }; tick(); })`);
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64"));
  }
  const sizes = [[360, 640, 260], [360, 780, 300], [375, 667, 270], [390, 844, 300], [430, 932, 310]];
  try {
    await open("en", 390, 844, false);
    const nEn = await ev(cdp, COLLECT);
    if (!(nEn >= 20)) fail("collected shipped reveals", nEn); else pass();
    await open("es", 390, 844, false);
    const nEs = await ev(cdp, COLLECT);
    if (!(nEs >= 20)) fail("collected ES reveals", nEs); else pass();
    console.log("reveal questions found: EN " + nEn + ", ES " + nEs);

    for (const lang of ["en", "es"]) for (const mode of ["shrink", "ios"]) for (const [w, h, kb] of sizes) for (const open_kb of [false, true]) {
      const tag = lang + " " + mode + " " + w + "x" + h + (open_kb ? " kb" : " no-kb");
      await open(lang, w, mode === "ios" ? h : h - (open_kb ? kb : 0), mode === "ios");
      const n = await ev(cdp, COLLECT);
      // Dec 5 Robin Williams first, then every other reveal (the longest clue text decides the worst case).
      const idx = [...Array(n).keys()];
      const robin = await ev(cdp, `window.__reveals.findIndex(q => /Robin Williams/i.test(q.answer))`);
      let worst = { i: -1, len: 0 };
      const lens = await ev(cdp, `window.__reveals.map(q => q.clues.join(" ").length)`);
      lens.forEach((l, i) => { if (l > worst.len) worst = { i, len: l }; });
      for (const i of idx) {
        const sample = i === robin || i === worst.i;
        if (!sample && !process.env.MVP_ALL) continue;
        if (!(await start(i))) { fail(tag + " reveal #" + i + " did not start"); continue; }
        if (mode === "ios" && open_kb) await ev(cdp, `window.__kb(${kb}, 0)`);
        await sleep(120);
        const total = await ev(cdp, `window.__reveals[${i}].clues.length`);
        let firstEl = await ev(cdp, `(window.__first = document.querySelector(".reveal-clue")) ? 1 : 0`);
        let barTop = null;
        for (let c = 1; c <= total; c++) {
          await sleep(380);
          const m = await ev(cdp, MEASURE);
          const v = verdict(m);
          if (m.clues.length !== c) v.push("expected " + c + " clues, saw " + m.clues.length);
          if (barTop != null && Math.abs(m.input.t - barTop) > 1) v.push("answer bar moved " + barTop + " -> " + m.input.t + " when clue " + c + " appeared");
          barTop = m.input.t;
          if (v.length) fail(tag + " q#" + i + " clue " + c + "/" + total, v); else pass();
          if (i === robin && lang === "en" && (c === 1 || c === total) && process.env.MVP_SHOTS) await shot(`${mode}-${w}x${h}-${open_kb ? "kb-open" : "kb-closed"}-clue${c}.png`);
          if (c < total) {
            await ev(cdp, `document.querySelector("form.answer .txt").value = "zzz"; document.querySelector("form.answer").requestSubmit(); 1`);
            await sleep(30);
            // pop: the new clue animates (rv-pop) for about 200 ms; earlier clues keep their element (not rebuilt)
            const pop = await ev(cdp, `(() => { const els = document.querySelectorAll(".reveal-clue"); const n = els[els.length - 1]; const cs = getComputedStyle(n); return { name: cs.animationName, dur: cs.animationDuration, same: els[0] === window.__first, n: els.length }; })()`);
            if (pop.name !== "rv-pop" || pop.dur !== "0.2s") fail(tag + " q#" + i + " pop animation", pop); else pass();
            if (!pop.same) fail(tag + " q#" + i + " first clue was rebuilt", pop);
          }
        }
        if (await ev(cdp, `document.querySelector(".reveal-clues") ? 0 : 1`)) fail(tag + " clues vanished");
      }
    }

    // Reduce Motion: fade only.
    await open("en", 390, 844, false);
    await ev(cdp, COLLECT);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await start(await ev(cdp, `window.__reveals.findIndex(q => /Robin Williams/i.test(q.answer))`));
    await sleep(300);
    await ev(cdp, `document.querySelector("form.answer .txt").value = "zzz"; document.querySelector("form.answer").requestSubmit(); 1`);
    await sleep(30);
    const rm = await ev(cdp, `(() => { const els = document.querySelectorAll(".reveal-clue"); const cs = getComputedStyle(els[els.length - 1]); return { name: cs.animationName, dur: cs.animationDuration, transform: cs.transform }; })()`);
    if (rm.name !== "rv-fade" || rm.dur !== "0.2s") fail("reduce motion = fade only", rm); else pass();

    // After the question ends, the page is released (no leftover pinning or viewport height override).
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });
    await open("en", 390, 844, false);
    await ev(cdp, COLLECT);
    await start(await ev(cdp, `window.__reveals.findIndex(q => /Robin Williams/i.test(q.answer))`));
    await sleep(200);
    if (!(await ev(cdp, `document.documentElement.classList.contains("rv-pin") && document.documentElement.style.getPropertyValue("--app-h") !== ""`))) fail("pinned while clue screen is up"); else pass();
    await ev(cdp, `document.querySelector("form.answer .txt").value = "robin williams"; document.querySelector("form.answer").requestSubmit(); 1`);
    await sleep(400);
    const rel = await ev(cdp, `({ pin: document.documentElement.classList.contains("rv-pin"), h: document.documentElement.style.getPropertyValue("--app-h"), compact: document.body.classList.contains("rv-compact"), live: !!document.querySelector(".rv-live") })`);
    if (rel.pin || rel.h || rel.compact || rel.live) fail("released after the answer", rel); else pass();
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " mvp-reveal-layout.browser.js failures (" + checks + " checks passed)" : "mvp-reveal-layout.browser.js: all pass (" + checks + " checks)");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
