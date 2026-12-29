/* Game Recap from the Clash Complete popup must close the overlay.
   node tools/game-recap-popup.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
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
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-recap-popup-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => { log += d; }); chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const w = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", w); chrome.stdout.on("data", w); w();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable"); await cdp.send("Runtime.enable");
  const ev = async expression => {
    const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
    return r.result ? r.result.value : undefined;
  };
  const waitFor = async (expr, ms = 12000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (await ev(`(() => { try { return !!(${expr}); } catch (e) { return false; } })()`)) return true;
      await sleep(80);
    }
    return false;
  };

  try {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await cdp.send("Page.navigate", { url: origin + "/index.html?dgtest&lang=en" });
    await waitFor("document.querySelector('#app') && window.DGTest");
    const day = await ev(`new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())`);
    await ev(`(() => {
      const day = ${JSON.stringify("DAY")};
      localStorage.setItem("bc-board-eligible", "no");
      localStorage.setItem("dg-" + day, JSON.stringify({ key: day, scores: [500, 400, 300, 200, 100], details: ["a","b","c","d","e"] }));
      localStorage.setItem("dg-review:daily:" + day, JSON.stringify({ v: 1, key: day, mode: "daily", complete: true, scores: [500, 400, 300, 200, 100], details: ["a","b","c","d","e"], items: [{ slot: 0, kind: "pin", i: 0, name: "Liberty Bell", guess: { lat: 40, lon: -75 }, km: 12, pts: 498 }] }));
    })()`.replace('"DAY"', JSON.stringify(day)));
    await ev(`DGTest.completionPopup(${JSON.stringify(day)}, [500, 400, 300, 200, 100])`);
    if (!await waitFor(`document.querySelector(".result-modal [data-action=game-recap]")`)) throw new Error("popup recap button missing");
    pass("finished daily popup shows Game Recap");

    await ev(`document.querySelector(".result-modal [data-action=game-recap]").click()`);
    await sleep(200);
    const after = await ev(`(() => {
      const modal = document.querySelector(".result-modal");
      const recap = document.querySelector("[data-recap]");
      const hit = document.elementFromPoint(Math.round(innerWidth / 2), 80);
      return {
        modal: !!modal,
        recap: !!recap,
        title: recap && (recap.querySelector(".rv-title") || {}).textContent,
        hitInModal: !!(hit && hit.closest && hit.closest(".result-modal")),
        hitInRecap: !!(hit && hit.closest && hit.closest("[data-recap]")),
        inGame: document.body.classList.contains("in-game"),
        fx: !!document.querySelector(".rain-layer, .confetti-canvas, .fx-canvas, .breeze-layer"),
        scrollY: window.scrollY
      };
    })()`);
    if (!after.modal && after.recap && after.title === "Game Recap" && !after.hitInModal && after.scrollY === 0) pass("popup Game Recap closes the overlay and shows the recap");
    else fail("popup Game Recap closes the overlay and shows the recap", after);

    await ev(`document.querySelector("[data-action=recap-back]").click()`);
    await sleep(200);
    const back = await ev(`(() => ({
      modal: !!document.querySelector(".result-modal"),
      recap: !!document.querySelector("[data-recap]"),
      results: /Today's Clash complete|Final score/i.test(document.body.innerText),
      recapBtn: !!document.querySelector("[data-action=game-recap]")
    }))()`);
    if (!back.modal && !back.recap && back.results && back.recapBtn) pass("Back from popup recap lands on results without the popup");
    else fail("Back from popup recap lands on results without the popup", back);

    await ev(`document.querySelector("[data-action=game-recap]").click()`);
    await sleep(200);
    const fromResults = await ev(`!!document.querySelector("[data-recap]") && !document.querySelector(".result-modal")`);
    if (fromResults) pass("results screen Game Recap still opens");
    else fail("results screen Game Recap still opens");
    await ev(`document.querySelector("[data-action=recap-back]").click()`);
    await sleep(200);

    await cdp.send("Page.navigate", { url: origin + "/index.html?lang=en" });
    await waitFor("document.querySelector('#app') && document.querySelector('#app').children.length");
    await ev(`(() => {
      const day = ${JSON.stringify(day)};
      localStorage.setItem("bc-board-eligible", "no");
      localStorage.setItem("dg-" + day, JSON.stringify({ key: day, scores: [500, 400, 300, 200, 100], details: ["a","b","c","d","e"] }));
      localStorage.setItem("dg-review:daily:" + day, JSON.stringify({ v: 1, key: day, mode: "daily", complete: true, scores: [500, 400, 300, 200, 100], details: [], items: [] }));
    })()`);
    await cdp.send("Page.navigate", { url: origin + "/index.html?lang=en" });
    await waitFor(`!![...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Game Recap")`);
    await ev(`document.querySelector("[data-action=game-recap]").click()`);
    await sleep(200);
    const fromHome = await ev(`!!document.querySelector("[data-recap]") && !document.querySelector(".result-modal")`);
    if (fromHome) pass("home screen Game Recap still opens");
    else fail("home screen Game Recap still opens", await ev("document.body.innerText"));
    await ev(`document.querySelector("[data-action=recap-back]").click()`);
    await sleep(200);
    const homeBack = await ev(`/View results/i.test(document.body.innerText) && !document.querySelector("[data-recap]") && !document.querySelector(".result-modal")`);
    if (homeBack) pass("Back from home recap returns home");
    else fail("Back from home recap returns home", await ev("document.body.innerText"));

    const unexpected = cdp.errors.filter(e => !/createRadialGradient/.test(e));
    if (unexpected.length) fail("page exceptions", unexpected.slice(0, 5));
    else pass("no page exceptions");
  } catch (e) {
    fail("popup recap test crashed", e && e.stack || String(e));
  }

  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all passed");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
