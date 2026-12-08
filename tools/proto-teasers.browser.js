// Brain Teaser prototypes in a real browser: ?proto=countflash | colorclash | slidepath,
// EN and ES at 390 (phone) and desktop. Plays each game to the end, checks the score card, the
// 1,000 cap, no JS errors, no POSTs, and that nothing is saved. Screenshots go to
// /workspace/playtest/proto-flash-clash-slide/ (override with PROTO_SHOTS).
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.PROTO_SHOTS || "/workspace/playtest/proto-flash-clash-slide";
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
async function ev(cdp, expression, ms) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, ms || 20000);
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
  return r.result ? r.result.value : undefined;
}



const sleep = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [["390", 390, 844, true], ["desktop", 1280, 860, false]];
(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-proto-"));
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
  await cdp.send("Network.enable");
  // Never reach the live board or Supabase from a test run.
  await cdp.send("Network.setBlockedURLs", { urls: ["*supabase.co*", "*dailydosetrivia.com/*"] });
  const errors = [], posts = [];
  cdp.ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push("console.error " + JSON.stringify(m.params.args.map(a => a.value || a.description)).slice(0, 300));
    if (m.method === "Page.javascriptDialogOpening") cdp.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
    if (m.method === "Network.requestWillBeSent" && !/^(GET|HEAD|OPTIONS)$/.test(m.params.request.method)) posts.push(m.params.request.method + " " + m.params.request.url);
  });
  async function open(url, w, h, mobile) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
    await cdp.send("Page.navigate", { url: origin + url });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => document.querySelector(".intro1, .game-body .btn.primary.big") ? r(true) : Date.now() - t > 12000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    await sleep(800);
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    const fp = path.join(SHOTS, name);
    fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
    console.log("shot", fp);
    return fp;
  }
  async function center(sel, i) {
    return ev(cdp, `(() => { const b = document.querySelectorAll(${JSON.stringify(sel)})[${i || 0}]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  }
  async function tapAt(c) {
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 });
  }
  async function tap(sel, i) { const c = await center(sel, i); if (!c) throw new Error("no " + sel + " " + i); await tapAt(c); }
  async function drag(from, dx, dy) {
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x, y: from.y });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: from.x, y: from.y, button: "left", clickCount: 1 });
    const steps = 6;
    for (let s = 1; s <= steps; s++) { await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x + dx * s / steps, y: from.y + dy * s / steps, button: "left", buttons: 1 }); await sleep(16); }
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: from.x + dx, y: from.y + dy, button: "left", clickCount: 1 });
  }
  const waitFor = (expr, ms) => ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let v; try { v = (${expr}); } catch (e) { v = null; } v ? r(v) : Date.now() - t > ${ms || 8000} ? r(null) : setTimeout(tick, 30); }; tick(); })`, (ms || 8000) + 5000);
  const layout = () => ev(cdp, `(() => ({ overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, vh: innerHeight, bottom: Math.round(Math.max(...[...document.querySelectorAll(".tz-play > *")].map(e => e.getBoundingClientRect().bottom))) }))()`);
  async function intro(game, lang, tag) {
    const i = await ev(cdp, `({ h: document.querySelector(".game-head h2").textContent, tag: (document.querySelector(".intro1__tag") || {}).textContent, btn: document.querySelector(".game-body .btn.primary.big").textContent, cap: document.querySelector(".intro1") ? document.querySelector(".intro1").textContent : "" })`);
    const okName = lang === "es" ? { countflash: /Conteo Flash/, colorclash: /Choque de Colores/, slidepath: /Camino Deslizante/ }[game] : { countflash: /Count Flash/, colorclash: /Color Clash/, slidepath: /Slide Path/ }[game];
    if (okName.test(i.h) && okName.test(i.btn) && /1[.,]000/.test(i.cap)) pass(tag + " intro card"); else fail(tag + " intro", i);
    await shot(game + "-intro-" + tag.split(" ").slice(1).join("-") + ".png");
    await sleep(800);
    await tap(".game-body .btn.primary.big");
  }
  async function finishCard(tag, expectMax) {
    const sc = await waitFor(`document.querySelector(".cat-score b") && document.querySelector(".cat-score b").getAttribute("data-score")`, 15000);
    const n = Number(sc);
    if (sc != null && n >= 0 && n <= 1000 && (expectMax == null || n <= expectMax)) pass(tag + " score card " + n); else fail(tag + " score card", sc);
    return n;
  }

  // ---------- Count Flash ----------
  async function countFlash(lang, size) {
    const [label, w, h, mobile] = size, tag = "countflash " + lang + "-" + label;
    await open("/index.html?proto=countflash&lang=" + lang, w, h, mobile);
    await intro("countflash", lang, tag);
    let expected = 0;
    const offsets = [0, 1, -3, 0, 40];
    for (let r = 0; r < 5; r++) {
      const n = await waitFor(`document.querySelectorAll(".cf-svg circle").length && !document.querySelector(".cf-reveal") ? document.querySelectorAll(".cf-svg circle").length : 0`, 8000);
      if (!n) { fail(tag + " flash " + r); return; }
      if (r === 2) await shot("countflash-flash-" + lang + "-" + label + ".png");
      const lay = await layout();
      if (lay.overflowX > 0) fail(tag + " horizontal overflow", lay);
      const gone = await waitFor(`!document.querySelectorAll(".cf-svg circle").length && document.querySelector(".cf-keys")`, 3000);
      if (!gone) { fail(tag + " dots hide after the flash"); return; }
      const guess = Math.max(1, n + offsets[r]);
      for (const d of String(guess)) await tap(".cf-key:not(.cf-del):not(.cf-ok)", d === "0" ? 9 : Number(d) - 1);
      if (r === 3) await shot("countflash-pad-" + lang + "-" + label + ".png");
      await tap(".cf-ok");
      expected += (await ev(cdp, `CountFlash.scoreGuess(${n}, ${guess})`));
      await waitFor(`document.querySelector(".cf-reveal")`, 3000);
      if (r === 1) await shot("countflash-reveal-" + lang + "-" + label + ".png");
    }
    const got = await finishCard(tag);
    if (got === expected) pass(tag + " total matches the rounds (" + expected + ")"); else fail(tag + " total", { got, expected });
    await shot("countflash-done-" + lang + "-" + label + ".png");
  }

  // ---------- Color Clash ----------
  async function colorClash(lang, size) {
    const [label, w, h, mobile] = size, tag = "colorclash " + lang + "-" + label;
    await open("/index.html?proto=colorclash&lang=" + lang, w, h, mobile);
    await intro("colorclash", lang, tag);
    await waitFor(`document.querySelector(".cc-word") && document.querySelector(".cc-word").dataset.ink`, 6000);
    const labels = await ev(cdp, `[...document.querySelectorAll(".cc-lab")].map(e => e.textContent).join(",")`);
    if (labels === (lang === "es" ? "ROJO,AZUL,VERDE,AMARILLO" : "RED,BLUE,GREEN,YELLOW")) pass(tag + " button labels"); else fail(tag + " labels", labels);
    let right = 0, wrong = 0, seen = 0, shotDone = false, mismatch = 0;
    const order = ["red", "blue", "green", "yellow"];
    const t0 = Date.now();
    while (Date.now() - t0 < 34000) {
      const s = await ev(cdp, `(() => { const w = document.querySelector(".cc-word"); const b = document.querySelector(".cc-btn"); return { ink: w && w.dataset.ink, word: w && w.dataset.word, text: w && w.textContent, live: !!(b && !b.disabled), ready: !!(w && w.dataset.live === "1") }; })()`);
      if (!s.live) { if (seen) break; await sleep(50); continue; }
      if (!s.ready) { await sleep(30); continue; }
      seen++;
      if (s.ink === s.word) mismatch++;
      if (seen === 6 && !shotDone) { await shot("colorclash-play-" + lang + "-" + label + ".png"); shotDone = true; }
      const lay = await layout();
      if (lay.overflowX > 0 || lay.bottom > lay.vh) fail(tag + " fits the screen", lay);
      const miss = seen % 9 === 0;
      const idx = miss ? (order.indexOf(s.ink) + 1) % 4 : order.indexOf(s.ink);
      await sleep(560);
      const c = await center(".cc-btn", idx);
      if (!c) break; // the 30 seconds ran out while "thinking"
      await tapAt(c);
      if (process.env.PROTO_DEBUG && seen < 6) console.log("dbg", JSON.stringify(s), idx, await ev(cdp, `document.querySelector(".cc-status").textContent`));
      if (miss) wrong++; else right++;
      await sleep(140);
    }
    if (mismatch === 0) pass(tag + " ink never matches the word"); else fail(tag + " ink matched word", mismatch);
    const got = await finishCard(tag);
    const status = await ev(cdp, `document.querySelector(".cc-status").textContent`);
    const m = status.match(/(\d+)\D+(\d+)\D+(\d+)/);
    const calc = m ? Math.max(0, Math.min(1000, 20 * +m[1] - 15 * +m[2])) : -1;
    if (got === calc && m && +m[2] >= 1) pass(tag + " score = 20 × right − 15 × wrong (" + status + " → " + got + ")"); else fail(tag + " score math", { got, status, right, wrong });
    await shot("colorclash-done-" + lang + "-" + label + ".png");
  }

  // ---------- Slide Path ----------
  async function slidePath(lang, size, opts) {
    const [label, w, h, mobile] = size, tag = "slidepath " + lang + "-" + label;
    await open("/index.html?proto=slidepath&lang=" + lang, w, h, mobile);
    if (opts && opts.timeout) await ev(cdp, `SlidePath.PUZZLES[1].limit = 4000, SlidePath.PUZZLES[1].fast = 1000`);
    await intro("slidepath", lang, tag);
    for (let p = 0; p < 2; p++) {
      if (p === 1) {
        await waitFor(`[...document.querySelectorAll(".game-body .btn.primary.big")].length`, 6000);
        await sleep(400);
        await tap(".game-body .btn.primary.big");
      }
      await waitFor(`document.querySelectorAll(".sp-block").length && !document.querySelector(".sp-won")`, 6000);
      await sleep(250);
      const lay = await layout();
      if (lay.overflowX > 0 || lay.bottom > lay.vh) fail(tag + " board fits", lay); else pass(tag + " puzzle " + (p + 1) + " fits (" + JSON.stringify(lay) + ")");
      if (p === 0) await shot("slidepath-start-" + lang + "-" + label + ".png");
      if (p === 1 && opts && opts.timeout) {
        const up = await waitFor(`/0/.test(document.querySelector(".sp-status").textContent) && document.querySelector(".sp-block:disabled")`, 9000);
        if (up) pass(tag + " time limit ends the puzzle at +0"); else fail(tag + " timeout");
        await shot("slidepath-timeout-" + lang + "-" + label + ".png");
        continue;
      }
      // One wasted move on puzzle 2 so the score shows below-par credit.
      const plan = await ev(cdp, `(() => { const pz = SlidePath.PUZZLES[${p}]; return SlidePath.solve(pz.pieces).path; })()`);
      const moves = p === 1 ? [[1, 2], [1, -2]].concat(plan) : plan;
      for (let k = 0; k < moves.length; k++) {
        const [piece, d] = moves[k];
        const info = await ev(cdp, `(() => { const el = document.querySelector('.sp-block[data-piece="${piece}"]'); const r = el.getBoundingClientRect(); const cell = document.querySelector(".sp-board").clientWidth / 6; return { x: r.left + Math.min(r.width, cell) / 2, y: r.top + Math.min(r.height, cell) / 2, h: el.classList.contains("sp-h"), cell }; })()`);
        await drag(info, info.h ? d * info.cell : 0, info.h ? 0 : d * info.cell);
        await sleep(160);
        if (p === 1 && k === 4) await shot("slidepath-mid-" + lang + "-" + label + ".png");
      }
      const done = await waitFor(`/\\+\\d/.test(document.querySelector(".sp-status").textContent) && document.querySelector(".sp-status").textContent`, 4000);
      const want = p === 1 ? moves.length : plan.length;
      if (done && new RegExp("\\b" + want + "\\b").test(done)) pass(tag + " puzzle " + (p + 1) + " solved: " + done); else fail(tag + " puzzle " + (p + 1), done);
    }
    const got = await finishCard(tag, opts && opts.timeout ? 400 : 1000);
    await shot("slidepath-done-" + lang + "-" + label + ".png");
    return got;
  }

  try {
    const before = await ev(cdp, `1`);
    const only = process.env.PROTO_ONLY || "";
    for (const lang of (process.env.PROTO_LANGS || "en,es").split(",")) for (const size of SIZES.filter(z => !process.env.PROTO_SIZE || z[0] === process.env.PROTO_SIZE)) {
      if (!only || only === "countflash") await countFlash(lang, size);
      if (!only || only === "colorclash") await colorClash(lang, size);
      if (!only || only === "slidepath") await slidePath(lang, size, { timeout: lang === "es" && size[0] === "desktop" });
    }
    // The final results popup opens; nothing saves.
    await sleep(900);
    const saved = await ev(cdp, `Object.keys(localStorage).filter(k => /^dg-\\d{4}-|^dg-stats|^bc-board-sent|^dg-day|^dg-streak/.test(k))`);
    if (!saved.length) pass("nothing saved to the day, stats, streak or board keys"); else fail("saved", saved);
    // A plain visit never loads the prototype files.
    await open("/index.html", 390, 844, true);
    const plain = await ev(cdp, `({ cf: !!window.CountFlash, cc: !!window.ColorClash, sp: !!window.SlidePath, kit: !!window.TeaserKit, scripts: [...document.scripts].map(s => s.src).filter(s => /count-flash|color-clash|slide-path|teaser-kit/.test(s)).length })`);
    if (!plain.cf && !plain.cc && !plain.sp && !plain.kit && !plain.scripts) pass("live page does not load the prototypes"); else fail("live page loaded prototypes", plain);
    // An unknown proto id is ignored.
    await open("/index.html?proto=nope", 390, 844, true);
    const nope = await ev(cdp, `!!document.querySelector(".hero, #countdown, .home, main#app > *") && !window.TeaserKit`);
    if (nope) pass("unknown ?proto= falls back to the normal page"); else fail("unknown proto");
  } catch (e) {
    fail("crash", e && e.stack || String(e));
  }
  if (errors.length) fail("JS errors", errors.slice(0, 8)); else pass("no JS errors");
  const outside = posts.filter(p => !p.includes("127.0.0.1"));
  if (posts.length) fail("POST requests", posts.slice(0, 8)); else pass("no POST requests");
  chrome.kill("SIGKILL");
  srv.close();
  console.log(bad ? bad + " problem(s)" : "all passed");
  process.exit(bad ? 1 : 0);
})();
