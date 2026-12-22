/* Crowd Guess in a real browser: slider starts at 0, four rounds, EN/ES, desktop and mobile.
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
const sleep = ms => new Promise(r => setTimeout(r, ms));

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const ext = path.extname(fp);
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".json": "application/json" }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map(); this.errors = [];
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (msg.method === "Runtime.exceptionThrown") this.errors.push((msg.params.exceptionDetails && (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || msg.params.exceptionDetails.text)) || "exception");
      if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") this.errors.push((msg.params.args || []).map(a => a.value || a.description || "").join(" "));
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
async function ev(cdp, expression, ms) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, ms || 20000);
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
  return r.result ? r.result.value : undefined;
}

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-crowd-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; chrome.stderr.on("data", d => { log += d; }); chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => { const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const w = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } }; chrome.stderr.on("data", w); w(); });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?about:blank", { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  const open = async (url) => {
    await cdp.send("Page.navigate", { url: origin + url }, 40000);
    await sleep(700);
  };
  const shot = async (name) => {
    const r = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(r.data, "base64"));
  };
  const clickText = async (re) => ev(cdp, `(() => { const b = [...document.querySelectorAll("button")].find(x => ${re}.test(x.textContent)); if (!b) return false; b.click(); return true; })()`);
  const waitFor = async (expr, ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < (ms || 8000)) {
      if (await ev(cdp, expr)) return true;
      await sleep(80);
    }
    return false;
  };
  const viewport = async (w, h, mobile) => {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
  };

  const playCrowd = async (label, lang) => {
    const es = lang === "es";
    await open("/index.html?preview=2026-12-22&only=slot5&skip=part1&cgfast&dgtest&lang=" + lang);
    await ev(cdp, "localStorage.clear()");
    await open("/index.html?preview=2026-12-22&only=slot5&skip=part1&cgfast&dgtest&lang=" + lang);
    await sleep(400);
    const intro = await ev(cdp, `({ text: document.body.innerText, start: [...document.querySelectorAll("button")].some(b => /Start|Empezar/.test(b.textContent)), overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 })`);
    const introOk = intro.start && (es ? /Adivina la multitud|multitud/i.test(intro.text) : /Crowd Guess/.test(intro.text)) && !/Rule Breaker|Caza la regla/.test(intro.text) && !intro.overflow;
    if (introOk) pass(label + " intro names Crowd Guess");
    else fail(label + " intro", intro);
    await shot(label.replace(/\s+/g, "_") + "_intro.png");
    await sleep(800);
    await clickText("/Start Think Fast|Start|Empezar/");
    const dirsReady = await waitFor(`document.querySelector(".intro1__tag") && /How to play|Cómo jugar/i.test(document.querySelector(".intro1__tag").textContent) && document.querySelectorAll(".cg-example .cg-svg circle").length === 11`, 5000);
    const dirs = await ev(cdp, `(() => { const btn = [...document.querySelectorAll(".action-bar .btn, button")].find(b => /Start|Empezar/.test(b.textContent)); const r = btn && btn.getBoundingClientRect(); return { text: document.body.innerText, intro: !!document.querySelector(".intro1"), how: /How to play|Cómo jugar/.test(document.body.innerText), flash: /2\\.5–3\\.5/.test(document.body.innerText), example: /Example|Ejemplo/.test(document.body.innerText), slider: (document.querySelector(".cg-example .slider-val") || {}).textContent, dots: document.querySelectorAll(".cg-example .cg-svg circle").length, start: !!btn, startVisible: !!(r && r.bottom <= innerHeight + 2 && r.top >= 0), overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 }; })()`);
    if (dirsReady && dirs.intro && dirs.how && dirs.flash && dirs.example && dirs.slider === "0" && dirs.dots === 11 && dirs.start && dirs.startVisible && !dirs.overflow) pass(label + " directions card");
    else fail(label + " directions", dirs);
    await shot(label.replace(/\s+/g, "_") + "_directions.png");
    await sleep(400);
    await clickText("/Start →|Empezar →|Start|Empezar/");
    await waitFor(`document.querySelectorAll(".cg-svg circle").length === 26`, 4000);

    const answers = [26, 42, 48, 29];
    for (let i = 0; i < 4; i++) {
      const wantDots = [26, 63, 48, 58][i];
      const flashed = await waitFor(`document.querySelectorAll(".cg-svg circle").length === ${wantDots}`, 5000);
      const flash = await ev(cdp, `(() => { const body = document.querySelector(".game-body"); const hook = body && body._crowd; const dots = [...document.querySelectorAll(".cg-svg circle")]; const prompt = (document.querySelector(".cg-prompt") || {}).textContent || ""; return { flashed: !!(hook && (hook.phase === "flash" || hook.phase === "guess")), n: dots.length, prompt, round: hook && hook.round, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 }; })()`);
      const visible = await ev(cdp, `(() => { const hide = document.querySelector(".cg-hide"); const svg = document.querySelector(".cg-svg"); const hideOn = hide && getComputedStyle(hide).display !== "none"; const svgOn = svg && getComputedStyle(svg).display !== "none"; return { hideOn, svgOn, dots: document.querySelectorAll(".cg-svg circle").length }; })()`);
      if (flashed && flash.n === wantDots && flash.prompt && !flash.overflow && visible.svgOn && !visible.hideOn) pass(label + " round " + (i + 1) + " flash shows " + flash.n + " dots");
      else fail(label + " round " + (i + 1) + " flash", { flash, visible });
      if (i === 0) await shot(label.replace(/\s+/g, "_") + "_round1_flash.png");
      const guessed = await waitFor(`document.querySelector(".slider-range") && document.querySelector(".game-body") && document.querySelector(".game-body")._crowd && document.querySelector(".game-body")._crowd.phase === "guess"`, 4000);
      const slider = await ev(cdp, `(() => { const r = document.querySelector(".slider-range"); const v = document.querySelector(".slider-val"); return { ready: !!r, value: r && r.value, shown: v && v.textContent, min: r && r.min, hidden: !!document.querySelector(".cg-hide") && !document.querySelector(".cg-hide").hidden }; })()`);
      if (guessed && slider.value === "0" && slider.shown === "0" && slider.min === "0") pass(label + " round " + (i + 1) + " slider starts at 0");
      else fail(label + " round " + (i + 1) + " slider start", slider);
      if (i === 0) await shot(label.replace(/\s+/g, "_") + "_round1_slider0.png");
      await ev(cdp, `(() => { const hook = document.querySelector(".game-body") && document.querySelector(".game-body")._crowd; if (hook && hook.setGuess) hook.setGuess(${answers[i]}); })()`);
      const live = await ev(cdp, `(() => { const r = document.querySelector(".slider-range"); const v = document.querySelector(".slider-val"); return { value: r && r.value, shown: v && v.textContent }; })()`);
      if (live.value === String(answers[i]) && live.shown === String(answers[i])) pass(label + " round " + (i + 1) + " live slider updates to " + answers[i]);
      else fail(label + " round " + (i + 1) + " live slider", live);
      await ev(cdp, `(() => { const hook = document.querySelector(".game-body") && document.querySelector(".game-body")._crowd; if (hook && hook.lock) hook.lock(); })()`);
      await sleep(250);
      const result = await ev(cdp, `(() => { const res = document.querySelector(".cg-result"); return { text: res && res.textContent, next: [...document.querySelectorAll("button")].some(b => /Next round|See score|Siguiente ronda|Ver puntaje/.test(b.textContent)) }; })()`);
      const revealed = await ev(cdp, `(() => { const hide = document.querySelector(".cg-hide"); const svg = document.querySelector(".cg-svg"); return { hideOn: hide && getComputedStyle(hide).display !== "none", svgOn: svg && getComputedStyle(svg).display !== "none", dots: document.querySelectorAll(".cg-svg circle").length }; })()`);
      if (result.text && /\+/.test(result.text) && result.next && revealed.svgOn && !revealed.hideOn && revealed.dots > 0) pass(label + " round " + (i + 1) + " scores");
      else fail(label + " round " + (i + 1) + " result", { result, revealed });
      await sleep(400);
      await clickText("/Next round|See score|Siguiente ronda|Ver puntaje/");
      await sleep(400);
    }
    const done = await ev(cdp, `document.body.innerText`);
    if (/750/.test(done) && /Round 1|Ronda 1/.test(done) && /Round 4|Ronda 4/.test(done)) pass(label + " finishes Crowd Guess");
    else fail(label + " finish", done.slice(0, 500));
    await shot(label.replace(/\s+/g, "_") + "_score.png");
  };

  await viewport(390, 844, true);
  await playCrowd("en mobile", "en");
  await playCrowd("es mobile", "es");
  await viewport(1280, 800, false);
  await playCrowd("en desktop", "en");

  await viewport(390, 844, true);
  await open("/index.html?preview=2026-12-22&only=slot4&dgtest&lang=en");
  await sleep(400);
  await sleep(800);
  await clickText("/Start/");
  await sleep(500);
  const anag = await ev(cdp, `(() => { const letters = [...document.querySelectorAll(".tile, .anag-tile, button")].map(n => n.textContent.trim()).filter(s => /^[A-Z]$/.test(s)).sort().join(""); return { text: document.body.innerText, letters, html: document.body.innerHTML }; })()`);
  if (/ANAGRAM RUSH/.test(anag.text) && (anag.letters === "ABEHRT" || /BREATH/.test(anag.html))) pass("preview Word Nerd still opens BREATH");
  else fail("anagram preview", anag);
  await shot("en_mobile_breath.png");

  await open("/index.html?dgtest&lang=en");
  await sleep(500);
  const live = await ev(cdp, `({ text: document.body.innerText, crowd: !!window.CrowdGuess && CrowdGuess.on("2026-12-22"), rule: !!window.RuleBreaker && RuleBreaker.on("2026-12-22") })`);
  if (!live.crowd && !live.rule) pass("live Tuesday does not turn on Crowd Guess or Rule Breaker");
  else fail("live isolation", live);

  await open("/index.html?preview=2026-12-16&only=slot5&dgtest&lang=en");
  await sleep(500);
  const d16 = await ev(cdp, `document.body.innerText`);
  if (/Rule Breaker/.test(d16) && !/Crowd Guess/.test(d16)) pass("Dec 16 preview still opens Rule Breaker");
  else fail("Dec 16 Rule Breaker", d16.slice(0, 400));

  if (!cdp.errors.length) pass("zero console errors");
  else fail("console errors", cdp.errors);

  chrome.kill();
  srv.close();
  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("crowd-guess.browser.js: all pass");
})().catch(err => { console.error(err); process.exit(1); });
