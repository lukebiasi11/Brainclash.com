// PROTOTYPE Balance Scale + Shadow Match in a real browser: ?proto=balance / ?proto=shadow, EN and ES,
// 360/390 and desktop. Plays every round (right, wrong and timeout), checks the 1,000 cap, no JS errors,
// no POSTs and nothing saved. Screenshots go to /workspace/playtest/proto-balance-shadow/ (override with PROTO_SHOTS).
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.PROTO_SHOTS || "/workspace/playtest/proto-balance-shadow";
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
    await sleep(400);
  }
  async function shot(name) {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    const fp = path.join(SHOTS, name);
    fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
    console.log("shot", fp);
  }
  async function tapSel(sel, idx) {
    const c = await ev(cdp, `(() => { const b = document.querySelectorAll(${JSON.stringify(sel)})[${idx || 0}]; if (!b) return null; b.scrollIntoView({ block: "nearest" }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!c) throw new Error("no " + sel + " " + idx);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c.x, y: c.y });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 });
  }
  const waitFor = (expr, ms) => ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let v = false; try { v = (${expr}); } catch (e) {} v ? r(true) : Date.now() - t > ${ms || 8000} ? r(false) : setTimeout(tick, 50); }; tick(); })`, (ms || 8000) + 5000);
  async function clickPrimary() { await sleep(750); await tapSel(".game-body .btn.primary.big", 0); await sleep(300); }
  const layout = () => ev(cdp, `(() => { const b = document.querySelector(".game-body"); const opts = [...document.querySelectorAll(".game-body .opt")].map(o => o.getBoundingClientRect()); return { vw: innerWidth, vh: innerHeight, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, lastOpt: opts.length ? Math.round(Math.max(...opts.map(r => r.bottom))) : null, minOpt: opts.length ? Math.round(Math.min(...opts.map(r => Math.min(r.width, r.height)))) : null }; })()`);
  const saved = () => ev(cdp, `Object.keys(localStorage).filter(k => /^dg-\d{4}-|^dg-stats|^bc-board-sent|^dg-day/.test(k))`);

  async function playBalance(lang, w, h, mobile, tag, moves) {
    await open("/index.html?proto=balance&intros=force&lang=" + lang, w, h, mobile);
    const intro = await ev(cdp, `({ h: document.querySelector(".game-head h2").textContent, txt: (document.querySelector(".intro") || {}).textContent || "", btn: document.querySelector(".game-body .btn.primary.big").textContent, crumb: document.querySelector(".crumb").textContent })`);
    const wantName = lang === "es" ? "La Balanza" : "Balance Scale";
    if (intro.h.indexOf(wantName) >= 0 && intro.btn.indexOf(wantName) >= 0 && /1[,.]000/.test(intro.txt) && /Pr[aá]ctic/.test(intro.crumb)) pass(tag + " intro card"); else fail(tag + " intro", intro);
    await shot("balance-intro-" + tag + ".png");
    await clickPrimary();
    const plan = await ev(cdp, `BalanceScale.plan("proto|balance").map(r => ({ a: r.answer, o: r.options }))`);
    let expect = 0;
    for (let i = 0; i < 3; i++) {
      if (!(await waitFor(`document.querySelector('.bs-play[data-bs-round="${i + 1}"]')`))) { fail(tag + " round " + (i + 1) + " mounted"); return; }
      await sleep(250);
      const lay = await layout();
      if (lay.overflowX <= 0 && lay.lastOpt <= lay.vh && lay.minOpt >= 44) pass(tag + " round " + (i + 1) + " fits " + JSON.stringify(lay)); else fail(tag + " round " + (i + 1) + " layout", lay);
      const hasSkip = await ev(cdp, `[...document.querySelectorAll("#app button")].some(b => /skip|saltar/i.test(b.textContent))`);
      if (!hasSkip) pass(tag + " no Skip in round " + (i + 1)); else fail(tag + " skip present");
      if (i === 0) await shot("balance-round1-" + tag + ".png");
      const mv = moves[i];
      if (mv === "timeout") {
        await waitFor(`document.querySelector(".bs-explain")`, 45000);
      } else {
        const v = mv === "right" ? plan[i].a : plan[i].o.find(x => x !== plan[i].a);
        const idx = plan[i].o.indexOf(v);
        await sleep(mv === "right" && i === 1 ? 6000 : 400);
        await tapSel(".bs-opts .opt", idx);
        await tapSel(".bs-opts .opt", (idx + 1) % 4); // a second tap must not count
      }
      await waitFor(`document.querySelector(".bs-explain")`);
      const res = await ev(cdp, `({ right: document.querySelectorAll(".bs-opts .opt.right").length, wrong: document.querySelectorAll(".bs-opts .opt.wrong").length, ex: document.querySelector(".bs-explain").textContent, score: [...document.querySelectorAll(".bs-chip")].map(c => c.textContent).join(" | ") })`);
      if (res.right === 1 && res.wrong === (mv === "wrong" ? 1 : 0) && res.ex.length > 20) pass(tag + " round " + (i + 1) + " " + mv + " → " + res.ex.slice(0, 70)); else fail(tag + " round " + (i + 1) + " result", res);
      if (i === 0) await shot("balance-explain-" + tag + ".png");
      if (i < 2) await clickPrimary();
    }
    if (!(await waitFor(`document.querySelector(".cat-score b")`))) { fail(tag + " category score card"); return; }
    await sleep(1600);
    const done = await ev(cdp, `({ score: +document.querySelector(".cat-score b").dataset.score, cap: document.querySelector(".cat-score").textContent, rows: [...document.querySelectorAll(".bs-stat")].map(r => r.textContent) })`);
    console.log("  balance", tag, JSON.stringify(done));
    if (done.score >= 0 && done.score <= 1000 && /1[,.]000/.test(done.cap) && done.rows.length === 3) pass(tag + " category done " + done.score); else fail(tag + " done", done);
    await shot("balance-done-" + tag + ".png");
    return done.score;
  }

  async function playShadow(lang, w, h, mobile, tag, moves) {
    await open("/index.html?proto=shadow&intros=force&lang=" + lang, w, h, mobile);
    const intro = await ev(cdp, `({ h: document.querySelector(".game-head h2").textContent, txt: (document.querySelector(".intro") || {}).textContent || "", btn: document.querySelector(".game-body .btn.primary.big").textContent })`);
    const wantName = lang === "es" ? "Adivina la Sombra" : "Shadow Match";
    if (intro.h.indexOf(wantName) >= 0 && intro.btn.indexOf(wantName) >= 0 && /1[,.]000/.test(intro.txt)) pass(tag + " intro card"); else fail(tag + " intro", intro);
    await shot("shadow-intro-" + tag + ".png");
    await clickPrimary();
    const plan = await ev(cdp, `ShadowMatch.plan("proto|shadow").map(r => ({ a: r.answer, view: r.view, kinds: r.options.map(o => o.kind) }))`);
    for (let i = 0; i < 5; i++) {
      if (!(await waitFor(`document.querySelector('.sm-play[data-sm-round="${i + 1}"]')`))) { fail(tag + " round " + (i + 1) + " mounted"); return; }
      await sleep(250);
      const lay = await layout();
      if (lay.overflowX <= 0 && lay.lastOpt <= lay.vh && lay.minOpt >= 44) pass(tag + " round " + (i + 1) + " fits " + JSON.stringify(lay)); else fail(tag + " round " + (i + 1) + " layout", lay);
      const dom = await ev(cdp, `[...document.querySelectorAll(".sm-opts .opt")].map(b => b.dataset.kind).join(",")`);
      if (dom === plan[i].kinds.join(",")) pass(tag + " round " + (i + 1) + " options match plan (" + plan[i].view + ")"); else fail(tag + " round " + (i + 1) + " options", dom);
      if (i === 0 || i === 2 || i === 3) await shot("shadow-round" + (i + 1) + "-" + tag + ".png");
      const mv = moves[i];
      if (mv === "timeout") await waitFor(`document.querySelector(".sm-opts .opt.right")`, 30000);
      else {
        const idx = mv === "right" ? plan[i].a : plan[i].kinds.findIndex(k => k === "mirror");
        await sleep(400);
        await tapSel(".sm-opts .opt", idx);
      }
      await waitFor(`document.querySelector(".sm-opts .opt.right")`);
      const msg = await ev(cdp, `document.querySelector(".sm-msg").textContent`);
      if (msg.length > 5) pass(tag + " round " + (i + 1) + " " + mv + " → " + msg); else fail(tag + " msg", msg);
      if (mv === "wrong") await shot("shadow-wrong-" + tag + ".png");
      if (i < 4) await clickPrimary();
    }
    if (!(await waitFor(`document.querySelector(".cat-score b")`))) { fail(tag + " category score card"); return; }
    await sleep(1600);
    const done = await ev(cdp, `({ score: +document.querySelector(".cat-score b").dataset.score, rows: [...document.querySelectorAll(".sm-stat")].map(r => r.textContent) })`);
    console.log("  shadow", tag, JSON.stringify(done));
    if (done.score >= 0 && done.score <= 1000 && done.rows.length === 5) pass(tag + " category done " + done.score); else fail(tag + " done", done);
    await shot("shadow-done-" + tag + ".png");
    return done.score;
  }

  try {
    const before = await (async () => { await open("/index.html?lang=en", 390, 844, true); return saved(); })();
    const plain = await ev(cdp, `({ proto: Object.keys(window.BC_PROTO_GAMES || {}).sort().join(","), title: document.title, game: !!document.querySelector(".bs-play, .sm-play") })`);
    if (plain.proto === "balance,shadow" && !plain.game) pass("modules load; plain visit does not open a prototype"); else fail("plain visit", plain);
    await open("/index.html?preview=2026-12-09&only=slot5&lang=en", 390, 844, true);
    const live = await ev(cdp, `document.querySelector(".game-head h2").textContent`);
    if (!/Balance|Shadow/.test(live)) pass("dated preview slot 5 unchanged: " + live); else fail("dated preview", live);

    const fast = ["right", "right", "right"];
    const s1 = await playBalance("en", 390, 844, true, "en-390", ["right", "wrong", "right"]);
    await playBalance("es", 390, 844, true, "es-390", ["wrong", "right", "timeout"]);
    await playBalance("en", 1280, 800, false, "en-desktop", ["right", "right", "right"]);
    await playBalance("es", 1280, 800, false, "es-desktop", fast);
    await playBalance("en", 360, 740, true, "en-360", fast);
    await playShadow("en", 390, 844, true, "en-390", ["right", "wrong", "right", "right", "right"]);
    await playShadow("es", 390, 844, true, "es-390", ["right", "right", "wrong", "timeout", "right"]);
    await playShadow("en", 1280, 800, false, "en-desktop", ["right", "right", "right", "right", "right"]);
    await playShadow("es", 1280, 800, false, "es-desktop", ["right", "right", "right", "right", "right"]);
    await playShadow("en", 360, 740, true, "en-360", ["right", "right", "right", "right", "right"]);
    const after = await saved();
    if (JSON.stringify(before) === JSON.stringify(after)) pass("nothing saved to dg- keys"); else fail("saved", { before, after });
    if (!posts.length) pass("no POST requests"); else fail("posts", posts);
    const realErr = errors.filter(e => !/fonts\.g|net::|Failed to load resource/.test(e));
    if (!realErr.length) pass("no JS errors"); else fail("errors", realErr);
  } catch (e) { fail("crash", e.stack || String(e)); }
  finally { try { chrome.kill("SIGKILL"); } catch (e) {} srv.close(); }
  console.log(bad ? bad + " FAILED" : "all ok");
  process.exit(bad ? 1 : 0);
})();
