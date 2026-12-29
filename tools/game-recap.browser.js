/* Phone-size Dec 29 playthrough for Game Recap.
   node tools/game-recap.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.RECAP_SHOTS || "/opt/cursor/artifacts";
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
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-recap-"));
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
  const shot = async name => {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64"));
  };
  const text = () => ev("document.body.innerText");
  async function open(url) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.send("Page.navigate", { url: origin + url });
    await waitFor("document.querySelector('#app') && document.querySelector('#app').children.length");
    await ev(`localStorage.setItem("bc-board-eligible", "yes"); localStorage.setItem("bc-board-name", "Luna");`);
    await sleep(400);
  }
  const clickText = async re => ev(`(() => { const b = [...document.querySelectorAll("button, a")].find(x => ${re}.test((x.textContent || "").trim()) && !x.disabled); if (b) b.click(); return b ? b.textContent.trim() : ""; })()`);
  const must = async (expr, label, ms) => { if (!await waitFor(expr, ms || 12000)) throw new Error("timeout " + label + " :: " + (await text()).slice(0, 240)); };
  const startCat = async () => {
    await sleep(900);
    const hit = await clickText("/start/i");
    if (!hit) throw new Error("no start button: " + await ev(`JSON.stringify([...document.querySelectorAll("button")].map(b => b.textContent.trim()))`));
    await sleep(500);
  };
  const entered = { pins: [], order: [], spot: [], words: [], cityFound: [] };

  try {
    await open("/index.html?preview=2026-12-29&lang=en&review=1");
    let body = await text();
    if (!/Game Recap/.test(body) && !documentHasRecap()) {
      // review=1 before a finished run must not open the recap
    }
    const blocked = await ev(`!document.querySelector("[data-recap]") && !/Liberty Bell|Correct location|Your order/.test(document.body.innerText)`);
    if (blocked) pass("preview review URL is blocked before a finished run");
    else fail("preview review URL is blocked before a finished run", body.slice(0, 300));

    await open("/index.html?preview=2026-12-29&lang=en");
    await must(`/Start|Lock in|Where is/i.test(document.body.innerText)`, "world intro");
    await startCat();

    // World Rush: lock the opening aim for pin 1, then lock again for pin 2.
    for (let n = 0; n < 2; n++) {
      await must(`/Lock in pin/i.test(document.body.innerText)`, "lock pin");
      const name = await ev(`(document.querySelector(".wr-prompt b") || {}).textContent || ""`);
      await clickText("/Lock in pin/");
      await sleep(250);
      const guess = await ev(`(() => { const log = JSON.parse(localStorage.getItem("dg-review:preview:2026-12-29") || "null"); const pin = log && log.items.filter(x => x.kind === "pin").pop(); return pin && pin.guess; })()`);
      entered.pins.push({ name, guess });
      await clickText("/Next pin|See|Next/");
      await sleep(250);
    }
    await clickText("/Next|Time Warp/");
    await sleep(300);
    await startCat();

    // Time Warp: lock the shuffled order as shown.
    await must(`/Lock in order/i.test(document.body.innerText)`, "time warp", 15000);
    entered.order = await ev(`[...document.querySelectorAll(".timeline .card .cap")].map(n => n.textContent.trim())`);
    await clickText("/Lock in order/");
    await sleep(400);
    await clickText("/Next|Spotlight/");
    await sleep(300);
    await startCat();

    // Spotlight Q1: pick a wrong coach on purpose.
    await must(`/Zen Master|Phil Jackson/i.test(document.body.innerText)`, "spotlight q1", 15000);
    const q1 = await clickText("/Gregg Popovich/");
    entered.spot.push({ q: 1, picked: q1 || "Gregg Popovich" });
    await sleep(400);
    await clickText("/Next question/");
    await sleep(300);

    // Q2: pick Phoebe and Joey, miss Rachel, add one wrong name.
    await must(`/Friends/i.test(document.body.innerText)`, "spotlight q2");
    await clickText("/Phoebe Buffay/");
    await clickText("/Joey Tribbiani/");
    await clickText("/Ted Mosby/");
    entered.spot.push({ q: 2, picked: ["Phoebe Buffay", "Joey Tribbiani", "Ted Mosby"] });
    await clickText("/Submit/");
    await sleep(400);
    await clickText("/Next question/");
    await sleep(300);

    // Q3: pair in the order shown, which is unlikely to be perfect.
    await must(`/Match each song|Purple Haze/i.test(document.body.innerText)`, "spotlight q3");
    const lefts = await ev(`[...document.querySelectorAll(".match-left .match-chip")].map(n => n.textContent.trim())`);
    const rights = await ev(`[...document.querySelectorAll(".match-right .match-chip")].map(n => n.textContent.trim())`);
    for (let i = 0; i < lefts.length; i++) {
      await ev(`document.querySelectorAll(".match-left .match-chip")[${i}].click()`);
      await sleep(80);
      await ev(`document.querySelectorAll(".match-right .match-chip")[${i}].click()`);
      await sleep(80);
    }
    entered.spot.push({ q: 3, lefts, rights });
    await clickText("/Lock in pairs/");
    await must(`/Next: Word/i.test(document.body.innerText)`, "spotlight next", 8000);
    await sleep(400);
    await clickText("/Next: Word/i");
    await sleep(400);
    await startCat();

    // Word Bridge: first puzzle right, second wrong then corrected, then the rest right.
    const bridge = ["WEB", "NOPE", "BLIND", "WASH", "SCREEN", "FORTH"];
    await must(`/Missing word|Word Bridge|Puzzle/i.test(document.body.innerText)`, "word bridge", 15000);
    for (let i = 0; i < 6; i++) {
      await must(`document.querySelector("input.txt")`, "bridge input " + i);
      const prompt = await ev(`(document.querySelector(".bridge") || {}).innerText || ""`);
      await ev(`(() => { const inp = document.querySelector("input.txt"); inp.value = ${JSON.stringify(bridge[i])}; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.form.requestSubmit(); })()`);
      entered.words.push({ prompt, typed: bridge[i] });
      await sleep(450);
      if (bridge[i] === "NOPE") {
        await ev(`(() => { const inp = document.querySelector("input.txt"); if (!inp) return; inp.value = "FRONT"; inp.form.requestSubmit(); })()`);
        entered.words[entered.words.length - 1].typed = "FRONT";
        entered.words[entered.words.length - 1].first = "NOPE";
        await sleep(450);
      }
    }
    await sleep(400);
    await clickText("/Next|City|Think/");
    await sleep(300);
    await startCat();
    await sleep(300);
    await clickText("/Start/");
    await sleep(400);

    // City Street: find bird, clock, and apple. Leave the rest. One wrong double-tap.
    await must(`document.querySelector(".cs-play svg")`, "city street", 15000);
    async function dbl(x, y) {
      await ev(`(() => {
        const s = document.querySelector(".cs-play svg");
        const r = s.getBoundingClientRect();
        const cx = r.left + (${x} / 320) * r.width, cy = r.top + (${y} / 240) * r.height;
        s.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, clientX: cx, clientY: cy }));
      })()`);
      await sleep(1100);
    }
    await dbl(248, 26); entered.cityFound.push("bird");
    await dbl(168, 50); entered.cityFound.push("clock");
    await dbl(36, 148); entered.cityFound.push("apple");
    await dbl(10, 10);
    await must(`/You found|Category score|See final/i.test(document.body.innerText)`, "city end", 50000);
    await sleep(800);
    await clickText("/See final results|See results/");
    await sleep(600);
    await clickText("/See results/");
    await sleep(500);

    body = await text();
    const hasBtn = await ev(`!![...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Game Recap")`);
    if (hasBtn) pass("results screen has Game Recap");
    else fail("results screen has Game Recap", body.slice(0, 400));
    await ev(`document.querySelector("[data-action=game-recap]").scrollIntoView({ block: "center" })`);
    await sleep(200);
    await shot("recap-results-button.png");

    await clickText("/Game Recap/");
    await waitFor(`document.querySelector("[data-recap]")`);
    await sleep(600);
    body = await text();
    if (/Game Recap/.test(body) && /Liberty Bell|Campana/.test(body)) pass("world recap shows the pin");
    else fail("world recap shows the pin", body.slice(0, 500));
    const pinLog = await ev(`JSON.parse(localStorage.getItem("dg-review:preview:2026-12-29")).items.filter(x => x.kind === "pin")`);
    if (pinLog.length === 2 && entered.pins.every((p, i) => pinLog[i] && pinLog[i].guess && Math.abs(pinLog[i].guess.lat - p.guess.lat) < 0.01)) pass("world recap matches the pins that were locked");
    else fail("world recap matches the pins that were locked", { entered: entered.pins, pinLog });
    await ev(`document.querySelector("[data-recap-map]").scrollIntoView({ block: "center" })`);
    await sleep(400);
    await shot("recap-world.png");

    await ev(`document.querySelector('[data-recap-tab="1"]').click()`);
    await sleep(200);
    body = await text();
    const orderLog = await ev(`JSON.parse(localStorage.getItem("dg-review:preview:2026-12-29")).items.find(x => x.kind === "timeline")`);
    if (orderLog && entered.order.length === 5 && orderLog.yours.map(r => r.text).join("|") === entered.order.join("|")) pass("time warp recap matches the locked order");
    else fail("time warp recap matches the locked order", { entered: entered.order, orderLog });
    if (/Your order/.test(body) && /Correct order/.test(body) && /1865/.test(body)) pass("time warp recap shows both orders and years");
    else fail("time warp recap shows both orders and years", body.slice(0, 500));
    await shot("recap-time.png");

    await ev(`document.querySelector('[data-recap-tab="2"]').click()`);
    await sleep(200);
    body = await text();
    if (/Gregg Popovich/.test(body) && /Phil Jackson/.test(body) && /Phoebe Buffay/.test(body) && /Rachel Green/.test(body) && /Ted Mosby/.test(body)) pass("spotlight recap shows the entered answers");
    else fail("spotlight recap shows the entered answers", body.slice(0, 700));
    if (!/placeholder|No photo/i.test(body)) pass("spotlight recap has no photo placeholder");
    else fail("spotlight recap has no photo placeholder", body.slice(0, 300));
    await shot("recap-spotlight.png");

    await ev(`document.querySelector('[data-recap-tab="3"]').click()`);
    await sleep(200);
    body = await text();
    if (/WEB/.test(body) && /FRONT/.test(body) && /BLIND/.test(body)) pass("word bridge recap shows answers");
    else fail("word bridge recap shows answers", body.slice(0, 500));
    const wordLog = await ev(`JSON.parse(localStorage.getItem("dg-review:preview:2026-12-29")).items.filter(x => x.kind === "bridge").map(x => x.typed + ":" + x.status)`);
    if (wordLog[0] === "WEB:right" && /FRONT:right/.test(wordLog[1] || "")) pass("word bridge recap matches what was typed");
    else fail("word bridge recap matches what was typed", wordLog);
    await shot("recap-word.png");

    await ev(`document.querySelector('[data-recap-tab="4"]').click()`);
    await sleep(200);
    body = await text();
    const cityLog = await ev(`JSON.parse(localStorage.getItem("dg-review:preview:2026-12-29")).items.find(x => x.kind === "city")`);
    if (cityLog && entered.cityFound.every(id => cityLog.found.includes(id)) && cityLog.missed.length >= 1) pass("city street recap matches finds and misses");
    else fail("city street recap matches finds and misses", cityLog);
    if (/Bird missing|Misses|Wrong taps/.test(body) && await ev(`document.querySelectorAll(".rv-city-svg").length === 2`)) pass("city street recap shows both pictures");
    else fail("city street recap shows both pictures", body.slice(0, 400));
    await ev(`document.querySelector(".rv-city").scrollIntoView({ block: "center" })`);
    await sleep(200);
    await shot("recap-city.png");

    const before = await ev(`localStorage.getItem("dg-review:preview:2026-12-29")`);
    await open("/index.html?preview=2026-12-29&lang=en&review=1");
    await waitFor(`document.querySelector("[data-recap]")`);
    const after = await ev(`localStorage.getItem("dg-review:preview:2026-12-29")`);
    body = await text();
    if (before === after && /Game Recap/.test(body) && /WEB/.test(await ev(`document.querySelector('[data-recap-tab="3"]').click(); document.body.innerText`))) pass("recap survives a reload");
    else fail("recap survives a reload", body.slice(0, 300));

    // Home button: a finished daily run on this device.
    const today = await ev(`(() => { const s = localStorage.getItem("dg-review:preview:2026-12-29"); return s; })()`);
    const day = await ev(`new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())`);
    await ev(`localStorage.setItem(${JSON.stringify("dg-")} + ${JSON.stringify("")}, "")`);
    await ev(`(() => { const day = ${JSON.stringify("")}; })()`);
    await ev(`localStorage.setItem("dg-" + ${JSON.stringify("DAY")}, JSON.stringify({ key: "DAY", scores: [500, 400, 300, 200, 100], details: ["", "", "", "", ""] }))`.replace(/DAY/g, day));
    await ev(`(() => { const raw = localStorage.getItem("dg-review:preview:2026-12-29"); const log = JSON.parse(raw); log.key = ${JSON.stringify(day)}; log.mode = "daily"; log.complete = true; log.scores = [500, 400, 300, 200, 100]; localStorage.setItem("dg-review:daily:" + ${JSON.stringify(day)}, JSON.stringify(log)); })()`);
    await open("/index.html?lang=en");
    body = await text();
    const homeBtn = await ev(`!![...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Game Recap")`);
    if (homeBtn && /view results/i.test(body)) pass("home screen has Game Recap after today's game");
    else fail("home screen has Game Recap after today's game", body.slice(0, 400));
    await ev(`document.querySelector("[data-action=game-recap]").scrollIntoView({ block: "center" })`);
    await sleep(200);
    await shot("recap-home-button.png");

    await ev(`(() => { const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); localStorage.removeItem("dg-" + day); })()`);
    await open("/index.html?lang=en&review=1");
    body = await text();
    if (!await ev(`!!document.querySelector("[data-recap]")`) && !/Correct location|Your order/.test(body)) pass("daily review URL is blocked before completion");
    else fail("daily review URL is blocked before completion", body.slice(0, 300));

    if (cdp.errors.length) fail("page exceptions", cdp.errors.slice(0, 5));
    else pass("no page exceptions");
  } catch (e) {
    fail("playthrough crashed", e && e.stack || String(e));
    try { await shot("recap-crash.png"); console.log(await text()); } catch (e2) {}
  }

  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all passed");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

function documentHasRecap() { return false; }
