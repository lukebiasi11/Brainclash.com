// node tools/unscramble-skip.browser.js — Skip requeues in Unscramble, Imposter, and Clusters.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.SHOTS || "/tmp/wn-skip";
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
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" }[ext] || "application/octet-stream";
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
async function ev(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text);
  return r.result ? r.result.value : undefined;
}
async function pause(cdp, ms) { await ev(cdp, `new Promise(r => setTimeout(r, ${ms}))`); }
async function waitFor(cdp, expr, ms = 8000) {
  return ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => { let hit = false; try { hit = !!(${expr}); } catch (e) {} if (hit) return r(true); if (Date.now() - t > ${ms}) return r(false); setTimeout(tick, 40); }; tick(); })`);
}
async function shot(cdp, name) {
  const img = await cdp.send("Page.captureScreenshot", { format: "png" });
  const fp = path.join(SHOTS, name);
  fs.writeFileSync(fp, Buffer.from(img.data, "base64"));
  console.log("wrote", fp);
}

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-uskip-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9361", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  chrome.stderr.on("data", d => { log += d; });
  chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const watch = () => { const m = log.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); chrome.stdout.on("data", watch); watch();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  async function open(day, lang, width, height, mobile) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
    await cdp.send("Page.navigate", { url: origin + "/index.html?preview=" + day + "&dgtest&lang=" + lang });
    await pause(cdp, 500);
    if (!await waitFor(cdp, "window.DGTest && window.DGTest.at")) throw new Error("DGTest " + day + " " + lang);
    await ev(cdp, `DGTest.at("${day}", 3)`);
    await pause(cdp, 400);
    const started = await ev(cdp, `(() => { const re = ${lang === "es" ? "/empezar/i" : "/^start /i"}; const b = [...document.querySelectorAll("button")].find(el => re.test((el.textContent || "").replace(/\\s+/g, " ").trim())); if (!b) return false; b.click(); return true; })()`);
    if (!started) throw new Error("start " + day + " " + lang);
    await pause(cdp, 350);
  }
  async function expire() {
    await ev(cdp, `(() => { const base = Date.now(); Date.now = () => base + 180000; return true; })()`);
    await pause(cdp, 250);
  }
  const snap = `(() => {
    const skip = document.querySelector(".skip-btn");
    const r = skip ? skip.getBoundingClientRect() : null;
    const w = window.innerWidth, h = window.innerHeight;
    return {
      prog: ((document.querySelector(".prog") || {}).textContent || "").replace(/\\s+/g, " "),
      hint: ((document.querySelector(".hint") || {}).textContent || "").replace(/\\s+/g, " "),
      fb: ((document.querySelector(".ans-pop") || {}).textContent || "").replace(/\\s+/g, " "),
      note: ((document.querySelector(".skip-note") || {}).textContent || "").replace(/\\s+/g, " "),
      timer: ((document.querySelector(".timer-text") || {}).textContent || ""),
      review: [...document.querySelectorAll(".review li")].map(li => li.textContent.trim()),
      groups: [...document.querySelectorAll(".group")].map(g => g.textContent.trim()),
      tiles: document.querySelectorAll(".wtile").length,
      opts: [...document.querySelectorAll(".opt")].map(b => b.textContent + ":" + b.className),
      cat: ((document.querySelector(".cat-score") || {}).textContent || "").replace(/\\s+/g, " "),
      score: (window.DGTest && DGTest.state() && DGTest.state().scores || [])[3],
      saved: Object.keys(localStorage).filter(k => /^dg-\\d{4}-/.test(k) || k === "dg-stats"),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      skipVisible: !!(r && r.width > 0 && r.height >= 44 && r.top >= 0 && r.bottom <= h + 1 && r.right <= w + 1)
    };
  })()`;
  try {
    for (const lang of ["en", "es"]) {
      await open("2026-12-18", lang, 375, 812, true);
      if (!await waitFor(cdp, `document.querySelector(".tiles") && document.querySelector(".skip-btn") && document.querySelector(".skip-note")`)) throw new Error("board " + lang);
      await pause(cdp, 350);
      const before = await ev(cdp, snap);
      const word = await ev(cdp, `DGTest.state().set.wordFlip[0][0]`);
      if (before.overflow > 0) fail("overflow " + lang, before.overflow); else pass("no overflow " + lang);
      if (!before.skipVisible) fail("skip visible " + lang, before); else pass("skip visible " + lang);
      const note = lang === "es" ? "Las palabras saltadas vuelven al final si queda tiempo." : "Skipped words come back at the end if time remains.";
      if (before.note !== note) fail("note " + lang, before.note); else pass("note " + lang);
      if (before.fb) fail("no banner yet " + lang, before.fb); else pass("no banner yet " + lang);
      if (lang === "en") await shot(cdp, "unscramble-after-before-skip-phone.png");
      const skipped = await ev(cdp, `(() => { const b = document.querySelector(".skip-btn"); if (!b) return false; b.click(); b.click(); return true; })()`);
      if (!skipped) fail("click skip " + lang); else pass("click skip " + lang);
      await pause(cdp, 120);
      const mid = await ev(cdp, snap);
      if (mid.fb) fail("skip shows no banner " + lang, mid.fb); else pass("skip shows no banner " + lang);
      if (mid.hint.toUpperCase().includes(String(word).toUpperCase()) || /answer was|respuesta/i.test(mid.fb + mid.prog)) fail("skip revealed " + lang, mid); else pass("skip hid the word " + lang);
      if (!/Word 2\/6|Palabra 2\/6/.test(mid.prog)) fail("moved on " + lang, mid.prog); else pass("moved on " + lang);
      if (!/Score 0\/1,000|Puntaje 0\/1,000/.test(mid.prog)) fail("still zero " + lang, mid.prog); else pass("still zero " + lang);
      if (!mid.timer || mid.timer === "⏱ 0s") fail("timer died " + lang, mid.timer); else pass("timer running " + lang);
      if (lang === "en") await shot(cdp, "unscramble-after-skip-phone.png");
    }

    await open("2026-12-18", "en", 1280, 800, false);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("desktop board");
    await pause(cdp, 350);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 150);
    const desk = await ev(cdp, snap);
    if (desk.fb || !/Word 2\/6/.test(desk.prog)) fail("desktop skip", desk); else pass("desktop skip");
    if (!desk.skipVisible) fail("desktop skip visible", desk); else pass("desktop skip visible");
    await shot(cdp, "unscramble-after-skip-desktop.png");

    // Solve the other five, then the skipped word, for its normal 150.
    await open("2026-12-18", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("solve board");
    await pause(cdp, 350);
    const firstHint = await ev(cdp, `((document.querySelector(".hint") || {}).textContent || "").replace(/\\s+/g, " ")`);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    let back = null;
    for (let n = 0; n < 6; n++) {
      const solved = await ev(cdp, `(() => {
        const prog = ((document.querySelector(".prog") || {}).textContent || "");
        const m = prog.match(/Word (\\d+)\\/6/);
        if (!m || !document.querySelector(".tiles")) return { ok: false, prog };
        const idx = +m[1] - 1;
        const word = DGTest.state().set.wordFlip[idx][0];
        const tiles = [...document.querySelectorAll(".tiles .tile")];
        const used = new Set();
        for (const ch of word.split("")) {
          const t = tiles.find((el, i) => !used.has(i) && !el.disabled && el.textContent === ch);
          if (!t) return { ok: false, word, idx };
          used.add(tiles.indexOf(t));
          t.click();
        }
        return { ok: true, word, idx };
      })()`);
      if (!solved || !solved.ok) { fail("solve step " + n, solved); break; }
      pass("solved index " + solved.idx + " " + solved.word);
      await pause(cdp, 500);
      const now = await ev(cdp, snap);
      if (now.hint === firstHint && /Word 1\/6/.test(now.prog)) { back = now; break; }
    }
    if (!back) fail("skipped word did not return", await ev(cdp, snap));
    else {
      pass("skipped word returned");
      await shot(cdp, "unscramble-skipped-word-returned-phone.png");
      if (!/150 pts/.test(back.prog) || !/1 left/.test(back.prog)) fail("returned worth 150", back.prog); else pass("returned worth 150");
      const solved = await ev(cdp, `(() => {
        const word = DGTest.state().set.wordFlip[0][0];
        const tiles = [...document.querySelectorAll(".tiles .tile")];
        const used = new Set();
        for (const ch of word.split("")) {
          const t = tiles.find((el, i) => !used.has(i) && !el.disabled && el.textContent === ch);
          if (!t) return false;
          used.add(tiles.indexOf(t));
          t.click();
        }
        return true;
      })()`);
      if (!solved) fail("solve returned word"); else pass("solve returned word");
      await pause(cdp, 700);
      if (!await waitFor(cdp, `document.querySelector(".review")`)) fail("review after solve");
      const done = await ev(cdp, snap);
      if (done.score !== 1000) fail("full points including the skip", done); else pass("full points including the skip");
      if (!(done.review[0] || "").startsWith("✓")) fail("returned word is a hit", done.review); else pass("returned word is a hit");
      if (done.saved.length) fail("preview saved", done.saved); else pass("preview saved nothing");
      await shot(cdp, "unscramble-skipped-word-scored-phone.png");
    }

    // A skip that is never answered is a miss only when the clock runs out.
    await open("2026-12-18", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("timeout board");
    await pause(cdp, 350);
    const hidden = await ev(cdp, `DGTest.state().set.wordFlip[0][0]`);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 150);
    const mid2 = await ev(cdp, snap);
    if ((mid2.fb + mid2.hint).toUpperCase().includes(hidden)) fail("timeout path revealed early", mid2); else pass("timeout path hid the word");
    await expire();
    if (!await waitFor(cdp, `document.querySelector(".review")`, 4000)) fail("review after timeout");
    const timed = await ev(cdp, snap);
    if (timed.score !== 0) fail("timeout banks 0", timed); else pass("timeout banks 0");
    if (!(timed.review[0] || "").startsWith("✗") || !(timed.review[0] || "").includes(hidden)) fail("timeout miss shows the word", timed.review); else pass("timeout miss shows the word");
    if (!timed.review.slice(1).every(t => t.startsWith("✗"))) fail("unreached are misses", timed.review); else pass("unreached are misses");
    await shot(cdp, "unscramble-skip-timeout-miss-phone.png");

    // Imposter: skip does not reveal, the puzzle comes back, a correct tap scores 100.
    await open("2026-12-16", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".opt") && document.querySelector(".skip-note")`)) throw new Error("imposter");
    await pause(cdp, 400);
    const oddWord = await ev(cdp, `(() => { const p = DGTest.state().set.oddOneOut[0]; return p.words[p.odd]; })()`);
    const oddNote = await ev(cdp, snap);
    if (oddNote.note !== "Skipped puzzles come back at the end if time remains.") fail("imposter note", oddNote.note); else pass("imposter note");
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    const oddMid = await ev(cdp, snap);
    if (oddMid.fb || oddMid.opts.some(s => /right|wrong/.test(s))) fail("imposter skip revealed", oddMid); else pass("imposter skip hid the answer");
    if (!/Puzzle 2\/8/.test(oddMid.prog)) fail("imposter advanced", oddMid.prog); else pass("imposter advanced");
    if (oddMid.opts.some(s => s.startsWith(oddWord + ":"))) fail("odd word still on screen", oddMid.opts); else pass("odd word left the screen");
    await shot(cdp, "imposter-after-skip-phone.png");
    await open("2026-12-16", "en", 1280, 800, false);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("imposter desktop");
    await pause(cdp, 400);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    const oddDesk = await ev(cdp, snap);
    if (oddDesk.fb || !/Puzzle 2\/8/.test(oddDesk.prog)) fail("imposter desktop", oddDesk); else pass("imposter desktop");
    await shot(cdp, "imposter-after-skip-desktop.png");

    await open("2026-12-16", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("imposter solve");
    await pause(cdp, 400);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 400);
    let returned = false;
    for (let n = 0; n < 8; n++) {
      const step = await ev(cdp, `(() => {
        const prog = ((document.querySelector(".prog") || {}).textContent || "");
        const m = prog.match(/Puzzle (\\d+)\\/8/);
        if (!m || !document.querySelector(".opt")) return { ok: false, prog };
        const idx = +m[1] - 1;
        const p = DGTest.state().set.oddOneOut[idx];
        const word = p.words[p.odd];
        const b = [...document.querySelectorAll(".opt")].find(el => el.textContent === word && !el.disabled);
        if (!b) return { ok: false, word, idx, prog };
        b.click();
        return { ok: true, idx, word, prog };
      })()`);
      if (!step || !step.ok) { fail("imposter solve " + n, step); break; }
      const advanced = await waitFor(cdp, `!document.querySelector(".opt") || ((document.querySelector(".prog") || {}).textContent || "") !== ${JSON.stringify(step.prog)} || !!document.querySelector(".review")`);
      if (!advanced) { fail("imposter did not advance " + n, step); break; }
      pass("imposter hit " + step.idx);
      await pause(cdp, 400);
      const now = await ev(cdp, snap);
      if (/Puzzle 1\/8/.test(now.prog) && /1 left/.test(now.prog) && !now.fb) { returned = true; break; }
    }
    if (!returned) fail("imposter puzzle did not return", await ev(cdp, snap));
    else {
      pass("imposter puzzle returned");
      await pause(cdp, 350);
      const hit = await ev(cdp, `(() => { const p = DGTest.state().set.oddOneOut[0]; const word = p.words[p.odd]; const b = [...document.querySelectorAll(".opt")].find(el => el.textContent === word); if (!b) return false; b.click(); return true; })()`);
      if (!hit) fail("imposter answer return"); else pass("imposter answer return");
      await pause(cdp, 800);
      if (!await waitFor(cdp, `document.querySelector(".review")`, 4000)) fail("imposter review");
      const done = await ev(cdp, snap);
      if (done.score !== 1000) fail("imposter full score", done); else pass("imposter full score");
      if (!(done.review[0] || "").startsWith("✓")) fail("imposter first is a hit", done.review[0]); else pass("imposter first is a hit");
    }

    await open("2026-12-16", "es", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-note")`)) throw new Error("imposter es");
    const esOdd = await ev(cdp, snap);
    if (esOdd.note !== "Los acertijos saltados vuelven al final si queda tiempo.") fail("imposter es note", esOdd.note); else pass("imposter es note");

    await open("2026-12-16", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("imposter timeout");
    await pause(cdp, 400);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    await expire();
    if (!await waitFor(cdp, `document.querySelector(".review")`, 4000)) fail("imposter timeout review");
    const oddTimed = await ev(cdp, snap);
    if (oddTimed.score !== 0) fail("imposter timeout score", oddTimed); else pass("imposter timeout score");
    if (!(oddTimed.review[0] || "").startsWith("✗")) fail("imposter timeout miss", oddTimed.review[0]); else pass("imposter timeout miss");

    // Clusters: Skip does not end the round or reveal groups. A solved group still scores.
    await open("2026-12-15", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".wtile") && document.querySelector(".skip-note")`)) throw new Error("clusters");
    await pause(cdp, 300);
    const names = await ev(cdp, `DGTest.state().set.connections.groups.map(g => g.name)`);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    const cl = await ev(cdp, snap);
    if (cl.note !== "Unsolved groups stay on the board while time remains.") fail("clusters note", cl.note); else pass("clusters note");
    if (cl.tiles !== 9 || cl.groups.length || cl.cat) fail("clusters skip ended or revealed", cl); else pass("clusters skip kept the board");
    if (names.some(name => cl.prog.includes(name))) fail("clusters revealed a name", cl); else pass("clusters hid group names");
    if (!/●●●/.test(cl.prog)) fail("clusters skip spent a try", cl.prog); else pass("clusters skip spent no try");
    if (!cl.skipVisible) fail("clusters skip visible", cl); else pass("clusters skip visible");
    await shot(cdp, "clusters-after-skip-phone.png");
    const gained = await ev(cdp, `(() => {
      const g = DGTest.state().set.connections.groups[0];
      g.words.forEach(w => { const b = document.querySelector('.wtile[data-w="' + w.replace(/"/g, "") + '"]'); if (b) b.click(); });
      const sub = document.querySelector("#csub");
      if (!sub || sub.disabled) return { ok: false, words: g.words };
      sub.click();
      return { ok: true, pts: g.pts, name: g.name };
    })()`);
    if (!gained || !gained.ok) fail("clusters solve", gained); else pass("clusters solve " + gained.name);
    await pause(cdp, 250);
    const afterGroup = await ev(cdp, snap);
    if (afterGroup.score != null) fail("clusters scored before the round ended", afterGroup); else pass("clusters still in the round");
    if (!new RegExp(String(gained.pts)).test(afterGroup.prog)) fail("clusters points on the board", afterGroup.prog); else pass("clusters points on the board");
    if (afterGroup.tiles !== 6) fail("clusters removed the group", afterGroup.tiles); else pass("clusters removed the group");
    await shot(cdp, "clusters-after-solve-phone.png");
    await expire();
    if (!await waitFor(cdp, `document.querySelector(".cat-score")`, 4000)) fail("clusters timeout end");
    const clEnd = await ev(cdp, snap);
    if (clEnd.score !== gained.pts) fail("clusters timeout keeps solved points", clEnd); else pass("clusters timeout keeps solved points");
    if (clEnd.groups.length !== 3) fail("clusters reveals only at the end", clEnd.groups); else pass("clusters reveals only at the end");

    await open("2026-12-15", "en", 1280, 800, false);
    if (!await waitFor(cdp, `document.querySelector(".skip-btn")`)) throw new Error("clusters desktop");
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 200);
    const clDesk = await ev(cdp, snap);
    if (clDesk.tiles !== 9 || clDesk.cat) fail("clusters desktop", clDesk); else pass("clusters desktop");
    await shot(cdp, "clusters-after-skip-desktop.png");

    await open("2026-12-15", "es", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".skip-note")`)) throw new Error("clusters es");
    const esCl = await ev(cdp, snap);
    if (esCl.note !== "Los grupos sin resolver siguen en el tablero si queda tiempo.") fail("clusters es note", esCl.note); else pass("clusters es note");
    if (esCl.overflow > 0) fail("clusters es overflow", esCl.overflow); else pass("clusters es no overflow");

    // Word Bridge is unchanged: skip still requeues and does not reveal.
    await open("2026-12-19", "en", 375, 812, true);
    if (!await waitFor(cdp, `document.querySelector(".bridge") && document.querySelector(".skip-note")`)) throw new Error("bridge");
    const bridgeBefore = await ev(cdp, `((document.querySelector(".bridge") || {}).textContent || "")`);
    await ev(cdp, `document.querySelector(".skip-btn").click()`);
    await pause(cdp, 100);
    const bridge = await ev(cdp, snap);
    if (bridge.fb) fail("bridge revealed", bridge.fb); else pass("bridge hid the answer");
    if (bridge.prog.indexOf("Puzzle 2/6") < 0) fail("bridge moved on", bridge.prog); else pass("bridge moved on");
    const bridgeNow = await ev(cdp, `((document.querySelector(".bridge") || {}).textContent || "")`);
    if (bridgeNow === bridgeBefore) fail("bridge stayed", bridgeNow); else pass("bridge changed puzzle");

    // Anagram Rush still has no Skip button.
    await open("2026-12-17", "en", 375, 812, true);
    await pause(cdp, 300);
    const anag = await ev(cdp, `(() => ({ title: (document.querySelector("h2") || {}).textContent || "", skip: !!document.querySelector(".skip-btn") }))()`);
    if (!/Anagram Rush/.test(anag.title) || anag.skip) fail("anagram has no skip", anag); else pass("anagram has no skip");
  } catch (e) {
    fail("run", String(e && e.stack || e));
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("all word-nerd skip browser tests passed");
})().catch(e => { console.error(e); process.exit(1); });
