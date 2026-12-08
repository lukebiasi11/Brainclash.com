// Think Fast riddle day (2026-12-09) in a real browser: intro, riddle (right and wrong), Memory Match with
// 3 deliberate misses, the combined category card, results + share row. EN and ES at 390x844.
// Screenshots: /workspace/playtest/thinkfast-riddle/ (override with TR_SHOTS). Needs google-chrome.
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.TR_SHOTS || "/workspace/playtest/thinkfast-riddle";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const check = (ok, n, d) => ok ? pass(n) : fail(n, d);
const sleep = ms => new Promise(r => setTimeout(r, ms));
function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const fp = path.normalize(path.join(ROOT, rel === "/" ? "index.html" : rel.replace(/^\/+/, "")));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".json": "application/json" }[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" }); res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } }); }
  send(method, params = {}, ms = 20000) { const id = ++this.next; return new Promise((resolve, reject) => { const t = setTimeout(() => { this.pending.delete(id); reject(new Error("timeout " + method)); }, ms);
    this.pending.set(id, { resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); } }); this.ws.send(JSON.stringify({ id, method, params })); }); }
}
const wsOpen = url => { const ws = new WebSocket(url); return new Promise((res, rej) => { ws.addEventListener("open", () => res(ws)); ws.addEventListener("error", () => rej(new Error("ws"))); }); };
const DAY = "2026-12-09";
(async () => {
  const srv = await startServer(), origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync("/tmp/bc-tr-");
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => { log += d; }); chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => { const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const w = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } }; chrome.stderr.on("data", w); w(); });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Network.enable");
  const errors = [], posts = [];
  cdp.ws.addEventListener("message", e => { const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
    if (m.method === "Page.javascriptDialogOpening") cdp.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
    if (m.method === "Network.requestWillBeSent" && !/^(GET|HEAD|OPTIONS)$/.test(m.params.request.method)) posts.push(m.params.request.method + " " + m.params.request.url); });
  const ev = async (expr, ms) => { const r = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }, ms || 20000); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result ? r.result.value : undefined; };
  const open = async (url, w, h) => { await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await cdp.send("Page.navigate", { url: origin + url });
    await ev(`new Promise(r => { const t = Date.now(); const k = () => document.querySelector(".game-body, .hero, #countdown") ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(k, 40); k(); })`); await sleep(300); };
  const shot = async name => { const img = await cdp.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64")); console.log("shot", name); };
  const clickBtn = async sel => { await ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await sleep(900); };
  const tapCard = async i => { const c = await ev(`(() => { const b = document.querySelectorAll(".mm-card")[${i}]; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await cdp.send("Input.dispatchMouseEvent", { type, x: c.x, y: c.y, button: "left", clickCount: 1 }); };
  const text = sel => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.textContent.trim() : null; })()`);
  const layout = () => ev(`({ overflowX: document.documentElement.scrollWidth - innerWidth, btnBottom: (() => { const b = document.querySelector(".game-body .btn.primary, .game-body .btn"); return b ? Math.round(b.getBoundingClientRect().bottom) : null; })(), vh: innerHeight })`);

  async function run(lang, riddleAnswer, expectRight) {
    const L = lang, T = lang + (expectRight ? "" : "-wrong");
    await open("/index.html?preview=" + DAY + "&dgtest&lang=" + L, 390, 844);
    await ev(`localStorage.clear()`);
    await open("/index.html?preview=" + DAY + "&dgtest&lang=" + L, 390, 844);
    await ev(`DGTest.at("${DAY}", 4)`); await sleep(500);
    const intro = await ev(`({ title: document.querySelector(".game-head h2").textContent, txt: document.querySelector(".intro, .game-body").textContent })`);
    check(/Think Fast|Pensar R/.test(intro.title), L + " slot name Think Fast", intro.title);
    check(/250/.test(intro.txt) && /750/.test(intro.txt) && /100/.test(intro.txt), L + " intro states 250, 750 and the 100-point miss", intro.txt.slice(0, 400));
    await shot(`01-intro-${T}.png`);
    await clickBtn(".game-body .btn.primary.big");
    // Riddle screen
    const rd = await ev(`({ sub: document.querySelector(".game-head .muted") && document.querySelector(".game-head .muted").textContent, prompt: (document.querySelector(".prompt")||{}).textContent, timer: (document.querySelector(".timer-text")||{}).textContent, input: !!document.querySelector("input.txt") })`);
    check(rd.input && /45s/.test(rd.timer || "") && /250/.test(rd.sub || ""), L + " riddle screen: typed input, 45 s timer, 250 pts", rd);
    check(L === "en" ? /What gets bigger the more you take away from it\?/.test(rd.prompt) : /¿Qué cosa se hace más grande cuanto más le quitas\?/.test(rd.prompt), L + " riddle text", rd.prompt);
    await shot(`02-riddle-${T}.png`);
    await ev(`(() => { const i = document.querySelector("input.txt"); i.value = ${JSON.stringify(riddleAnswer)}; document.querySelector("form.answer").requestSubmit(); })()`); await sleep(700);
    const after = await ev(`({ score: (document.querySelector(".runtotal b")||{}).textContent, body: document.querySelector(".game-body").textContent })`);
    check(String(after.score) === (expectRight ? "250" : "0"), L + " riddle " + (expectRight ? "right = 250" : "wrong = 0") + " in the header score", after.score);
    await shot(`03-riddle-answered-${T}.png`);
    await clickBtn(".game-body .btn.primary.big, .game-body .next-btn, .game-body .btn.primary");
    const g = await ev(`!!document.querySelector(".mm-grid")`);
    if (!g) { await sleep(1500); }
    check(await ev(`!!document.querySelector(".mm-grid")`), L + " Memory Match follows the riddle");
    await sleep(2300); // past the 1.5 s peek
    const chip0 = await text(".mm-moves");
    check(/0/.test(chip0) && /2|gratis|free/.test(chip0), L + " miss chip starts at 0 with free misses", chip0);
    // board
    const pairs = await ev(`(() => { const c = MemoryMatch.deal(MemoryMatch.seedFor("${DAY}")); const m = {}; c.forEach((id, i) => (m[id] = m[id] || []).push(i)); return Object.values(m); })()`);
    // 3 misses: tap non-matching indexes from different pairs
    const miss = [[pairs[0][0], pairs[1][0]], [pairs[2][0], pairs[3][0]], [pairs[4][0], pairs[5][0]]];
    for (const [a, b] of miss) { await tapCard(a); await tapCard(b); await sleep(900); }
    const chip3 = await text(".mm-moves"), msg3 = await text(".mm-msg");
    check(/3/.test(chip3) && /100/.test(chip3), L + " after 3 misses the chip shows 3 and −100", chip3);
    check(/100/.test(msg3), L + " third miss says −100", msg3);
    await shot(`04-game-3-misses-${T}.png`);
    const live = await text(".runtotal b");
    for (const pr of pairs) { await tapCard(pr[0]); await tapCard(pr[1]); await sleep(450); }
    await sleep(2600); // reveal, then the summary hands off to the category card
    const done = await ev(`({ cat: (document.querySelector(".cat-score b")||{}).textContent, split: (document.querySelector(".tf-split")||{}).textContent, sum: document.querySelector(".mm-summary") ? document.querySelector(".mm-summary").textContent : null, hidden: document.querySelector(".mm-summary") && document.querySelector(".mm-summary").hidden })`);
    const expectGame = 650, expectTotal = (expectRight ? 250 : 0) + expectGame;
    check(String(done.cat).replace(/,/g, "") === String(expectTotal), L + " category score = riddle + game (" + expectTotal + ")", done);
    check(done.split && done.split.indexOf(String(expectRight ? 250 : 0)) >= 0 && done.split.indexOf("650") >= 0, L + " split line shows both parts", done.split);
    check(/100/.test(done.sum || "") && /200/.test(done.sum || "") === false || /−100/.test(done.sum || ""), L + " summary shows the miss penalty", done.sum);
    check(!/bonus|bono/i.test(done.sum || ""), L + " no time bonus row", done.sum);
    await ev(`document.querySelectorAll(".result-modal").forEach(m => m.remove())`); await sleep(300);
    await shot(`05-category-done-${T}.png`);
    check(live != null, L + " live score visible");
    const ls = await ev(`(() => { const k = Object.keys(localStorage).filter(k => /^dg-2026/.test(k)); return k.length; })()`);
    check(ls === 0, L + " preview saves no dg-day state", ls);
    // results with a saved split
    await ev(`DGTest.openResults("${DAY}", [900, 800, 700, 600, ${expectTotal}], { details: ["", "", "", "", "${expectRight ? 250 : 0}/${expectGame}"] })`); await sleep(900);
    const res = await ev(`({ split: (document.querySelector("[data-slot5-split]")||{}).textContent, share: (document.querySelector("pre.share")||{}).textContent, final: (document.querySelector("#finalnum")||{}).textContent })`);
    check(res.split && res.split.indexOf("650") >= 0, L + " results screen shows the combined split", res.split);
    check(/🧠 \S\S\S?\S?$/m.test(res.share || "") || /🧠 /.test(res.share || ""), L + " share text has the Think Fast row", res.share);
    const tiles = ((res.share || "").split("\n").find(l => l.startsWith("🧠")) || "").replace("🧠 ", "");
    check([...tiles].length === 2, L + " share row has two tiles (riddle, game)", tiles);
    await ev(`window.scrollTo(0, 0)`); await shot(`06-results-${T}.png`);
    const lay = await layout(); check(lay.overflowX <= 0, L + " no horizontal overflow", lay);
  }
  try {
    await run("en", "a hole", true);
    await run("es", "agujero", true);
    await run("en", "a balloon", false);
    // Riddle wrong in ES typed variant check + old day unaffected
    await open("/index.html?preview=2026-12-05&dgtest&lang=en", 390, 844);
    await ev(`DGTest.at("2026-12-05", 4)`); await sleep(500);
    await clickBtn(".game-body .btn.primary.big");
    check(await ev(`!!document.querySelector(".mm-grid, .mm-play")`) && !(await ev(`!!document.querySelector("input.txt")`)), "12-05 (old day) goes straight to Memory Match, no riddle");
    const old = await ev(`({ mm: MemoryMatch.hardOn("2026-12-05"), cap: DGTest.cap("2026-12-05", 4) })`);
    check(!old.mm && old.cap === 1000, "12-05 keeps original scoring and a 1,000 slot", old);
    check(errors.length === 0, "no JS errors", errors.slice(0, 3));
    check(posts.length === 0, "no POST/PUT requests (nothing saved or sent)", posts.slice(0, 3));
  } catch (e) { fail("exception", String(e && e.stack || e)); }
  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all ok");
  process.exit(bad ? 1 : 0);
})();
