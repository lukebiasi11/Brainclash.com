/* Time Warp drag-and-drop must grade the order the player sees.
   Covers zoomed phone viewports, desktop, touch/mouse/keyboard, interrupted drags,
   and Lock in while a drag is still open.
   node tools/time-warp-drag.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.TW_SHOTS || "/opt/cursor/artifacts";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) {
    this.ws = ws; this.next = 0; this.pending = new Map(); this.errors = [];
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (msg.method === "Runtime.exceptionThrown") this.errors.push((msg.params.exceptionDetails && (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || msg.params.exceptionDetails.text)) || "exception");
      if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result || {}); }
    });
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

(async () => {
  const src = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
  if (/\.timeline \.card\.drag-src\{display:none\}/.test(css)) fail("drag-src must not use display:none");
  else pass("drag-src is not display:none");
  if (!/if \(finishDrag\) finishDrag\(\);[\s\S]*syncOrder\(\);[\s\S]*timelineScore\(rd\.events, order, rd\.max\)/.test(src)) fail("Lock in finishes an open drag before grading");
  else pass("Lock in finishes an open drag before grading");
  if (/parseFloat\(line\.style\.zoom\)/.test(src)) fail("Time Warp ghost still reads line.style.zoom");
  else pass("Time Warp ghost uses viewport rects, not line.style.zoom");
  if (/wrap\.replaceWith\(list\)/.test(src) || /line\.replaceWith\(list\)/.test(src)) fail("Lock in still replaces the player's cards");
  else pass("Lock in keeps the player's cards on screen");

  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-twd-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => { log += d; }); chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const w = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", w); chrome.stdout.on("data", w); w();
  });
  let cdp;
  async function attach() {
    const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
    cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
    await cdp.send("Page.enable"); await cdp.send("Runtime.enable");
  }
  await attach();
  const ev = async expression => {
    const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
    return r.result ? r.result.value : undefined;
  };
  const waitFor = (expr, ms = 10000) => ev(`new Promise(r => { const t = Date.now(); const tick = () => { let hit = false; try { hit = !!(${expr}); } catch (e) {} if (hit) return r(true); if (Date.now() - t > ${ms}) return r(false); setTimeout(tick, 40); }; tick(); })`);
  const shot = async name => {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64"));
  };

  async function openTW(w, h, mobile, day) {
    await attach();
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: !!mobile, maxTouchPoints: 1 });
    await cdp.send("Page.navigate", { url: origin + "/index.html?preview=" + day + "&only=slot2&dgtest&lang=en" }, 45000);
    await waitFor("document.querySelector('#app') && document.querySelector('#app').children.length");
    await ev(`localStorage.setItem("bc-board-eligible", "yes");`);
    for (let n = 0; n < 5; n++) {
      if (await ev("!!document.querySelector('.timeline .card[data-ev]')")) break;
      await ev(`(() => { const b = [...document.querySelectorAll("button")].find(x => /Start Time Warp|START TIME WARP|Start/i.test(x.textContent)); if (b) b.click(); })()`);
      await sleep(350);
    }
    const ready = await waitFor("document.querySelector('.timeline .card[data-ev]')");
    if (!ready) throw new Error("Time Warp did not open at " + w + "x" + h);
    await sleep(550);
  }

  const board = () => ev(`(() => {
    const line = document.querySelector(".timeline");
    const wrap = document.querySelector(".tl-wrap");
    const kids = [...(line ? line.children : [])];
    const visual = [];
    kids.forEach(c => {
      const cs = getComputedStyle(c);
      if (c.classList.contains("drag-placeholder")) visual.push(c.dataset.slotFor != null ? +c.dataset.slotFor : "slot");
      else if (c.classList.contains("drag-src") || cs.visibility === "hidden" || cs.display === "none") return;
      else if (c.dataset.ev != null) visual.push(+c.dataset.ev);
    });
    const byTop = kids.filter(c => !c.classList.contains("drag-src") && getComputedStyle(c).display !== "none")
      .map(c => { const r = c.getBoundingClientRect(); return { ev: c.classList.contains("drag-placeholder") ? +c.dataset.slotFor : +c.dataset.ev, top: r.top, left: r.left }; })
      .sort((a, b) => (Math.abs(a.top - b.top) > 8 ? a.top - b.top : a.left - b.left))
      .map(c => c.ev);
    const dom = kids.filter(c => c.dataset.ev != null && !c.classList.contains("drag-src")).map(c => +c.dataset.ev);
    return {
      visual, byTop, dom,
      dragging: document.body.classList.contains("is-dragging"),
      src: !!document.querySelector(".drag-src"),
      slot: !!document.querySelector(".drag-placeholder"),
      srcDisplay: (document.querySelector(".drag-src") && getComputedStyle(document.querySelector(".drag-src")).display) || "",
      zoomWrap: wrap ? (wrap.style.zoom || "") : "",
      leftover: !!(document.querySelector(".drag-src, .drag-placeholder, .drag-ghost") || document.body.classList.contains("is-dragging"))
    };
  })()`);

  const boxes = () => ev(`[...document.querySelectorAll(".timeline .card[data-ev]")].filter(el => !el.classList.contains("drag-src")).map(el => { const r = el.getBoundingClientRect(); return { ev: +el.dataset.ev, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })`);

  async function drag(from, to, mobile) {
    if (mobile) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from.x, y: from.y, id: 1 }] });
      await sleep(30);
      for (let i = 1; i <= 10; i++) {
        const x = Math.round(from.x + (to.x - from.x) * i / 10);
        const y = Math.round(from.y + (to.y - from.y) * i / 10);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y, id: 1 }] });
        await sleep(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } else {
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x, y: from.y });
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: from.x, y: from.y, button: "left", buttons: 1, clickCount: 1 });
      await sleep(30);
      for (let i = 1; i <= 10; i++) {
        const x = Math.round(from.x + (to.x - from.x) * i / 10);
        const y = Math.round(from.y + (to.y - from.y) * i / 10);
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 });
        await sleep(16);
      }
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: to.x, y: to.y, button: "left", buttons: 0, clickCount: 1 });
    }
    await sleep(220);
  }

  async function dragHold(from, to, mobile) {
    if (mobile) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from.x, y: from.y, id: 1 }] });
      await sleep(30);
      for (let i = 1; i <= 10; i++) {
        const x = Math.round(from.x + (to.x - from.x) * i / 10);
        const y = Math.round(from.y + (to.y - from.y) * i / 10);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y, id: 1 }] });
        await sleep(16);
      }
    } else {
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x, y: from.y });
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: from.x, y: from.y, button: "left", buttons: 1, clickCount: 1 });
      await sleep(30);
      for (let i = 1; i <= 10; i++) {
        const x = Math.round(from.x + (to.x - from.x) * i / 10);
        const y = Math.round(from.y + (to.y - from.y) * i / 10);
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 });
        await sleep(16);
      }
    }
    await sleep(80);
  }

  async function lockIn() {
    await ev(`(() => { const b = [...document.querySelectorAll("button")].find(x => /Lock in order/i.test(x.textContent)); if (b) b.click(); return !!b; })()`);
    await sleep(400);
  }

  const result = () => ev(`(() => {
    const cards = [...document.querySelectorAll(".timeline.locked .card[data-ev]")].map(c => ({
      ev: +c.dataset.ev,
      year: ((c.querySelector(".yr") || {}).textContent || "").trim(),
      mark: ((c.querySelector(".tw-card-mark") || {}).textContent || "").trim(),
      ok: c.classList.contains("tw-right"),
      text: ((c.querySelector(".cap") || {}).textContent || "").trim()
    }));
    const body = document.body.innerText;
    const yearsShown = cards.length === 5 && cards.every(c => c.year);
    const perfect = /1,?000/.test(body) && /5 of 5/.test(body) && /10\\/10 pairs/.test(body) && yearsShown && cards.every(c => c.ok && c.mark === "✓");
    return { cards, body: body.slice(0, 700), perfect, yearsShown, leftover: !!document.querySelector(".drag-src, .drag-placeholder, .drag-ghost") };
  })()`);

  async function sortAll(mobile) {
    for (let target = 0; target < 5; target++) {
      const cards = await boxes();
      const fromIdx = cards.findIndex(c => c.ev === target);
      if (fromIdx < 0) throw new Error("missing card " + target);
      if (fromIdx === target) continue;
      await drag(cards[fromIdx], cards[target], mobile);
    }
  }

  const viewports = [
    [375, 667, true, "2026-12-26"],
    [390, 844, true, "2026-12-26"],
    [1280, 800, false, "2026-12-26"]
  ];

  try {
    for (const [w, h, mobile, day] of viewports) {
      const tag = w + "x" + h + (mobile ? " touch" : " mouse");
      await openTW(w, h, mobile, day);
      let st = await board();
      if (st.visual.join() !== st.byTop.join()) fail(tag + " visual order matches on-screen positions", st);
      else pass(tag + " opening visual order matches layout");

      const start = await boxes();
      if (start.length !== 5) { fail(tag + " shows 5 cards", start); continue; }

      await drag(start[start.length - 1], start[0], mobile);
      st = await board();
      if (st.leftover) fail(tag + " bottom-to-top drag leaves no drag residue", st);
      else if (st.visual[0] !== start[start.length - 1].ev) fail(tag + " bottom-to-top drag lands at the top", st);
      else if (st.visual.join() !== st.dom.join() || st.visual.join() !== st.byTop.join()) fail(tag + " bottom-to-top DOM/visual order agree", st);
      else pass(tag + " drag from bottom to top");

      await openTW(w, h, mobile, day);
      const start2 = await boxes();
      await drag(start2[0], start2[start2.length - 1], mobile);
      st = await board();
      if (st.leftover) fail(tag + " top-to-bottom drag leaves no drag residue", st);
      else if (st.visual[st.visual.length - 1] !== start2[0].ev) fail(tag + " top-to-bottom drag lands at the bottom", st);
      else if (st.visual.join() !== st.dom.join() || st.visual.join() !== st.byTop.join()) fail(tag + " top-to-bottom DOM/visual order agree", st);
      else pass(tag + " drag from top to bottom");

      await openTW(w, h, mobile, day);
      await sortAll(mobile);
      st = await board();
      if (st.visual.join() !== "0,1,2,3,4" || st.dom.join() !== "0,1,2,3,4" || st.byTop.join() !== "0,1,2,3,4") fail(tag + " sequential reorder of all 5 cards", st);
      else pass(tag + " sequential reorder of all 5 cards");
      await shot("tw_ordered_" + w + "x" + h + ".png");
      await lockIn();
      let res = await result();
      if (!res.perfect || res.leftover) fail(tag + " correct visual order scores 1,000", res);
      else pass(tag + " correct visual order scores 1,000");
      await shot("tw_score_" + w + "x" + h + ".png");

      await openTW(w, h, mobile, day);
      const hold = await boxes();
      await dragHold(hold[hold.length - 1], hold[0], mobile);
      st = await board();
      if (!st.dragging || !st.slot) fail(tag + " hold drag stays active", st);
      else if (st.srcDisplay === "none") fail(tag + " source card is not display:none during drag", st);
      else pass(tag + " source card stays in the pointer tree during drag");
      const visualDuring = st.visual.slice();
      await lockIn();
      res = await result();
      const marksMatch = res.cards.length === 5 && visualDuring.length === 5 && res.cards.every((card, i) => card.ev === visualDuring[i] && card.year && card.ok === (visualDuring[i] === i));
      if (!marksMatch) fail(tag + " Lock in during drag grades the visible order", { visualDuring, res });
      else if (res.leftover) fail(tag + " Lock in during drag clears drag residue", res);
      else pass(tag + " Lock in during an open drag grades the visible order");

      await openTW(w, h, mobile, day);
      const cancelFrom = await boxes();
      await dragHold(cancelFrom[cancelFrom.length - 1], cancelFrom[0], mobile);
      if (mobile) await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
      else await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: cancelFrom[0].x, y: cancelFrom[0].y, button: "left", buttons: 0, clickCount: 1 });
      await sleep(220);
      st = await board();
      if (st.leftover) fail(tag + " pointercancel/interrupted drag cleans up", st);
      else if (st.visual.join() !== st.dom.join()) fail(tag + " interrupted drag DOM matches visual", st);
      else pass(tag + " interrupted drag commits and cleans up");
      await sortAll(mobile);
      st = await board();
      await lockIn();
      res = await result();
      if (st.visual.join() !== "0,1,2,3,4" || !res.perfect) fail(tag + " after interrupted drag, correct order still scores 1,000", { st, res });
      else pass(tag + " after interrupted drag, correct order still scores 1,000");
    }

    await openTW(375, 667, true, "2026-12-26");
    await ev(`(() => { const line = document.querySelector(".timeline"); const cards = [...line.querySelectorAll(".card[data-ev]")]; const byEv = Object.fromEntries(cards.map(c => [c.dataset.ev, c])); [0,1,2,4,3].forEach(ev => line.appendChild(byEv[ev])); })()`);
    let swapped = await board();
    await lockIn();
    let swapRes = await result();
    const swapMarks = swapRes.cards.map(c => c.mark).join("");
    if (swapped.visual.join() !== "0,1,2,4,3") fail("adjacent swap setup", swapped);
    else if (!swapRes.yearsShown || swapRes.cards.map(c => c.ev).join() !== "0,1,2,4,3") fail("locked swap keeps submitted card order and years", swapRes);
    else if (!/900/.test(swapRes.body) || !/9\/10 pairs/.test(swapRes.body) || swapMarks !== "✓✓✓✗✗") fail("adjacent swap scores 900 with badges matching locked order", swapRes);
    else pass("adjacent swap scores 900 and badges match the locked-in card order");

    await openTW(375, 667, true, "2026-12-25");
    await sortAll(true);
    let st = await board();
    if (st.visual.join() !== "0,1,2,3,4") fail("Friday Christmas cards sequential touch order", st);
    else pass("Friday Christmas cards sequential touch order");
    await lockIn();
    let res = await result();
    if (!res.perfect) fail("Friday correct order scores 1,000", res);
    else pass("Friday correct order scores 1,000");

    await openTW(390, 844, false, "2026-12-26");
    const kb = await ev(`(() => { const c = document.querySelector('.timeline .card[data-ev]'); c.focus(); return c.dataset.ev; })()`);
    await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40, nativeVirtualKeyCode: 40 });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40, nativeVirtualKeyCode: 40 });
    await sleep(120);
    st = await board();
    if (st.visual[1] !== +kb || st.visual.join() !== st.dom.join()) fail("keyboard ArrowDown reorders and keeps DOM/visual aligned", { kb, st });
    else pass("keyboard ArrowDown reorders and keeps DOM/visual aligned");

    if (cdp.errors.length) fail("page exceptions", cdp.errors);
    else pass("no page exceptions");
  } catch (e) {
    fail("browser run", e && e.stack || String(e));
  }

  try { chrome.kill("SIGKILL"); } catch {}
  srv.close();
  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("all passed");
})().catch(e => { console.error(e); process.exit(1); });
