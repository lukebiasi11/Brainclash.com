/* How to play cards in a real browser: returning player, full day, Word Bridge, EN/ES, phone and desktop.
   node tools/directions.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.DIR_SHOTS || "/opt/cursor/artifacts";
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
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-dir-"));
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
  const waitFor = (expr, ms = 8000) => ev(`new Promise(r => { const t = Date.now(); const tick = () => { let hit = false; try { hit = !!(${expr}); } catch (e) {} if (hit) return r(true); if (Date.now() - t > ${ms}) return r(false); setTimeout(tick, 40); }; tick(); })`);
  const shot = async name => {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64"));
  };
  const seenAll = {
    world: 1, history: 1, sports: 1,
    "word:flip": 1, "word:bridge": 1, "word:conn": 1, "word:odd": 1, "word:anag": 1,
    "think:memory": 1, "think:city": 1, "think:tap": 1, "think:eagle": 1, "think:path": 1, "think:puzzles": 1
  };
  async function open(url, w, h, mobile) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
    await cdp.send("Page.navigate", { url: origin + url });
    await waitFor("document.querySelector('#app') && document.querySelector('#app').children.length", 10000);
    await sleep(800);
  }
  async function markSeen() {
    await ev(`localStorage.setItem("dg-intros-seen", ${JSON.stringify(JSON.stringify(seenAll))}); localStorage.setItem("bc-board-eligible", "yes");`);
  }
  const snap = () => ev(`(() => {
    const tag = document.querySelector(".intro1__tag, .howto-card .intro1__tag");
    const start = [...document.querySelectorAll("button")].find(b => /Start|Empezar/.test(b.textContent || ""));
    const r = start && start.getBoundingClientRect();
    const timer = document.querySelector(".timer-text");
    const line = document.querySelector(".howto-line, .si-dir-line, .rb-dirs, .cg-howto-line");
    const lineSize = line ? parseFloat(getComputedStyle(line).fontSize) : 0;
    const tagSize = tag ? parseFloat(getComputedStyle(tag).fontSize) : 0;
    return {
      how: /How to play|Cómo jugar/i.test(document.body.innerText || ""),
      tag: tag ? tag.textContent : "",
      text: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 1200),
      example: !!document.querySelector("[data-example=bridge]"),
      flower: /FLOWER/.test(document.body.innerText || ""),
      sunflower: /SUNFLOWER/.test(document.body.innerText || ""),
      secs75: /75/.test(document.body.innerText || ""),
      timer: timer ? timer.textContent : "",
      bridgePlay: !!document.querySelector(".bridge") && !document.querySelector(".howto-example"),
      start: !!start,
      startVisible: !!(r && r.bottom <= innerHeight + 2 && r.top >= 0),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      title: (document.querySelector(".game-head h2") || {}).textContent || "",
      lineSize, tagSize
    };
  })()`);
  async function clickStart() {
    await sleep(750);
    const ok = await ev(`(() => { const b = [...document.querySelectorAll("button")].find(el => /Start|Empezar/.test((el.textContent || "").replace(/\\s+/g, " ").trim())); if (!b) return false; b.click(); return true; })()`);
    await sleep(400);
    return ok;
  }

  const views = [
    ["en", 1280, 800, false],
    ["en", 375, 667, true],
    ["en", 390, 844, true],
    ["en", 360, 800, true],
    ["es", 375, 667, true],
    ["es", 1280, 800, false]
  ];

  try {
    for (const [lang, w, h, mobile] of views) {
      const label = lang + " " + w + "x" + h;
      await open("/index.html?preview=2026-12-24&only=slot4&dgtest&intros=real&lang=" + lang, w, h, mobile);
      await markSeen();
      await open("/index.html?preview=2026-12-24&only=slot4&dgtest&intros=real&lang=" + lang, w, h, mobile);
      const card = await snap();
      const howOk = lang === "es" ? /Cómo jugar/i.test(card.tag + " " + card.text) : /How to play/i.test(card.tag + " " + card.text);
      if (card.how && howOk && card.example && card.flower && card.sunflower && card.secs75 && card.start && card.startVisible && card.lineSize >= 17 && card.tagSize >= 26 && !card.bridgePlay && !card.timer && !card.overflow) pass(label + " returning player sees Word Bridge How to play before the timer");
      else fail(label + " Word Bridge directions", card);
      if (lang === "en" && /PAPER|BOARD|FISH|DOWN|YARD|BOW/.test(card.text) && card.example) fail(label + " example leaked a live answer", card.text);
      await shot("word-bridge-" + lang + "-" + w + "x" + h + ".png");
      if (!(await clickStart())) fail(label + " Start missing");
      const play = await snap();
      if (play.bridgePlay && (/75/.test(play.timer || "") || /1:15/.test(play.timer || "") || /75/.test(play.text))) pass(label + " Start opens Word Bridge with a 75 s timer");
      else fail(label + " Word Bridge play", play);
    }

    // Full day, returning player: every section shows How to play before questions.
    await open("/index.html?preview=2026-12-24&dgtest&intros=real&lang=en", 390, 844, true);
    await markSeen();
    await open("/index.html?preview=2026-12-24&dgtest&intros=real&lang=en", 390, 844, true);
    for (let i = 0; i < 5; i++) {
      await ev(`DGTest.at("2026-12-24", ${i})`);
      await sleep(450);
      const card = await snap();
      if (card.how && !card.timer && card.startVisible && card.lineSize >= 17) pass("full day section " + (i + 1) + " shows How to play before the timer: " + card.title);
      else fail("full day section " + (i + 1), card);
      await shot("full-day-howto-" + (i + 1) + ".png");
    }
    // After Spotlight, Word Nerd must still show How to play for a returning player.
    await ev(`DGTest.at("2026-12-24", 3)`);
    await sleep(450);
    const afterSpot = await snap();
    if (afterSpot.how && afterSpot.example && afterSpot.flower && !afterSpot.timer && !afterSpot.bridgePlay && afterSpot.startVisible) pass("after Spotlight, Word Bridge still opens on How to play");
    else fail("Spotlight to Word Nerd", afterSpot);
    await shot("spotlight-to-word-bridge.png");

    // Other Word Nerd modes and Think Fast modes still open on How to play.
    const modes = [
      ["2026-12-23", 3, "Unscramble"],
      ["2026-12-20", 3, "Clusters"],
      ["2026-12-21", 3, "Imposter"],
      ["2026-12-22", 3, "Anagram Rush"],
      ["2026-12-24", 4, "Memory Match"],
      ["2026-12-16", 4, "Rule Breaker"],
      ["2026-12-20", 4, "Slice It"],
      ["2026-12-22", 4, "Crowd Guess"],
      ["2026-12-09", 4, "riddle Memory"],
      ["2026-12-04", 4, "City Street"],
      ["2026-12-06", 4, "Path Recall"],
      ["2026-12-25", 3, "Clusters"],
      ["2026-12-25", 4, "Friday Path Recall"]
    ];
    for (const [day, slot, name] of modes) {
      await open("/index.html?preview=" + day + "&dgtest&intros=real&lang=en", 375, 667, true);
      await markSeen();
      await ev(`DGTest.at("${day}", ${slot})`);
      await sleep(500);
      const card = await snap();
      const text = card.text + " " + card.title;
      if ((card.how || /How to play|Rule Breaker|Slice It|Crowd Guess/i.test(text)) && !card.timer) pass(name + " " + day + " opens on How to play");
      else fail(name + " " + day, card);
      await shot("mode-" + name.replace(/\s+/g, "-") + "-" + day + ".png");
    }

    const memoryViews = [
      ["en", 1280, 800, false],
      ["en", 390, 844, true],
      ["en", 375, 667, true],
      ["es", 390, 844, true],
      ["es", 1280, 800, false]
    ];
    for (const [lang, w, h, mobile] of memoryViews) {
      const label = "Memory Match " + lang + " " + w + "x" + h;
      await open("/index.html?preview=2026-12-24&only=slot5&dgtest&intros=real&lang=" + lang, w, h, mobile);
      const card = await snap();
      const pairs = lang === "es" ? /parejas de objetos iguales/.test(card.text) && /Toca dos cartas/.test(card.text) : /pairs of matching items/.test(card.text) && /Click or tap two cards/.test(card.text);
      if (card.how && pairs && card.start && card.startVisible && card.lineSize >= 17 && !card.timer && !card.overflow) pass(label + " directions name the pairs and keep Start visible");
      else fail(label, card);
      await shot("memory-match-" + lang + "-" + w + "x" + h + ".png");
    }

    // Friday Dec 25: Think Fast is Path Recall alone. The directions card must not mention a riddle.
    await open("/index.html?preview=2026-12-25&dgtest&intros=real&lang=en", 390, 844, true);
    await ev(`DGTest.at("2026-12-25", 4)`);
    await sleep(500);
    const friday = await ev(`(() => {
      const text = (document.body.innerText || "").replace(/\\s+/g, " ");
      const line = document.querySelector(".howto-line");
      const start = [...document.querySelectorAll("button")].find(b => /Start|Empezar/.test(b.textContent || ""));
      const r = start && start.getBoundingClientRect();
      return {
        path: !!document.querySelector('[data-directions="path"]'),
        how: /How to play/i.test(text),
        squares: /path light up|squares light up|tap the squares/i.test(text),
        riddle: /riddle|Brain Teaser|adivinanza/i.test(text),
        cards: document.querySelectorAll(".howto-card, .mm-directions").length,
        lineSize: line ? parseFloat(getComputedStyle(line).fontSize) : 0,
        startVisible: !!(r && r.bottom <= innerHeight + 2 && r.top >= 0),
        timer: !!(document.querySelector(".timer-text")),
        text: text.slice(0, 500)
      };
    })()`);
    if (friday.path && friday.how && friday.squares && !friday.riddle && friday.cards === 1 && friday.lineSize >= 17 && friday.startVisible && !friday.timer) pass("Friday Dec 25 Think Fast shows only the Path Recall directions card");
    else fail("Friday Dec 25 Path Recall directions", friday);
    await shot("friday-path-recall-directions.png");

    // Saturday Dec 26: Reaction Tap alone. Only the Reaction Tap directions card, no riddle.
    for (const lang of ["en", "es"]) {
      await open("/index.html?preview=2026-12-26&only=slot5&dgtest&intros=real&lang=" + lang, 390, 844, true);
      await sleep(500);
      const saturday = await ev(`(() => {
        const text = (document.body.innerText || "").replace(/\\s+/g, " ");
        const line = document.querySelector(".howto-line");
        const start = [...document.querySelectorAll("button")].find(b => /Start|Empezar/.test(b.textContent || ""));
        const r = start && start.getBoundingClientRect();
        return {
          tap: !!document.querySelector('[data-directions="tap"]'),
          how: /How to play|Cómo jugar/i.test(text),
          circles: /blue circle|círculo azul|círculos azules/i.test(text),
          riddle: /riddle|coin|head and a tail|Brain Teaser|adivinanza|Track the Dot|orange dots|puntos naranjas/i.test(text),
          cards: document.querySelectorAll(".howto-card, .mm-directions").length,
          lineSize: line ? parseFloat(getComputedStyle(line).fontSize) : 0,
          startVisible: !!(r && r.bottom <= innerHeight + 2 && r.top >= 0),
          timer: !!(document.querySelector(".timer-text")),
          text: text.slice(0, 600)
        };
      })()`);
      if (saturday.tap && saturday.how && saturday.circles && !saturday.riddle && saturday.cards === 1 && saturday.lineSize >= 17 && saturday.startVisible && !saturday.timer) pass("Saturday Dec 26 " + lang + " slot5 shows only the Reaction Tap directions card");
      else fail("Saturday Dec 26 " + lang + " Reaction Tap directions", saturday);
      await shot("saturday-reaction-tap-" + lang + "-directions.png");
      await ev(`(() => { const b = [...document.querySelectorAll("button")].find(x => /Start|Empezar/.test(x.textContent || "")); if (b) b.click(); return !!b; })()`);
      await sleep(900);
      const playing = await ev(`(() => {
        const text = (document.body.innerText || "").replace(/\\s+/g, " ");
        return { text: text.slice(0, 400), riddle: /riddle|head and a tail|coin|adivinanza/i.test(text), tap: /Reaction Tap|blue|azul|circle|círculo/i.test(text), track: /Track the Dot|orange dots/i.test(text), score: /1,000|1000/.test(text) };
      })()`);
      if (playing.tap && !playing.riddle && !playing.track) pass("Saturday Dec 26 " + lang + " Start opens Reaction Tap, not a riddle");
      else fail("Saturday Dec 26 " + lang + " Reaction Tap start", playing);
      await shot("saturday-reaction-tap-" + lang + "-play.png");
    }

    // Sunday Dec 27: Memory Match alone. Only the Memory Match directions card, no riddle.
    for (const lang of ["en", "es"]) {
      await open("/index.html?preview=2026-12-27&only=slot5&dgtest&intros=real&lang=" + lang, 390, 844, true);
      await sleep(500);
      const sunday = await ev(`(() => {
        const text = (document.body.innerText || "").replace(/\\s+/g, " ");
        const line = document.querySelector(".howto-line");
        const start = [...document.querySelectorAll("button")].find(b => /Start|Empezar/.test(b.textContent || ""));
        const r = start && start.getBoundingClientRect();
        return {
          memory: !!document.querySelector(".mm-directions"),
          how: /How to play|Cómo jugar/i.test(text),
          pairs: /pairs of matching items|Click or tap two cards|parejas de objetos iguales|Toca dos cartas/i.test(text),
          peek: /2\\.0 seconds|2\\.0 segundos/.test(text),
          riddle: /riddle|adivinanza|Path Recall|Reaction Tap|Track the Dot|orange dots|puntos naranjas/i.test(text),
          cards: document.querySelectorAll(".howto-card, .mm-directions").length,
          lineSize: line ? parseFloat(getComputedStyle(line).fontSize) : 0,
          startVisible: !!(r && r.bottom <= innerHeight + 2 && r.top >= 0),
          timer: !!(document.querySelector(".timer-text")),
          text: text.slice(0, 600)
        };
      })()`);
      if (sunday.memory && sunday.how && sunday.pairs && sunday.peek && !sunday.riddle && sunday.cards === 1 && sunday.lineSize >= 17 && sunday.startVisible && !sunday.timer) pass("Sunday Dec 27 " + lang + " slot5 shows only the Memory Match directions card");
      else fail("Sunday Dec 27 " + lang + " Memory Match directions", sunday);
      await shot("sunday-memory-match-" + lang + "-directions.png");
    }

    await open("/index.html?preview=2026-12-26&only=slot5&dgtest&intros=real&lang=en", 390, 844, true);
    await sleep(400);
    await ev(`(() => { const b = [...document.querySelectorAll("button")].find(x => /Start/.test(x.textContent || "")); if (b) b.click(); return !!b; })()`);
    const twistStarted = Date.now();
    const twist = { sawArena: false, maxLive: 0, pairs: 0, triples: 0, overlap: 0, minSep: 999, tapped: 0, text: "", ms: 0 };
    while (Date.now() - twistStarted < 90000) {
      const sample = await ev(`(() => {
        const dots = [...document.querySelectorAll(".rt-dot")].filter(el => el.dataset.hit !== "1");
        let overlap = 0, minSep = 999, pairs = 0, triples = 0;
        if (dots.length >= 2) {
          if (dots.length === 2) pairs = 1;
          if (dots.length >= 3) triples = 1;
          for (let i = 0; i < dots.length; i++) {
            for (let j = i + 1; j < dots.length; j++) {
              const a = dots[i].getBoundingClientRect(), b = dots[j].getBoundingClientRect();
              const dist = Math.hypot((a.left + a.right) / 2 - (b.left + b.right) / 2, (a.top + a.bottom) / 2 - (b.top + b.bottom) / 2);
              if (dist < minSep) minSep = dist;
              if (dist < (a.width + b.width) / 2) overlap = 1;
            }
          }
        }
        let tapped = 0;
        // Hold a close-staggered burst so a pair or triple can fully appear and be measured.
        // Overlapping singles spawn farther apart, so they still get tapped before they expire.
        const now = performance.now();
        dots.forEach(el => { if (!el.dataset.seenAt) el.dataset.seenAt = String(now); });
        const seenTimes = dots.map(el => Number(el.dataset.seenAt));
        const oldest = seenTimes.length ? Math.min.apply(null, seenTimes) : now;
        const newest = seenTimes.length ? Math.max.apply(null, seenTimes) : now;
        const holdBurst = dots.length >= 2 && dots.length < 3 && (newest - oldest) <= 330 && (now - oldest) < 640;
        if (!holdBurst) {
          dots.filter(el => el.dataset.kind === "good" && (dots.length >= 2 || now - Number(el.dataset.seenAt) >= 280)).forEach(el => { el.click(); tapped++; });
        }
        const text = (document.body.innerText || "").replace(/\\s+/g, " ");
        return { arena: !!document.querySelector(".rt-arena"), live: dots.length, pairs, triples, overlap, minSep, tapped, text: text.slice(0, 400), done: /Reaction Tap · \\+\\d+/.test(text) };
      })()`);
      if (sample.arena) twist.sawArena = true;
      if (sample.live > twist.maxLive) twist.maxLive = sample.live;
      twist.pairs += sample.pairs;
      twist.triples += sample.triples;
      twist.overlap += sample.overlap;
      if ((sample.pairs || sample.triples) && sample.minSep < twist.minSep) twist.minSep = sample.minSep;
      twist.tapped += sample.tapped;
      twist.text = sample.text;
      if (sample.done) break;
      await sleep(30);
    }
    twist.ms = Date.now() - twistStarted;
    twist.minSep = Math.round(twist.minSep);
    if (twist.sawArena && twist.maxLive <= 3 && twist.maxLive >= 3 && twist.pairs > 0 && twist.triples > 0 && twist.overlap === 0 && twist.minSep >= 70 && /Reaction Tap · \+1000/.test(twist.text)) pass("Saturday Dec 26 Reaction Tap plays clean pairs and triples and scores 1,000");
    else fail("Saturday Dec 26 Reaction Tap twist play", twist);
    await shot("saturday-reaction-tap-twist-score.png");

    await open("/index.html?dgtest&intros=real&lang=en", 390, 844, true);
    await sleep(400);
    const liveHome = await ev(`(() => {
      const text = (document.body.innerText || "").replace(/\\s+/g, " ");
      return { text: text.slice(0, 500), saturday: /Saturday, December 26|IMPOSTER|Kilimanjaro/i.test(text), sunday: /Sunday, December 27|THREAD|Gateway Arch|Blue Lagoon|Memory Match/i.test(text) };
    })()`);
    if (liveHome.sunday && !liveHome.saturday) pass("a normal visit shows Sunday Dec 27");
    else fail("normal visit day", liveHome);

    await open("/index.html?preview=2026-12-25&dgtest&intros=real&lang=en", 390, 844, true);
    await ev(`DGTest.at("2026-12-25", 3)`);
    await sleep(450);
    const clusters = await snap();
    if (clusters.how && /4 groups of 3/.test(clusters.text) && /250, 250, 250, 250/.test(clusters.text) && !clusters.timer && clusters.lineSize >= 17) pass("Friday Dec 25 Clusters directions name 4 groups of 3 worth 250 each");
    else fail("Friday Dec 25 Clusters directions", clusters);
    await shot("friday-clusters-directions.png");

    if (cdp.errors.length) fail("JS errors", cdp.errors.slice(0, 5));
    else pass("no JS errors");
  } catch (e) {
    fail("exception", String(e && e.stack || e));
  }
  chrome.kill(); srv.close();
  console.log(bad ? "FAILED " + bad : "all ok");
  process.exit(bad ? 1 : 0);
})();
