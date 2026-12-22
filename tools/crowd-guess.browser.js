/* Crowd Guess in a real browser: Ready / Flash / Guess / Reveal, EN + ES,
   mobile 390 and desktop 1280, dark (?theme=off) and holiday light theme.
   node tools/crowd-guess.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.CG_SHOTS || "/opt/cursor/artifacts";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = n => console.log("ok", n);
const DAY = "2026-12-23";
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
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-crowd-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9388", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let wsUrl = null;
  for (let i = 0; i < 40 && !wsUrl; i++) {
    try {
      const list = await fetch("http://127.0.0.1:9388/json/list").then(r => r.json());
      const page = list.find(x => x.type === "page" && x.webSocketDebuggerUrl);
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) { console.error("chrome did not start"); process.exit(1); }
  const cdp = new CDP(await wsOpen(wsUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  const errors = [];
  cdp.ws.addEventListener("message", evn => {
    const msg = JSON.parse(evn.data);
    if (msg.method === "Runtime.consoleAPICalled" && msg.params && msg.params.type === "error") errors.push((msg.params.args || []).map(a => a.value || a.description).join(" "));
    if (msg.method === "Runtime.exceptionThrown") errors.push((msg.params.exceptionDetails && (msg.params.exceptionDetails.exception || {}).description) || "exception");
  });

  const setSize = (w, h, mobile) => cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
  const open = async (url) => { await cdp.send("Page.navigate", { url: origin + url }, 40000); await sleep(900); };
  const startThink = async () => {
    const body = await text();
    if (/start think fast|empezar pensar|empezar/i.test(body) && !/flash dots|mostrar puntos|what gets bigger|más grande/i.test(body)) {
      const clicked = await clickText("/start think fast|empezar pensar r[aá]pido|empezar/i");
      if (!clicked) fail("could not start Think Fast", body.slice(0, 400));
      await sleep(500);
    }
  };
  const shot = async (name) => {
    const r = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, "base64"));
  };
  const clickText = async (re) => ev(cdp, `(() => { const b = [...document.querySelectorAll("button")].find(x => ${re}.test(x.textContent)); if (!b) return false; b.click(); return true; })()`);
  const has = (body, re) => re.test(body);
  const text = () => ev(cdp, "document.body.innerText");
  const crowd = () => ev(cdp, `(() => { const b = document.querySelector(".game-body"); const c = b && b._crowd; return c ? { phase: c.phase, round: c.round, guess: c.guess, count: c.count, dots: c.dots } : null; })()`);
  const layoutOk = async (label) => {
    const info = await ev(cdp, `(() => {
      const btns = [...document.querySelectorAll("button, input.cg-slider")].map(el => { const r = el.getBoundingClientRect(); return { t: (el.textContent || el.getAttribute("aria-label") || el.className).trim().slice(0, 40), w: r.width, h: r.height, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
      const vw = window.innerWidth, vh = window.innerHeight;
      const clipped = btns.filter(b => b.w > 0 && (b.left < -1 || b.right > vw + 1));
      const tiny = btns.filter(b => b.w > 0 && b.h > 0 && b.h < 28 && !/slider/.test(b.t));
      return { vw, vh, clipped, tiny, n: btns.length };
    })()`);
    if (info.clipped.length) fail(label + " clipped controls", info.clipped);
    else pass(label + " controls stay on screen");
  };

  const playRound = async (exact) => {
    await ev(cdp, `document.querySelector(".game-body")._crowd.flash()`);
    await sleep(50);
    const flash = await crowd();
    if (!flash || flash.phase !== "flash" || flash.dots !== flash.count) fail("flash state", flash);
    const wait = flash.round === 0 ? 1900 : flash.round === 1 ? 1600 : 1300;
    await sleep(wait);
    const guessPhase = await crowd();
    if (!guessPhase || guessPhase.phase !== "guess") fail("guess phase", guessPhase);
    const target = exact ? guessPhase.count : guessPhase.count + (guessPhase.round === 0 ? 3 : 8);
    await ev(cdp, `document.querySelector(".game-body")._crowd.setGuess(${target})`);
    await ev(cdp, `document.querySelector(".game-body")._crowd.lock()`);
    await sleep(200);
    const done = await crowd();
    if (!done || done.phase !== "done") fail("reveal phase", done);
    return done;
  };

  // ----- English mobile, dark theme, skip part 1 -----
  await setSize(390, 844, true);
  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en&theme=off");
  await ev(cdp, "localStorage.clear()");
  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en&theme=off");
  await startThink();
  let body = await text();
  if (/Eagle Eye/i.test(body)) fail("EN page shows Eagle Eye", body.slice(0, 200));
  if (!/flash dots/i.test(body) || !/dots show for 1\.8 seconds/i.test(body)) fail("EN ready", body.slice(0, 500));
  else pass("EN ready shows Flash Dots");
  await shot("crowd-guess-en-mobile-ready.png");
  await layoutOk("EN mobile ready");

  await clickText("/flash dots/i");
  await sleep(80);
  body = await text();
  if (!/look!/i.test(body)) fail("EN flash Look", body.slice(0, 400));
  else pass("EN flash shows Look");
  const flashDots = await ev(cdp, "document.querySelectorAll('.cg-svg circle').length");
  if (flashDots !== 24) fail("EN flash dot count", flashDots); else pass("EN flash shows 24 dots");
  await shot("crowd-guess-en-mobile-flash.png");

  await sleep(1900);
  body = await text();
  if (!/how many dots did you see\?/i.test(body) || !/lock in/i.test(body) || !/your guess/i.test(body)) fail("EN guess", body.slice(0, 500));
  else pass("EN guess shows slider and Lock In");
  const gone = await ev(cdp, "document.querySelectorAll('.cg-svg circle').length");
  if (gone !== 0) fail("EN guess hid dots", gone); else pass("EN guess hides dots");
  await shot("crowd-guess-en-mobile-guess.png");
  await layoutOk("EN mobile guess");

  await ev(cdp, `document.querySelector(".game-body")._crowd.setGuess(24)`);
  await clickText("/lock in/i");
  await sleep(250);
  body = await text();
  if (!/actual: 24/i.test(body) || !/\+180/.test(body) || !/there were 24 dots/i.test(body) || !/next round/i.test(body)) fail("EN reveal", body.slice(0, 700));
  else pass("EN reveal exact guess scores 180");
  await shot("crowd-guess-en-mobile-reveal.png");
  await layoutOk("EN mobile reveal");

  await sleep(400);
  await clickText("/next round/i");
  await sleep(400);
  await playRound(true);
  body = await text();
  if (!/\+270/.test(body) || !/actual: 47/i.test(body)) fail("EN round 2 exact", body.slice(0, 500));
  else pass("EN round 2 exact scores 270");
  await sleep(400);
  await clickText("/next round/i");
  await sleep(400);
  await playRound(true);
  body = await text();
  if (!/\+300/.test(body) || !/actual: 74/i.test(body) || !/see score/i.test(body)) fail("EN round 3 exact", body.slice(0, 500));
  else pass("EN round 3 exact scores 300");
  await sleep(400);
  await clickText("/see score/i");
  await sleep(400);
  body = await text();
  if (!/750\s*\/\s*750|Crowd Guess 750|750/.test(body) || /score 450/i.test(body)) fail("EN part 2 total 750", body.slice(0, 600));
  else pass("EN Crowd Guess total 750");
  await shot("crowd-guess-en-mobile-score.png");

  // partial credit on a fresh run
  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en&theme=off");
  await startThink();
  await playRound(false);
  body = await text();
  if (!/\+162/.test(body)) fail("EN round 1 off by 3 is 162", body.slice(0, 500));
  else pass("EN round 1 off by 3 scores 162");

  // ----- Spanish mobile -----
  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=es&theme=off");
  await startThink();
  body = await text();
  if (/Eagle Eye|Flash Dots|Lock In|Your guess/i.test(body)) fail("ES leftover English", body.slice(0, 500));
  if (!/mostrar puntos/i.test(body) || !/los puntos se muestran 1\.8 segundos/i.test(body)) fail("ES ready", body.slice(0, 500));
  else pass("ES ready is translated");
  await shot("crowd-guess-es-mobile-ready.png");
  await clickText("/mostrar puntos/i");
  await sleep(80);
  body = await text();
  if (!/mira!/i.test(body)) fail("ES flash", body.slice(0, 400)); else pass("ES flash ¡Mira!");
  await shot("crowd-guess-es-mobile-flash.png");
  await sleep(1900);
  body = await text();
  if (!/cuántos puntos viste/i.test(body) || !/confirmar/i.test(body) || !/tu estimación/i.test(body)) fail("ES guess", body.slice(0, 500));
  else pass("ES guess is translated");
  await shot("crowd-guess-es-mobile-guess.png");
  await layoutOk("ES mobile guess");
  await ev(cdp, `document.querySelector(".game-body")._crowd.setGuess(24)`);
  await clickText("/confirmar/i");
  await sleep(250);
  body = await text();
  if (!/había: 24/i.test(body) || !/había 24 puntos/i.test(body) || !/siguiente ronda/i.test(body)) fail("ES reveal", body.slice(0, 700));
  else pass("ES reveal is translated");
  await shot("crowd-guess-es-mobile-reveal.png");

  // ----- desktop dark + holiday light -----
  await setSize(1280, 800, false);
  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en&theme=off");
  await startThink();
  body = await text();
  if (!/flash dots/i.test(body)) fail("desktop dark ready", body.slice(0, 300)); else pass("desktop dark ready");
  await shot("crowd-guess-en-desktop-ready.png");
  await layoutOk("EN desktop ready");
  await clickText("/flash dots/i");
  await sleep(80);
  await shot("crowd-guess-en-desktop-flash.png");
  await sleep(1900);
  await shot("crowd-guess-en-desktop-guess.png");
  await ev(cdp, `document.querySelector(".game-body")._crowd.setGuess(24)`);
  await clickText("/lock in/i");
  await sleep(250);
  await shot("crowd-guess-en-desktop-reveal.png");
  await layoutOk("EN desktop reveal");

  await open("/index.html?preview=" + DAY + "&only=slot5&skip=part1&dgtest&lang=en");
  await startThink();
  const xmas = await ev(cdp, "document.documentElement.classList.contains('xmas')");
  if (!xmas) fail("default December theme is holiday light", xmas); else pass("default December view uses the holiday light theme");
  await shot("crowd-guess-en-desktop-xmas-ready.png");
  await layoutOk("EN desktop holiday ready");
  await clickText("/flash dots/i");
  await sleep(80);
  await shot("crowd-guess-en-desktop-xmas-flash.png");
  await sleep(1900);
  await shot("crowd-guess-en-desktop-xmas-guess.png");
  await ev(cdp, `document.querySelector(".game-body")._crowd.setGuess(26)`);
  await clickText("/lock in/i");
  await sleep(250);
  body = await text();
  if (!/\+180/.test(body)) fail("holiday exact-band still full points", body.slice(0, 400));
  else pass("holiday reveal full points within ±2");
  await shot("crowd-guess-en-desktop-xmas-reveal.png");

  // full Think Fast: part 1 then Crowd Guess
  await setSize(390, 844, true);
  await open("/index.html?preview=" + DAY + "&only=slot5&dgtest&lang=en&theme=off");
  await startThink();
  body = await text();
  if (!/what gets bigger the more you take away from it\?/i.test(body)) fail("part 1 riddle still present", body.slice(0, 500));
  else pass("Dec 23 part 1 is the preserved riddle");
  await ev(cdp, `(() => { const i = document.querySelector("input[type=text], textarea, input:not([type=range])"); if (!i) return false; i.value = "a hole"; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
  await clickText("/submit|lock in|check|enviar|confirmar/i");
  await sleep(400);
  await clickText("/next: crowd guess|crowd guess|adivina/i");
  await sleep(400);
  body = await text();
  if (!/flash dots/i.test(body)) fail("part 1 leads into Crowd Guess", body.slice(0, 500));
  else pass("part 1 leads into Crowd Guess");

  if (errors.length) fail("console errors", errors);
  else pass("zero console errors");

  chrome.kill();
  srv.close();
  console.log(bad ? bad + " browser checks failed" : "crowd-guess.browser.js: all pass");
  process.exit(bad ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
