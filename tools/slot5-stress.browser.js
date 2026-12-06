// Slot-5 stress test in a real browser (phone emulation, touch, 6x slow CPU): Reaction Tap (12/03),
// Cup Shuffle + Track the Dot (12/02), Memory Match (12/05) and City Street (12/04, 11/30). Covers switching apps mid-round (page hidden and frozen),
// rotating the phone mid-round, double taps, Reduce Motion, and three games back to back in one page.
// Circles, cups and dots must not move or expire while the page is hidden, nothing may render
// outside the arena, a perfect player must score 1,000, and there must be no JS errors.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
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
(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-s5-"));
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
  await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: true });
  const errors = [];
  cdp.ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push("console.error " + JSON.stringify(m.params.args.map(a => a.value || a.description)).slice(0, 300));
    if (m.method === "Page.javascriptDialogOpening") cdp.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  });
  const W = 390, H = 844;
  async function metrics(w, h) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 3, mobile: true, screenOrientation: w > h ? { type: "landscapePrimary", angle: 90 } : { type: "portraitPrimary", angle: 0 } });
  }
  await metrics(W, H);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  async function tap(x, y) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  async function waitFor(expr, ms) {
    return ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let v = false; try { v = (${expr}); } catch (e) {} v ? r(true) : Date.now() - t > ${ms || 20000} ? r(false) : setTimeout(tick, 40); }; tick(); })`, (ms || 20000) + 5000);
  }
  async function pressButton(rx) {
    const ok = await waitFor(`[...document.querySelectorAll(".game-body button")].some(b => !b.disabled && ${rx}.test(b.textContent))`);
    if (!ok) throw new Error("no button " + rx);
    await sleep(450); // past the 300 ms button guard
    const c = await ev(cdp, `(() => { const b = [...document.querySelectorAll(".game-body button")].filter(b => !b.disabled && ${rx}.test(b.textContent)).pop(); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return { x, y, ok: !!(top && (top === b || b.contains(top))), top: top ? top.className : null }; })()`);
    if (!c.ok) throw new Error("button " + rx + " is covered by " + c.top);
    await tap(c.x, c.y);
  }
  // Switching apps: the page reports hidden and the renderer is frozen (no timers, no frames).
  async function away(ms) {
    await ev(cdp, `(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); })()`);
    await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
    await sleep(ms);
    await cdp.send("Page.setWebLifecycleState", { state: "active" });
    await ev(cdp, `(() => { delete document.visibilityState; document.dispatchEvent(new Event("visibilitychange")); })()`);
    await cdp.send("Page.bringToFront");
  }
  const snap = () => ev(cdp, `({ dots: [...document.querySelectorAll(".ee-arena g[data-dot]")].map(g => g.getAttribute("transform")), cups: [...document.querySelectorAll(".ee-cup")].map(c => c.style.transform), ring: document.querySelectorAll(".ee-ring.on").length, live: document.querySelectorAll(".rt-dot:not([data-hit])").length, phase: document.body.dataset.phase || "" })`);
  const nums = s => (String(s || "").match(/-?[\d.]+/g) || []).map(Number);
  const moved = (a, b) => { let m = 0; ["dots", "cups"].forEach(k => a[k].forEach((p, i) => { const x = nums(p), y = nums(b[k][i]); if (x.length >= 2 && y.length >= 2) m = Math.max(m, Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1])); })); return m; };

  // Long session: the next game starts in the same page once the last one's results are up.
  async function fresh(day) {
    await sleep(2500);
    await ev(cdp, `(() => { document.querySelectorAll(".result-modal").forEach(m => m.remove()); DGTest.at("${day}", 4); })()`);
  }
  const lastDetail = `(() => { const s = DGTest.state(); return { score: s.scores[4], detail: s.details[s.details.length - 1] }; })()`;
  async function playReaction(day, opts) {
    await fresh(day);
    await pressButton(/^Start Reaction Tap$/i);
    await pressButton(/^Start$/i);
    let off = 0, didAway = false, didTurn = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      const st = await ev(cdp, `(() => { const a = document.querySelector(".rt-arena"); const s = DGTest.state(); if (!a) return { n: s.scores.length, dots: [] }; const r = a.getBoundingClientRect();
        return { n: s.scores.length, round: a.getAttribute("data-rt-round"), dots: [...a.querySelectorAll(".rt-dot[data-kind=good]:not([data-hit])")].map(el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, inside: b.left >= r.left - 1 && b.right <= r.right + 1 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1 }; }) }; })()`);
      if (st.n >= 5) break;
      if (opts.away && !didAway && st.round === "2" && st.dots.length) {
        didAway = true;
        const a = await snap(); await away(opts.away); const b = await snap();
        if (b.live >= a.live) pass(day + " Reaction Tap: no circle expired while the page was hidden"); else fail(day + " Reaction Tap circles expired while hidden", { a: a.live, b: b.live });
        continue;
      }
      if (opts.turn && !didTurn && st.round === "2" && st.dots.length) { didTurn = true; await metrics(H, W); await sleep(60); continue; }
      for (const d of st.dots) { if (!d.inside) { off++; continue; } await tap(d.x, d.y); if (opts.double) await tap(d.x, d.y); }
      await sleep(25);
    }
    if (didTurn) await metrics(W, H);
    const s = await ev(cdp, lastDetail);
    const label = day + " Reaction Tap " + JSON.stringify(opts);
    if (s.score === 1000 && s.detail === "12/12/0|14/14/0|16/16/0") pass(label + ": perfect play scores 1,000"); else fail(label + " score", s);
    if (off === 0) pass(label + ": every circle stayed inside the arena"); else fail(label + " circles outside the arena", off);
  }

  async function playBrainTeaser(day, opts) {
    await fresh(day);
    await pressButton(/^Start Brain Teaser$/i);
    await pressButton(/^Start$/i);
    const label = day + " Brain Teaser " + JSON.stringify(opts);
    if (day >= "2026-12-06") {
      // Path Recall (12/06 on): a 6-step then a 7-step round, every square tapped in order. Cup Shuffle must never show.
      for (let i = 0; i < 2; i++) {
        if (opts.away && i === 1) {
          await waitFor(`document.body.dataset.phase === "path-1-show" && !!document.querySelector(".pr-cell.lit")`, 20000);
          const lit = await ev(cdp, `document.querySelector(".pr-cell.lit").dataset.cell`);
          await away(opts.away);
          const still = await ev(cdp, `document.body.dataset.phase + "|" + ((document.querySelector(".pr-cell.lit") || {}).dataset || {}).cell`);
          if (still === "path-1-show|" + lit) pass(label + ": the lit square waits while hidden"); else fail(label + " path moved on while hidden", { lit, still });
        }
        if (!(await waitFor(`document.body.dataset.phase === "path-${i}-pick"`, 30000))) throw new Error("path never finished lighting " + i);
        const cells = await ev(cdp, `PERC.debug.path[${i}].path.map(c => { const r = document.querySelector('.pr-cell[data-cell="' + c + '"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, vis: r.top >= 0 && r.bottom <= innerHeight }; })`);
        if (cells.every(c => c.vis && c.w >= 44)) pass(label + ": round " + (i + 1) + " squares are on screen and at least 44px"); else fail(label + " path squares off screen or small", cells);
        for (const c of cells) { await tap(c.x, c.y); if (opts.double) await tap(c.x, c.y); await sleep(60); }
        if (!(await waitFor(`document.body.dataset.phase === "path-${i}-reveal"`, 5000))) throw new Error("path round did not end " + i);
        if (i < 1) await pressButton(/Next round/);
      }
      const pr = await ev(cdp, `PERC.debug.path.map(d => d.pts).join("/")`);
      if (pr === "150/225") pass(label + ": a perfect path scores 150/225"); else fail(label + " path points", pr);
      if (await ev(cdp, `!/Cup Shuffle|Vasos/.test(document.body.innerText) && !document.querySelector(".ee-cup")`)) pass(label + ": no Cup Shuffle"); else fail(label + " Cup Shuffle showed");
    } else {
    if (opts.away) {
      await waitFor(`document.body.dataset.phase === "cups-0-shuffle"`, 20000); await sleep(700);
      const a = await snap(); await away(opts.away); const b = await snap();
      if (moved(a, b) < 25) pass(label + ": cups hold still while hidden"); else fail(label + " cups moved while hidden", moved(a, b));
    }
    if (!(await waitFor(`document.body.dataset.phase === "cups-0-pick"`, 40000))) throw new Error("cups never stopped");
    const cup = await ev(cdp, `(() => { const r = document.querySelector(".ee-cup[data-ball]").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await sleep(200); await tap(cup.x, cup.y);
    }
    await pressButton(/Final puzzle/);
    await pressButton(/^Start$/i);
    for (let i = 0; i < 2; i++) {
      if (opts.away && i === 1) {
        await waitFor(`document.body.dataset.phase === "track-1-show"`); await sleep(300);
        let a = await snap(); await away(opts.away); let b = await snap();
        if (b.ring === a.ring && a.ring > 0 && b.phase === "track-1-show") pass(label + ": the remember highlight waits while hidden"); else fail(label + " highlight ran out while hidden", { a, b });
        await waitFor(`document.body.dataset.phase === "track-1-move"`); await sleep(900);
        a = await snap(); await away(opts.away); b = await snap();
        if (moved(a, b) < 25) pass(label + ": dots hold still while hidden"); else fail(label + " dots moved while hidden", moved(a, b));
      }
      if (opts.turn && i === 1) { await waitFor(`document.body.dataset.phase === "track-1-move"`); await sleep(900); await metrics(H, W); }
      if (!(await waitFor(`document.body.dataset.phase === "track-${i}-pick"`, 30000))) throw new Error("dots never stopped " + i);
      const pts = await ev(cdp, `(() => { const d = PERC.debug.track[${i}]; const arena = [...document.querySelectorAll(".ee-arena")].pop(); const ctm = arena.getScreenCTM(); const gs = [...arena.querySelectorAll("g[data-dot]")];
        return d.targets.map(k => { const m = /translate\\(([-\\d.]+),([-\\d.]+)/.exec(gs[k].getAttribute("transform")); const p = arena.createSVGPoint(); p.x = +m[1]; p.y = +m[2]; const s = p.matrixTransform(ctm); return { x: s.x, y: s.y, vis: s.x > 0 && s.y > 0 && s.x < innerWidth && s.y < innerHeight }; }); })()`);
      if (pts.every(p => p.vis)) pass(label + ": round " + (i + 1) + " targets are on screen"); else fail(label + " target off screen", pts);
      for (const p of pts) { await tap(p.x, p.y); if (opts.double) await tap(p.x, p.y); }
      if (i === 0) await pressButton(/Next round/);
    }
    if (opts.turn) await metrics(W, H);
    await waitFor(`DGTest.state().scores.length >= 5`, 10000);
    const s = await ev(cdp, lastDetail);
    if (s.score === 1000 && s.detail === "375/625") pass(label + ": perfect play scores 1,000"); else fail(label + " score", s);
  }

  async function playMemory(day, opts) {
    await fresh(day);
    await pressButton(/^Start Memory Match$/i);
    const label = day + " Memory Match " + JSON.stringify(opts);
    if (opts.away) {
      if (!(await waitFor(`/Memorize/.test((document.querySelector(".mm-msg") || {}).textContent || "")`, 10000))) throw new Error("no peek");
      await away(opts.away);
      const s = await ev(cdp, `({ msg: document.querySelector(".mm-msg").textContent, up: document.querySelectorAll(".mm-card.up").length })`);
      if (/Memorize/.test(s.msg) && s.up === 16) pass(label + ": the peek waits while hidden"); else fail(label + " peek ran out while hidden", s);
    }
    if (!(await waitFor(`/Go!/.test((document.querySelector(".mm-msg") || {}).textContent || "")`, 15000))) throw new Error("memory never started");
    const cards = await ev(cdp, `[...document.querySelectorAll(".mm-card")].map(b => { const r = b.getBoundingClientRect(); return { e: b.querySelector(".mm-emoji").textContent, x: r.left + r.width / 2, y: r.top + r.height / 2, vis: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; })`);
    if (cards.length === 16 && cards.every(c => c.vis)) pass(label + ": all 16 cards fit on screen"); else fail(label + " cards off screen", cards.filter(c => !c.vis).length);
    const pairs = {};
    cards.forEach((c, i) => { (pairs[c.e] = pairs[c.e] || []).push(i); });
    for (const [a, b] of Object.values(pairs)) {
      await tap(cards[a].x, cards[a].y); if (opts.double) await tap(cards[a].x, cards[a].y);
      await tap(cards[b].x, cards[b].y);
      await sleep(320);
    }
    await waitFor(`DGTest.state().scores.length >= 5`, 10000);
    const s = await ev(cdp, lastDetail);
    if (s.score === 1000 && /^8\/8\|/.test(s.detail)) pass(label + ": perfect play scores 1,000"); else fail(label + " score", s);
  }
  async function playCity(day, opts) {
    await fresh(day);
    await pressButton(/^Start City Street$/i);
    await pressButton(/^Start$/i);
    const label = day + " City Street " + JSON.stringify(opts);
    if (!(await waitFor(`document.querySelectorAll(".cs-frame svg").length === 2`, 10000))) throw new Error("no scenes");
    await sleep(400);
    if (opts.leave) {
      await ev(cdp, `document.querySelector(".brand").click()`);
      await sleep(800);
      const locked = await ev(cdp, `document.documentElement.classList.contains("cs-lock") || document.body.classList.contains("cs-lock")`);
      if (!locked) pass(label + ": leaving mid-game releases the scroll lock"); else fail(label + " page stays scroll-locked after leaving");
      return;
    }
    const geo = () => ev(cdp, `(() => { const svgs = [...document.querySelectorAll(".cs-frame svg")]; const a = svgs[0].getBoundingClientRect(), b = svgs[1].getBoundingClientRect();
      return { fit: a.top >= 0 && b.bottom <= innerHeight + 1 && document.scrollingElement.scrollHeight <= innerHeight + 1, diffs: CityStreet.sceneFor("${day}").diffs.map(d => ({ x: b.left + d.x / CityStreet.VW * b.width, y: b.top + d.y / CityStreet.VH * b.height })) }; })()`);
    let g = await geo();
    if (g.fit) pass(label + ": both pictures fit without scrolling"); else fail(label + " pictures do not fit");
    for (let k = 0; k < g.diffs.length; k++) {
      g = await geo();
      const d = g.diffs[k];
      await tap(d.x, d.y); await sleep(80); await tap(d.x, d.y);
      await sleep(450);
    }
    await waitFor(`DGTest.state().scores.length >= 5`, 10000);
    const s = await ev(cdp, lastDetail);
    if (s.score > 0 && /^8\/8\|/.test(s.detail)) pass(label + ": every difference found by double tap (" + s.score + ")"); else fail(label + " score", s);
  }

  try {
    await cdp.send("Page.navigate", { url: origin + "/index.html?preview=2026-12-03&dgtest" });
    if (!(await waitFor(`window.DGTest && window.BCPreview && window.ReactionTap && window.EagleEye`))) throw new Error("page did not boot");
    const before = await ev(cdp, `Object.keys(localStorage).filter(k => /^dg-\\d{4}-|^dg-stats/.test(k)).length`);
    await playReaction("2026-12-03", { away: 2500 });
    await playReaction("2026-12-03", { turn: true });
    await playBrainTeaser("2026-12-02", { away: 2500 });
    await playBrainTeaser("2026-12-02", { turn: true, double: true });
    await playBrainTeaser("2026-12-06", { away: 2500 });
    await playBrainTeaser("2026-12-06", { double: true });
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await playReaction("2026-11-29", { double: true });
    await playBrainTeaser("2026-11-28", {});
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    await playMemory("2026-12-05", { away: 2500 });
    await playMemory("2026-12-01", { double: true });
    await playCity("2026-12-04", { leave: true });
    await playCity("2026-12-04", {});
    await playCity("2026-11-30", {});
    const after = await ev(cdp, `Object.keys(localStorage).filter(k => /^dg-\\d{4}-|^dg-stats/.test(k)).length`);
    if (after === before) pass("?preview saved nothing"); else fail("preview saved", { before, after });
    if (!errors.length) pass("no JS errors"); else fail("JS errors", errors.slice(0, 5));
  } catch (e) {
    fail("run", String(e && e.stack || e));
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
    console.log(bad ? bad + " failed" : "all passed");
    process.exit(bad ? 1 : 0);
  }
})();
