// Memory Match (slot 5, 2026-12-01) in a real browser: EN/ES at 360/375/390 and desktop,
// a full win, a timeout, tap guards, no JS errors, ?preview saves nothing, day total 5,000.
// Screenshots go to /workspace/memory-match/ (override with MM_SHOTS).
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.MM_SHOTS || "/workspace/memory-match";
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


const DAY = "2026-12-01";
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-mm-"));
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
    await cdp.send("Page.navigate", { url: origin + url });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => document.querySelector(".game-body, .hero, #countdown") ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    await sleep(300);
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    const fp = path.join(SHOTS, name);
    fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
    console.log("shot", fp);
  }
  async function tapCard(i) {
    const c = await ev(cdp, `(() => { const b = document.querySelectorAll(".mm-card")[${i}]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!c) throw new Error("no card " + i);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 });
  }
  const st = () => ev(cdp, `(() => { const cs = [...document.querySelectorAll(".mm-card")]; return { up: cs.filter(c => c.classList.contains("up")).length, matched: cs.filter(c => c.classList.contains("matched")).length, hud: [...document.querySelectorAll(".mm-chip")].map(c => c.textContent), msg: (document.querySelector(".mm-msg") || {}).textContent, title: (document.querySelector(".game-head h2") || {}).textContent }; })()`);
  const layoutInfo = () => ev(cdp, `(() => { const g = document.querySelector(".mm-grid"), cards = [...document.querySelectorAll(".mm-card")]; const vh = innerHeight; const r = g.getBoundingClientRect(); const last = cards[15].getBoundingClientRect(); const body = document.querySelector(".game-body");
    return { vw: innerWidth, vh, grid: Math.round(r.width), cardW: Math.round(cards[0].getBoundingClientRect().width), lastBottom: Math.round(last.bottom), overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, pageScroll: document.scrollingElement.scrollHeight - innerHeight, bodyScroll: body.scrollHeight - body.clientHeight, zoom: [...body.children].map(k => k.style.zoom || "").join(",") }; })()`);
  async function toSlot5(lang, w, h, mobile) {
    await open("/index.html?preview=" + DAY + "&dgtest&lang=" + lang, w, h, mobile);
    await ev(cdp, `DGTest.at("${DAY}", 4)`);
    await sleep(400);
  }
  async function startGame() {
    await ev(cdp, `(() => { const b = document.querySelector(".game-body .btn.primary.big"); b.click(); })()`);
    await sleep(700); // past the 300 ms button guard
    const ok = await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => document.querySelector(".mm-grid") ? r(true) : Date.now() - t > 6000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    return ok;
  }
  const lsKeys = () => ev(cdp, `Object.keys(localStorage).filter(k => /^dg-\\d{4}-|^dg-stats|^bc-board-sent|^dg-day/.test(k))`);
  try {
    await open("/index.html?preview=" + DAY + "&dgtest", 375, 667, true);
    const cfg = await ev(cdp, `({ on: MemoryMatch.on("${DAY}"), offNext: MemoryMatch.on("2026-12-02"), offPrev: MemoryMatch.on("2026-11-30"), cap: DGTest.cap("${DAY}", 4), day: [0,1,2,3,4].reduce((a, i) => a + DGTest.cap("${DAY}", i), 0), name: BCDaily && window.DGScore.slot5Name("${DAY}"), cs: DGScore.slot5Name("2026-11-30"), win: typeof window.MemoryMatch.run })`);
    if (cfg.on && !cfg.offNext && !cfg.offPrev && cfg.cap === 1000 && cfg.day === 5000 && cfg.name === "Memory Match" && cfg.cs === "City Street" && cfg.win === "function") pass("schedule 12/1 only, cap 1000, day 5000, labels"); else fail("schedule", cfg);
    const before = await lsKeys();

    // Intro card, EN 375.
    await toSlot5("en", 375, 667, true);
    const intro = await ev(cdp, `({ h: document.querySelector(".game-head h2").textContent, txt: document.querySelector(".intro").textContent, btn: document.querySelector(".game-body .btn.primary.big").textContent })`);
    const callout = await ev(cdp, `(() => { const c = document.querySelector(".mm-peek-callout"); if (!c) return null; const r = c.getBoundingClientRect(); return { text: c.textContent, bold: getComputedStyle(c.querySelector("b")).fontWeight, visible: r.top >= 0 && r.bottom <= innerHeight && r.height > 0 }; })()`);
    if (callout && /Heads up: you get 1\.5 seconds to see every card before they flip\. Memorize fast!/.test(callout.text) && +callout.bold >= 700 && callout.visible) pass("EN peek callout bold and visible"); else fail("EN callout", callout);
    if (/Memory Match/.test(intro.h) && /8 pairs/.test(intro.txt) && /1,000/.test(intro.txt) && /Memory Match/.test(intro.btn)) pass("EN intro"); else fail("EN intro", intro);
    await shot("intro-en-375.png");

    // Full win with guard taps, EN 375.
    if (!(await startGame())) fail("EN grid"); else pass("EN grid mounted");
    await ev(cdp, `(() => { const S = window.__mm = { sizes: new Set(), cards: new Set(), anims: new Set(), pops: 0, bumps: 0, stop: false };
      const tick = () => { if (S.stop) return; const g = document.querySelector(".mm-grid"); if (g && !g.closest("[hidden]")) { S.sizes.add(Math.round(g.getBoundingClientRect().width)); document.querySelectorAll(".mm-card").forEach(c => S.cards.add(Math.round(c.getBoundingClientRect().width))); }
        document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if (t && t.closest && t.closest(".mm-play")) S.anims.add((a.animationName || a.transitionProperty || "anim") + "@" + (t.className || "")); });
        if (document.querySelector(".pts-pop")) S.pops++; if (document.querySelector(".runtotal b.bump")) S.bumps++; requestAnimationFrame(tick); };
      tick(); })()`);
    await sleep(700);
    let s = await st();
    if (s.up === 16) pass("peek shows all 16"); else fail("peek", s);
    await shot("peek-en-375.png");
    await tapCard(0);
    s = await st();
    if (s.up === 16 && s.matched === 0) pass("taps ignored during peek"); else fail("peek tap", s);
    await sleep(1500);
    s = await st();
    if (s.up === 0) pass("cards flip down after peek"); else fail("flip down", s);
    const cards = await ev(cdp, `MemoryMatch.playFor("${DAY}").cards`);
    const dom = await ev(cdp, `[...document.querySelectorAll(".mm-card .mm-emoji")].map(e => e.textContent)`);
    const want = cards.map(id => ({ guitar: "🎸", rocket: "🚀", pizza: "🍕", balloon: "🎈", key: "🔑", gem: "💎", cactus: "🌵", melon: "🍉", dice: "🎲", magnet: "🧲", hat: "🎩", clock: "⏰" }[id]));
    if (JSON.stringify(dom) === JSON.stringify(want)) pass("DOM board equals seeded deal"); else fail("deal", { dom, want });
    const pairsOf = {}; cards.forEach((c, i) => (pairsOf[c] = pairsOf[c] || []).push(i));
    const pairs = Object.values(pairsOf);
    // one miss: first card of pair 0 + first card of pair 1
    await tapCard(pairs[0][0]); await tapCard(pairs[0][0]);
    s = await st();
    if (s.up === 1) pass("double tap on one card counts once"); else fail("double tap", s);
    await tapCard(pairs[1][0]);
    await tapCard(pairs[2][0]); // third tap while two are showing
    s = await st();
    if (s.up === 2 && /Moves 1/.test(s.hud.join("|"))) pass("third tap ignored while two cards are up"); else fail("third tap", s);
    await shot("miss-en-375.png");
    await sleep(800);
    s = await st();
    if (s.up === 0) pass("miss flips back after ~700 ms"); else fail("flip back", s);
    // match pair 0
    await tapCard(pairs[0][0]); await tapCard(pairs[0][1]);
    await sleep(320);
    await tapCard(pairs[0][0]); // tap matched card
    s = await st();
    if (s.matched === 2 && s.up === 2) pass("tap on matched card ignored"); else fail("matched tap", s);
    for (let p = 1; p < 4; p++) { await tapCard(pairs[p][0]); await tapCard(pairs[p][1]); await sleep(320); }
    s = await st();
    const lay = await layoutInfo();
    await shot("mid-game-en-375.png");
    if (s.matched === 8 && /Pairs 4 of 8/.test(s.hud.join("|"))) pass("mid-game HUD " + s.hud.join(" | ")); else fail("mid HUD", s);
    for (let p = 4; p < 8; p++) { await tapCard(pairs[p][0]); await tapCard(pairs[p][1]); await sleep(320); }
    await sleep(500);
    s = await st();
    const live = await ev(cdp, `DGTest.state().partial`);
    await shot("win-reveal-en-375.png");
    const smp = await ev(cdp, `(() => { const S = window.__mm; return { sizes: [...S.sizes], cards: [...S.cards], anims: [...S.anims], pops: S.pops, bumps: S.bumps }; })()`);
    const badAnim = smp.anims.filter(a => !/^transform@mm-inner|^background-color@mm-face|^border(-[a-z]+)?-color@mm-face/.test(a));
    if (smp.sizes.length === 1 && smp.cards.length === 1 && !badAnim.length && !smp.pops && !smp.bumps) pass("normal play: board " + smp.sizes[0] + "px and cards " + smp.cards[0] + "px never change; only flip/colour transitions; no +N pop or bump"); else fail("no-shrink/no-blink", { smp, badAnim });
    if (/Board cleared/.test(s.msg)) pass("win reveal shows board cleared"); else fail("win msg", s);
    await sleep(2200);
    const done = await ev(cdp, `({ score: (document.querySelector(".cat-score b") || {}).dataset ? document.querySelector(".cat-score b").dataset.score : null, scores: DGTest.state().scores, next: (document.querySelector(".game-body > .btn.primary.big") || {}).textContent, sum: document.querySelector(".mm-summary") && document.querySelector(".mm-summary").textContent })`);
    if (done.scores.length === 5 && done.scores[4] >= 950 && done.scores[4] <= 1000) pass("win committed " + done.scores[4] + " (1 miss, free) · " + done.sum); else fail("win score", done);
    await sleep(1500);
    const pop = await ev(cdp, `(() => { const t = document.body.innerText; return { has5000: /5,000/.test(t), popup: !!document.querySelector(".results-pop, .modal, dialog, .final, [role=dialog]") }; })()`);
    await shot("win-end-en-375.png");
    if (pop.has5000) pass("day-complete shows out of 5,000"); else fail("day complete", pop);

    // Layout at 360/375/390 (EN) and desktop, no scroll.
    for (const [w, h, mob, tag] of [[360, 640, true, "360"], [375, 667, true, "375"], [390, 844, true, "390"], [1280, 800, false, "desktop"]]) {
      await toSlot5("en", w, h, mob);
      await startGame();
      await sleep(2300);
      const L = await layoutInfo();
      const ok = L.overflowX <= 1 && L.pageScroll <= 1 && L.bodyScroll <= 1 && L.lastBottom <= L.vh && L.cardW >= (mob ? 60 : 80);
      if (ok) pass("layout " + tag + " " + JSON.stringify(L)); else fail("layout " + tag, L);
      if (tag === "desktop") {
        const pc = await ev(cdp, `MemoryMatch.playFor("${DAY}").cards`);
        const a = pc.indexOf(pc[0], 1);
        await tapCard(0); await tapCard(a); await sleep(350);
        const d = await st();
        if (d.matched === 2) pass("desktop mouse match"); else fail("desktop mouse", d);
        await shot("mid-game-en-desktop.png");
      }
    }

    // ES at 375 and desktop.
    for (const [w, h, mob, tag] of [[375, 667, true, "375"], [1280, 800, false, "desktop"]]) {
      await toSlot5("es", w, h, mob);
      const ih = await ev(cdp, `({ h: document.querySelector(".game-head h2").textContent, txt: document.querySelector(".intro").textContent, btn: document.querySelector(".game-body .btn.primary.big").textContent })`);
      const co = await ev(cdp, `(() => { const c = document.querySelector(".mm-peek-callout"); if (!c) return null; const r = c.getBoundingClientRect(); return { text: c.textContent, bold: getComputedStyle(c.querySelector("b")).fontWeight, visible: r.top >= 0 && r.bottom <= innerHeight && r.height > 0 }; })()`);
      if (co && /Atención: tienes 1\.5 segundos para ver todas las cartas antes de que se volteen\. ¡Memoriza rápido!/.test(co.text) && +co.bold >= 700 && co.visible) pass("ES peek callout bold and visible " + tag); else fail("ES callout " + tag, co);
      if (/Memoria/.test(ih.h) && /parejas/.test(ih.txt) && /Memoria/.test(ih.btn)) pass("ES intro " + tag); else fail("ES intro " + tag, ih);
      if (tag === "375") await shot("intro-es-375.png");
      await startGame();
      await sleep(2300);
      const pc = await ev(cdp, `MemoryMatch.playFor("${DAY}").cards`);
      const pp = {}; pc.forEach((c, i) => (pp[c] = pp[c] || []).push(i));
      const ps = Object.values(pp);
      for (let p = 0; p < 3; p++) { await tapCard(ps[p][0]); await tapCard(ps[p][1]); await sleep(320); }
      await tapCard(ps[3][0]); await tapCard(ps[4][0]); await sleep(100);
      const e = await st();
      const L = await layoutInfo();
      const esOk = /Parejas 3 de 8/.test(e.hud.join("|")) && /Jugadas 4/.test(e.hud.join("|")) && /Fallo/.test(e.msg) && /Memoria/.test(e.title) && L.pageScroll <= 1 && L.bodyScroll <= 1 && L.lastBottom <= L.vh;
      if (esOk) pass("ES mid-game " + tag + " " + e.hud.join(" | ") + " · " + e.msg); else fail("ES mid " + tag, { e, L });
      await shot("mid-game-es-" + tag + ".png");
      if (tag === "desktop") {
        await sleep(800);
        for (let p = 3; p < 8; p++) { await tapCard(ps[p][0]); await tapCard(ps[p][1]); await sleep(320); }
        await sleep(600);
        await shot("win-reveal-es-desktop.png");
        await sleep(3200);
        const es = await ev(cdp, `({ scores: DGTest.state().scores, t: document.body.innerText })`);
        if (es.scores[4] >= 950 && /5,000|5\.000/.test(es.t)) pass("ES desktop win " + es.scores[4]); else fail("ES win", es.scores);
        await shot("win-end-es-desktop.png");
      }
    }

    // Timeout, EN 375: find 2 pairs, make 6 misses, then let the clock run out.
    await toSlot5("en", 375, 667, true);
    await startGame();
    await sleep(2300);
    const tc = await ev(cdp, `MemoryMatch.playFor("${DAY}").cards`);
    const tp = {}; tc.forEach((c, i) => (tp[c] = tp[c] || []).push(i));
    const tps = Object.values(tp);
    for (let p = 0; p < 2; p++) { await tapCard(tps[p][0]); await tapCard(tps[p][1]); await sleep(320); }
    for (let m = 0; m < 6; m++) { await tapCard(tps[2 + (m % 3)][0]); await tapCard(tps[5][0]); await sleep(780); }
    const mid = await st();
    console.log("timeout run before clock end:", mid.hud.join(" | "));
    const pre = await ev(cdp, `({ low: !!document.querySelector(".mm-time.low"), anims: document.getAnimations().filter(a => a.animationName).map(a => a.animationName + "@" + (a.effect.target.className || a.effect.target.tagName) + (a.effect.pseudoElement || "")) })`);
    if (!pre.low && !pre.anims.length) pass("no urgency effect with more than 10 s left"); else fail("early urgency", pre);
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { const x = document.querySelector(".mm-time"); return x && parseInt(x.textContent, 10) <= 8 ? r(true) : Date.now() - t > 65000 ? r(false) : setTimeout(tick, 100); }; tick(); })`, 70000);
    const late = await ev(cdp, `({ low: !!document.querySelector(".mm-time.low"), names: document.getAnimations().filter(a => a.animationName).map(a => a.animationName + "@" + a.effect.target.className), t: document.querySelector(".mm-time").textContent })`);
    if (late.low && late.names.length && late.names.every(n => /^mm-glow@mm-chip mm-time low/.test(n))) pass("final 10 s: only the timer glows (" + late.t + ")"); else fail("last-10s", late);
    await shot("last10-en-375.png");
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => /Time!/.test((document.querySelector(".mm-msg") || {}).textContent || "") ? r(true) : Date.now() - t > 65000 ? r(false) : setTimeout(tick, 200); tick(); })`, 70000).catch(() => false);
    await sleep(300);
    const to = await st();
    await shot("timeout-reveal-en-375.png");
    if (/Time!/.test(to.msg) && to.up === 16) pass("timeout reveals whole board"); else fail("timeout reveal", to);
    await sleep(2200);
    const tsc = await ev(cdp, `DGTest.state().scores`);
    // 2 pairs = 200, 6 misses - 4 free = 2 x 15 = 30, no time bonus -> 170
    if (tsc.length === 5 && tsc[4] === 170) pass("timeout score 170 (200 - 30, no bonus)"); else fail("timeout score", tsc);
    await shot("timeout-end-en-375.png");

    // ES desktop: last-10s screenshot.
    await toSlot5("es", 1280, 800, false);
    await startGame();
    await sleep(2300);
    const ec = await ev(cdp, `MemoryMatch.playFor("${DAY}").cards`);
    const ep = {}; ec.forEach((c, i) => (ep[c] = ep[c] || []).push(i));
    const eps = Object.values(ep);
    for (let p = 0; p < 3; p++) { await tapCard(eps[p][0]); await tapCard(eps[p][1]); await sleep(320); }
    await shot("mid-game-es-desktop.png");
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { const x = document.querySelector(".mm-time"); return x && parseInt(x.textContent, 10) <= 8 ? r(true) : Date.now() - t > 65000 ? r(false) : setTimeout(tick, 100); }; tick(); })`, 70000);
    const el = await ev(cdp, `({ low: !!document.querySelector(".mm-time.low"), hud: [...document.querySelectorAll(".mm-chip")].map(c => c.textContent).join(" | ") })`);
    if (el.low && /Parejas 3 de 8/.test(el.hud)) pass("ES desktop final 10 s " + el.hud); else fail("ES last10", el);
    await shot("last10-es-desktop.png");
    await sleep(9500);

    // Real preview (no dgtest): play the whole day in order is long; check slot-5 label on home + no writes.
    await open("/index.html?preview=" + DAY, 375, 667, true);
    const after = await lsKeys();
    if (JSON.stringify(before) === JSON.stringify(after) && !after.some(k => k.indexOf("dg-" + DAY) === 0)) pass("?preview saved no score (" + JSON.stringify(after) + ")"); else fail("preview writes", { before, after });
    if (!posts.length) pass("no POST/PUT requests"); else fail("network writes", posts);
    if (!errors.length) pass("no JS errors"); else fail("js errors", errors);
  } catch (e) {
    fail("crash", e.stack || String(e));
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
    console.log(bad ? bad + " failed" : "all memory-match browser checks passed");
    process.exit(bad ? 1 : 0);
  }
})();
