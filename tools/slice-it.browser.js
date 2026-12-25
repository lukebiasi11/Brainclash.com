/* Slice It in a real browser: releasing the pointer does not submit; Confirm does.
   Also captures 375x812 screenshots. Needs google-chrome.
   node tools/slice-it.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SI_SHOTS || "/opt/cursor/artifacts";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const DAY = "2026-12-20";
const sleep = ms => new Promise(r => setTimeout(r, ms));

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

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  let chrome = null, cdp = null;
  const launch = async (port) => {
    const dir = fs.mkdtempSync(path.join("/tmp", "bc-slice-"));
    chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=" + port, "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
    let wsUrl = null;
    for (let i = 0; i < 40 && !wsUrl; i++) {
      try {
        const list = await fetch("http://127.0.0.1:" + port + "/json/list").then(r => r.json());
        const page = list.find(x => x.type === "page" && x.webSocketDebuggerUrl);
        if (page) wsUrl = page.webSocketDebuggerUrl;
      } catch (e) {}
      if (!wsUrl) await sleep(150);
    }
    if (!wsUrl) { console.error("chrome did not start"); process.exit(1); }
    cdp = new CDP(await wsOpen(wsUrl));
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  };
  await launch(9377);

  const open = async (url) => {
    let last = null;
    for (let i = 0; i < 3; i++) {
      try { await cdp.send("Page.navigate", { url: origin + url }, 40000); await sleep(800); return; }
      catch (e) { last = e; await sleep(400); }
    }
    throw last;
  };
  const shot = async (name) => {
    const r = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, "base64"));
  };
  const clickText = async (re) => ev(cdp, `(() => { const b = [...document.querySelectorAll("button")].find(x => ${re}.test(x.textContent)); if (!b) return false; b.click(); return true; })()`);

  await open("/index.html?preview=" + DAY + "&dgtest&lang=en");
  await ev(cdp, "localStorage.clear()");
  await open("/index.html?preview=" + DAY + "&only=slot2&dgtest&lang=en");
  await sleep(400);
  await clickText("/Start Time Warp|Start/");
  await sleep(600);
  const tw = await ev(cdp, `document.body.innerText`);
  if (/TikTok/i.test(tw) && /Musical\.ly/i.test(tw) && /Hudson/i.test(tw) && /Instagram/i.test(tw) && !/Bowie/i.test(tw)) pass("Sunday Time Warp shows TikTok and not Bowie");
  else fail("Sunday Time Warp", tw.slice(0, 600));
  await shot("sunday_time_warp_375.png");

  await open("/index.html?preview=" + DAY + "&only=slot3&dgtest&lang=en");
  await sleep(400);
  await clickText("/Start/");
  await sleep(500);
  const sp = await ev(cdp, `document.body.innerText`);
  if (/Fleetwood Mac/i.test(sp) && /Rumours/i.test(sp) && !/Linkin Park|Coldplay/i.test(sp) && !/\b(1977|1979|1982|1987)\b/.test(sp)) pass("Sunday Spotlight Q1 is Fleetwood Mac Rumours, no years");
  else fail("Sunday Spotlight Q1", sp.slice(0, 500));
  await shot("sunday_fleetwood_mac_375.png");

  await open("/index.html?preview=" + DAY + "&dgtest&lang=en");
  await ev(cdp, `DGTest.at("${DAY}", 4)`);
  await sleep(900);
  await clickText("/Start/");
  await sleep(500);
  const rd = await ev(cdp, `document.body.innerText`);
  if (/I have cities, but no houses/i.test(rd) && !/wetter the more it dries|gets bigger the more you take/i.test(rd)) pass("Sunday Think Fast opens on the map riddle");
  else fail("map riddle", rd.slice(0, 400));
  await shot("sunday_map_riddle_375.png");

  await ev(cdp, `(() => { const i = document.querySelector("input.txt"); if (i) { i.value = "map"; document.querySelector("form.answer").requestSubmit(); } })()`);
  await sleep(700);
  await clickText("/Next: Slice It|Slice It|Córtalo/");
  await sleep(600);
  const dirs = await ev(cdp, `(() => { const card = document.querySelector(".si-directions"); const start = [...document.querySelectorAll("button")].some(b => /Start|Empezar/.test(b.textContent)); const text = document.body.innerText; return { card: !!card, example: !!document.querySelector(".si-example"), start, confirm: !!document.querySelector(".si-confirm"), skip: !!document.querySelector(".skip-btn") || /\\bSkip\\b|\\bSaltar\\b/.test(text), text, width: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 }; })()`);
  if (dirs.card && dirs.example && dirs.start && !dirs.confirm && !dirs.skip && /How to play/i.test(dirs.text) && /Lifting your finger does not lock it in/.test(dirs.text) && /Tap Confirm/.test(dirs.text) && !dirs.overflow) pass("English directions card shows the example and Start, and fits the phone");
  else fail("directions card", dirs);
  await shot("sunday_slice_it_directions_375.png");
  await clickText("/Start/");
  await sleep(400);
  const sliceReady = await ev(cdp, `({ svg: !!document.querySelector(".si-svg"), confirm: !!document.querySelector(".si-confirm"), skip: !!document.querySelector(".skip-btn") || /\\bSkip\\b|Saltar/.test(document.body.innerText), round: document.body.innerText })`);
  if (sliceReady.svg && sliceReady.confirm && !sliceReady.skip && /Round 1 of 4/.test(sliceReady.round)) pass("Slice It round 1 shows Confirm and no Skip");
  else fail("Slice It screen", sliceReady);
  await shot("sunday_slice_it_shape1_375.png");

  const box = await ev(cdp, `(() => { const s = document.querySelector(".si-svg"); const r = s.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; })()`);
  const drag = async (x1, y1, x2, y2) => {
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x1, y: y1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: x1, y: y1, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x2, y: y2, button: "left" });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x2, y: y2, button: "left", clickCount: 1 });
  };
  await drag(box.l + box.w * 0.2, box.t + box.h * 0.35, box.l + box.w * 0.8, box.t + box.h * 0.55);
  await sleep(200);
  const afterRelease = await ev(cdp, `(() => { const body = document.querySelector(".game-body"); const hook = body && body._slice; return { confirmed: !!(hook && hook.confirmed), result: !document.querySelector(".si-result").hidden, confirmDisabled: document.querySelector(".si-confirm").disabled, line: !!(hook && hook.line), text: document.body.innerText }; })()`);
  if (afterRelease.line && !afterRelease.confirmed && !afterRelease.result && afterRelease.confirmDisabled === false) pass("releasing the mouse leaves the line adjustable and does not submit");
  else fail("release does not submit", afterRelease);
  const unconfirmedPaint = await ev(cdp, `(() => { const svg = document.querySelector(".si-svg"); const lines = [...svg.querySelectorAll("line")]; const circles = [...svg.querySelectorAll("circle")]; const line = lines[0]; return { circles: circles.length, lines: lines.length, dash: line ? line.getAttribute("stroke-dasharray") : null, stroke: line ? line.getAttribute("stroke") : null }; })()`);
  if (unconfirmedPaint.circles === 0 && unconfirmedPaint.lines === 1 && unconfirmedPaint.dash === "3 2" && unconfirmedPaint.stroke === "#f43f5e") pass("unconfirmed cut is a dotted line with no endpoint circles");
  else fail("unconfirmed dotted line", unconfirmedPaint);

  await drag(box.l + box.w * 0.25, box.t + box.h * 0.45, box.l + box.w * 0.75, box.t + box.h * 0.48);
  await sleep(200);
  const afterAdjust = await ev(cdp, `(() => { const hook = document.querySelector(".game-body")._slice; return { confirmed: !!(hook && hook.confirmed), result: !document.querySelector(".si-result").hidden }; })()`);
  if (!afterAdjust.confirmed && !afterAdjust.result) pass("adjusting the line after release still does not submit");
  else fail("adjust does not submit", afterAdjust);
  await shot("sunday_slice_it_before_confirm_375.png");

  await ev(cdp, `document.querySelector(".si-confirm").click()`);
  await sleep(400);
  const afterConfirm = await ev(cdp, `(() => { const hook = document.querySelector(".game-body")._slice; const res = document.querySelector(".si-result"); const next = [...document.querySelectorAll("button")].some(b => /Next round|See score|Siguiente ronda|Ver puntaje/.test(b.textContent)); return { confirmed: !!(hook && hook.confirmed), result: res && !res.hidden, text: res ? res.textContent : "", confirm: !!document.querySelector(".si-confirm"), skip: !!document.querySelector(".skip-btn"), next }; })()`);
  if (afterConfirm.confirmed && afterConfirm.result && /%/.test(afterConfirm.text) && !afterConfirm.confirm && !afterConfirm.skip && afterConfirm.next) pass("after Confirm, the result and Next show, with no Confirm or Skip");
  else fail("Confirm submits", afterConfirm);
  await shot("sunday_slice_it_after_confirm_375.png");

  const buttons = async () => ev(cdp, `({ confirm: !!document.querySelector(".si-confirm"), skip: !!document.querySelector(".skip-btn") || [...document.querySelectorAll("button")].some(b => /^(Skip|Saltar)$/.test(b.textContent.trim())), next: [...document.querySelectorAll("button")].some(b => /Next round|See score|Siguiente ronda|Ver puntaje/.test(b.textContent)), result: !!(document.querySelector(".si-result") && !document.querySelector(".si-result").hidden) })`);
  const playRound = async (label) => {
    const ready = await buttons();
    if (!(ready.confirm && !ready.skip && !ready.result)) fail(label + " before confirm", ready);
    else pass(label + " shows Confirm and no Skip");
    const r = await ev(cdp, `(() => { const s = document.querySelector(".si-svg"); const b = s.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; })()`);
    await drag(r.l + r.w * 0.22, r.t + r.h * 0.4, r.l + r.w * 0.78, r.t + r.h * 0.52);
    await sleep(150);
    await ev(cdp, `document.querySelector(".si-confirm").click()`);
    await sleep(400);
    const done = await buttons();
    if (done.result && !done.confirm && !done.skip && done.next) pass(label + " after confirm hides Confirm and Skip");
    else fail(label + " after confirm", done);
  };
  await sleep(350);
  await clickText("/Next round|Siguiente ronda/");
  await sleep(400);
  await shot("sunday_slice_it_shape2_375.png");
  await playRound("EN round 2");
  await sleep(350);
  await clickText("/Next round|Siguiente ronda/");
  await sleep(400);
  await shot("sunday_slice_it_shape3_375.png");
  await playRound("EN round 3");
  await sleep(350);
  await clickText("/Next round|Siguiente ronda/");
  await sleep(400);
  await shot("sunday_slice_it_shape4_375.png");
  await playRound("EN round 4");
  const see = await ev(cdp, `[...document.querySelectorAll("button")].some(b => /See score|Ver puntaje/.test(b.textContent))`);
  if (see) pass("round 4 ends with See score");
  else fail("See score missing", await ev(cdp, "document.body.innerText"));

  chrome.kill();
  await sleep(400);
  await launch(9379);
  const startSliceRound = async () => {
    await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en");
    await sleep(500);
    await clickText("/Start Think Fast|Start/");
    await sleep(500);
    await clickText("/Start →|Start/");
    await sleep(400);
  };
  await startSliceRound();
  const findShownLine = async (shown) => ev(cdp, `(() => {
    const SI = window.SliceIt;
    const hook = document.querySelector(".game-body")._slice;
    const poly = SI.SHAPES[hook.round];
    let best = null;
    for (let ang = 0; ang < 180; ang += 1) {
      const r = ang * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r);
      for (let s = -4; s <= 4; s += 0.02) {
        const a = [3.2 - dy * s - dx * 6, 2.8 + dx * s - dy * 6];
        const b = [a[0] + dx * 12, a[1] + dy * 12];
        const sp = SI.splitOf(poly, a, b);
        if (!sp) continue;
        const r1 = Math.round(sp.p1);
        if (r1 !== ${shown} && r1 !== ${100 - shown}) continue;
        const err = Math.min(Math.abs(sp.p1 - ${shown}), Math.abs(sp.p1 - ${100 - shown}));
        if (!best || err < best.err) best = { a, b, p1: sp.p1, shown: r1, err };
      }
    }
    return best;
  })()`);
  const lockShown = async (shown, expectPts, label) => {
    const line = await findShownLine(shown);
    if (!line) { fail(label + " line", "no cut"); return null; }
    await ev(cdp, `document.querySelector(".game-body")._slice.setLine(${JSON.stringify(line.a)}, ${JSON.stringify(line.b)})`);
    await sleep(150);
    await ev(cdp, `document.querySelector(".si-confirm").click()`);
    await sleep(400);
    const res = await ev(cdp, `(() => { const box = document.querySelector(".si-result"); const text = box ? box.textContent : ""; const m = text.match(/\\+(\\d+)/); const split = text.match(/(\\d+)% \\/ (\\d+)%/); return { text, pts: m ? Number(m[1]) : null, a: split ? Number(split[1]) : null, b: split ? Number(split[2]) : null, confirm: !!document.querySelector(".si-confirm"), skip: !!document.querySelector(".skip-btn") }; })()`);
    const shownOk = res.a != null && ((res.a === shown && res.b === 100 - shown) || (res.a === 100 - shown && res.b === shown));
    if (shownOk && res.pts === expectPts && !res.confirm && !res.skip) pass(label);
    else fail(label, res);
    return res;
  };
  await lockShown(50, 150, "displayed 50/50 awards full 150 on round 1");
  await shot("sunday_slice_it_50_50_full_375.png");

  await startSliceRound();
  await lockShown(51, 145, "displayed 51/49 awards 145 on round 1");
  await shot("sunday_slice_it_51_49_minus5_375.png");

  await startSliceRound();
  await lockShown(52, 129, "displayed 52/48 awards reduced 129 on round 1");
  await shot("sunday_slice_it_52_48_reduced_375.png");

  chrome.kill();
  await sleep(400);
  await launch(9378);
  await open("/index.html?preview=" + DAY + "&dgtest&lang=es");
  await ev(cdp, `DGTest.at("${DAY}", 4)`);
  await sleep(900);
  await clickText("/Empezar|Start/");
  await sleep(400);
  await ev(cdp, `(() => { const i = document.querySelector("input.txt"); if (i) { i.value = "mapa"; document.querySelector("form.answer").requestSubmit(); } })()`);
  await sleep(600);
  await clickText("/Córtalo|Slice It|Siguiente/");
  await sleep(500);
  const esDirs = await ev(cdp, `document.body.innerText`);
  if (/Cómo jugar/i.test(esDirs) && /Soltar el dedo no la confirma/i.test(esDirs) && /Toca Confirmar/i.test(esDirs) && /Empezar/i.test(esDirs)) pass("Spanish directions card");
  else fail("Spanish directions", esDirs.slice(0, 500));
  await shot("sunday_slice_it_directions_es_375.png");
  await clickText("/Empezar|Start/");
  await sleep(400);
  for (let n = 1; n <= 4; n++) {
    await playRound("ES round " + n);
    if (n < 4) { await sleep(350); await clickText("/Siguiente ronda|Next round/"); await sleep(400); }
  }

  chrome.kill();
  srv.close();
  if (bad) process.exitCode = 1;
  console.log(bad ? bad + " browser checks failed" : "slice-it.browser.js: all pass");
})().catch(err => { console.error(err); process.exit(1); });
