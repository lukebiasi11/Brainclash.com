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
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-slice-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9377", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let wsUrl = null;
  for (let i = 0; i < 40 && !wsUrl; i++) {
    try {
      const list = await fetch("http://127.0.0.1:9377/json/list").then(r => r.json());
      const page = list.find(x => x.type === "page" && x.webSocketDebuggerUrl);
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) { console.error("chrome did not start"); process.exit(1); }
  const cdp = new CDP(await wsOpen(wsUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });

  const open = async (url) => { await cdp.send("Page.navigate", { url: origin + url }); await sleep(700); };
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

  await open("/index.html?preview=" + DAY + "&only=slot5&dgtest&lang=en");
  await sleep(400);
  await clickText("/Start/");
  await sleep(500);
  const rd = await ev(cdp, `document.body.innerText`);
  if (/I have cities, but no houses/i.test(rd) && !/wetter the more it dries|gets bigger the more you take/i.test(rd)) pass("Sunday Think Fast opens on the map riddle");
  else fail("map riddle", rd.slice(0, 400));
  await shot("sunday_map_riddle_375.png");

  await ev(cdp, `(() => { const i = document.querySelector("input.txt"); if (i) { i.value = "map"; document.querySelector("form.answer").requestSubmit(); } })()`);
  await sleep(700);
  await clickText("/Next: Slice It|Slice It/");
  await sleep(600);
  const sliceReady = await ev(cdp, `!!document.querySelector(".si-svg") && !!document.querySelector(".si-confirm")`);
  if (sliceReady) pass("Slice It shows the shape and a Confirm button");
  else fail("Slice It screen", await ev(cdp, "document.body.innerText"));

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

  await drag(box.l + box.w * 0.25, box.t + box.h * 0.45, box.l + box.w * 0.75, box.t + box.h * 0.48);
  await sleep(200);
  const afterAdjust = await ev(cdp, `(() => { const hook = document.querySelector(".game-body")._slice; return { confirmed: !!(hook && hook.confirmed), result: !document.querySelector(".si-result").hidden }; })()`);
  if (!afterAdjust.confirmed && !afterAdjust.result) pass("adjusting the line after release still does not submit");
  else fail("adjust does not submit", afterAdjust);
  await shot("sunday_slice_it_confirm_375.png");

  await ev(cdp, `document.querySelector(".si-confirm").click()`);
  await sleep(300);
  const afterConfirm = await ev(cdp, `(() => { const hook = document.querySelector(".game-body")._slice; const res = document.querySelector(".si-result"); return { confirmed: !!(hook && hook.confirmed), result: res && !res.hidden, text: res ? res.textContent : "" }; })()`);
  if (afterConfirm.confirmed && afterConfirm.result && /%/.test(afterConfirm.text)) pass("Confirm submits the cut and shows the split");
  else fail("Confirm submits", afterConfirm);

  chrome.kill();
  srv.close();
  if (bad) process.exitCode = 1;
  console.log(bad ? bad + " browser checks failed" : "slice-it.browser.js: all pass");
})().catch(err => { console.error(err); process.exit(1); });
