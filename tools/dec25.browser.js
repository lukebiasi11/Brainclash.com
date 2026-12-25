/* Friday 2026-12-25 locked set in headless Chrome. A normal visit stays Thursday Dec 24 until midnight ET.
   node tools/dec25.browser.js */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.DEC25_SHOTS || "/opt/cursor/artifacts";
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
  const dir = fs.mkdtempSync(path.join("/tmp", "bc-dec25-"));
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
  const waitFor = (expr, ms = 10000) => ev(`new Promise(r => { const t = Date.now(); const tick = () => { let hit = false; try { hit = !!(${expr}); } catch (e) {} if (hit) return r(true); if (Date.now() - t > ${ms}) return r(false); setTimeout(tick, 40); }; tick(); })`);
  const shot = async name => {
    const img = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOTS, name), Buffer.from(img.data, "base64"));
  };
  async function open(url) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.send("Page.navigate", { url: origin + url });
    await waitFor("document.querySelector('#app') && document.querySelector('#app').children.length");
    await ev(`localStorage.setItem("bc-board-eligible", "yes");`);
    await sleep(600);
  }
  const text = () => ev("document.body.innerText");
  const clickStart = async () => {
    await ev(`(() => { const b = [...document.querySelectorAll("button")].find(x => /Start|Empezar|Play|Jugar|Continue|Continuar/i.test(x.textContent)); if (b) b.click(); return !!b; })()`);
    await sleep(500);
  };

  try {
    await open("/index.html?dgtest&lang=en");
    let body = await text();
    if (/Leaning Tower of Pisa|Petra|Famous snacks|Memory Match|Thursday|Word Bridge/i.test(body) && !/Loch Ness|Aswan|Christmas favorites|Billie Jean King/i.test(body)) pass("normal visit stays on Thursday Dec 24");
    else fail("normal visit stays on Thursday Dec 24", body.slice(0, 400));
    await shot("dec25_live_thursday_en.png");

    await open("/index.html?preview=2026-12-25&dgtest&lang=en");
    body = await text();
    if (/Loch Ness|Abu Simbel|Famous sneakers|Clusters|Path Recall|Think Fast|World Rush/i.test(body)) pass("full day EN preview loads Friday");
    else fail("full day EN preview loads Friday", body.slice(0, 500));
    if (!/Patagonia|Mount Fuji|Reaction Tap|I'll be back/i.test(body)) pass("full day EN preview has no fallback leftovers");
    else fail("full day EN preview has no fallback leftovers", body.slice(0, 400));
    await shot("dec25_full_en.png");

    await open("/index.html?preview=2026-12-25&dgtest&lang=es");
    body = await text();
    if (/Lago Ness|Abu Simbel|Famosos tenis|Grupos|Recuerda el camino|Piensa|World Rush|Carrera Mundial|Vuelta al mundo/i.test(body) || /Lago Ness|Abu Simbel|tenis/i.test(body)) pass("full day ES preview loads Friday");
    else fail("full day ES preview loads Friday", body.slice(0, 500));
    await shot("dec25_full_es.png");

    const slots = [
      ["slot1", "en", /Loch Ness|Abu Simbel|World Rush|Drop pins|Lock in/i],
      ["slot1", "es", /Lago Ness|Abu Simbel|Pon pines|Confirma|World Rush|Carrera/i],
      ["slot2", "en", /Christmas favorites|Rockefeller|Rudolph|Time Warp|earliest/i],
      ["slot2", "es", /favoritos de Navidad|Rockefeller|Rudolph|más antiguo|Time Warp|historia/i],
      ["slot3", "en", /Billie Jean King|Battle of the Sexes|Bobby Riggs|Spotlight|Three questions/i],
      ["slot3", "es", /Billie Jean King|Batalla de los sexos|Bobby Riggs|Spotlight|Tres preguntas|pregunta/i],
      ["slot4", "en", /Clusters|SLEET|DOUGH|MAPLE|Find 4 groups of 3/i],
      ["slot4", "es", /Grupos|SLEET|DOUGH|MAPLE|Encuentra 4 grupos de 3/i],
      ["slot5", "en", /Path Recall|Watch the squares|How to play|1,000/i],
      ["slot5", "es", /Recuerda el camino|casillas|Cómo jugar|1,000|1000/i]
    ];
    for (const [slot, lang, re] of slots) {
      await open("/index.html?preview=2026-12-25&only=" + slot + "&dgtest&lang=" + lang);
      if (slot !== "slot5") {
        await clickStart();
        await clickStart();
      }
      body = await text();
      if (re.test(body)) pass(slot + " " + lang + " preview");
      else fail(slot + " " + lang + " preview", body.slice(0, 500));
      if (slot === "slot3") {
        const pics = await ev(`document.querySelectorAll(".visual, .nopic-q").length + " | " + [...document.querySelectorAll(".visual")].map(n => n.textContent).join(",")`);
        const hasPlaceholder = await ev(`!!document.querySelector(".visual") && !document.querySelector(".visual img")`);
        if (!hasPlaceholder) pass("slot3 " + lang + " has no placeholder picture card");
        else fail("slot3 " + lang + " has no placeholder picture card", pics);
      }
      if (slot === "slot5") {
        const cards = await ev(`document.querySelectorAll(".howto-card").length + " | " + document.body.innerText`);
        const plan = await ev(`(() => { const p = EagleEye.dayPlan("2026-12-25"); return [ThinkRiddle.on("2026-12-25"), p && p.cap, p && p.firstPts, EagleEye.soloPath("2026-12-25")].join("|"); })()`);
        if (/^1 \|/.test(cards) && /Path Recall|Recuerda el camino/.test(cards) && !/riddle|acertijo|egg|huevo|Track the Dot|Brain Teaser|Rompecocos|broken before|romper antes/i.test(cards) && plan === "false|1000|1000|true") pass("slot5 " + lang + " shows only the Path Recall directions card for 1,000");
        else fail("slot5 " + lang + " shows only the Path Recall directions card for 1,000", plan + " || " + String(cards).slice(0, 400));
        await clickStart();
        body = await text();
        const board = await ev(`document.querySelectorAll(".pr-cell, .ee-cell, [data-path]").length`);
        if (/Path Recall|Recuerda el camino/.test(body) && !/riddle|acertijo|egg|huevo|broken before|romper antes/i.test(body)) pass("slot5 " + lang + " starts Path Recall");
        else fail("slot5 " + lang + " starts Path Recall", body.slice(0, 400) + " cells " + board);
      }
      if (slot === "slot2") {
        await ev(`(() => { const line=document.querySelector(".timeline"); if(!line) return false; [...line.querySelectorAll(".card")].sort((a,b)=>Number(a.dataset.ev)-Number(b.dataset.ev)).forEach(c=>line.appendChild(c)); return true; })()`);
        await ev(`(() => { const b=[...document.querySelectorAll("button")].find(x=>/Lock in order|Confirmar orden/i.test(x.textContent)); if(b) b.click(); return !!b; })()`);
        await sleep(500);
        body = await text();
        if (/1,?000|1000/.test(body) && /5 of 5|5 de 5/.test(body)) pass("slot2 " + lang + " exact Time Warp order scores 1,000");
        else fail("slot2 " + lang + " exact Time Warp order scores 1,000", body.slice(0, 500));
      }
      if (slot === "slot4") {
        const board = await ev(`(() => { const tiles=[...document.querySelectorAll(".wtile")]; const grid=document.querySelector(".grid3, .grid4"); return { tiles: tiles.length, words: tiles.map(t => t.textContent).sort().join(","), grid: grid && grid.className, cols: grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0, overflow: document.documentElement.scrollWidth > window.innerWidth + 2 }; })()`);
        if (board.tiles === 12 && /SLEET/.test(board.words) && /DOUGH/.test(board.words) && /MAPLE/.test(board.words) && /JACK/.test(board.words) && board.cols === 3 && !board.overflow && /Find 4 groups of 3|Encuentra 4 grupos de 3/.test(body)) pass("slot4 " + lang + " shows 12 Clusters tiles in a 3-column grid");
        else fail("slot4 " + lang + " shows 12 Clusters tiles in a 3-column grid", JSON.stringify(board) + " " + body.slice(0, 240));
        await ev(`(() => { ["DOUGH","BREAD","BUCKS"].forEach(w => { const b=[...document.querySelectorAll(".wtile")].find(x => x.textContent === w); if (b) b.click(); }); const s=[...document.querySelectorAll("button")].find(x => /Submit|Enviar/i.test(x.textContent)); if (s) s.click(); })()`);
        await sleep(400);
        const solved = await ev(`document.querySelectorAll(".group").length + " | " + document.body.innerText`);
        if (/^1 \|/.test(solved) && /DOUGH/.test(solved) && /BUCKS/.test(solved)) pass("slot4 " + lang + " accepts a correct 3-word group");
        else fail("slot4 " + lang + " accepts a correct 3-word group", String(solved).slice(0, 240));
      }
      await shot("dec25_" + slot + "_" + lang + ".png");
    }

    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await open("/index.html?preview=2026-12-25&only=slot4&dgtest&lang=en");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await clickStart();
    await clickStart();
    const desk = await ev(`(() => { const tiles=document.querySelectorAll(".wtile").length; const grid=document.querySelector(".grid3"); return { tiles, cols: grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").length : 0, overflow: document.documentElement.scrollWidth > window.innerWidth + 2, text: document.body.innerText }; })()`);
    if (desk.tiles === 12 && desk.cols === 3 && !desk.overflow && /Find 4 groups of 3/.test(desk.text)) pass("slot4 desktop shows 12 Clusters tiles");
    else fail("slot4 desktop shows 12 Clusters tiles", JSON.stringify({ tiles: desk.tiles, cols: desk.cols, overflow: desk.overflow, text: String(desk.text).slice(0, 180) }));
    await shot("dec25_slot4_desktop_en.png");

    await open("/index.html?preview=2026-12-24&dgtest&lang=en");
    const thu = await ev(`(() => { const s = BCDaily.getDailySet("2026-12-24"); return [s.worldRush.pins.map(p => p.name).join(" | "), s.history.theme, MemoryMatch.on("2026-12-24"), ThinkRiddle.on("2026-12-24")].join(" || "); })()`);
    body = await text();
    if (thu === "Leaning Tower of Pisa, Pisa, Italy | Petra, Jordan || Famous snacks and drinks go on sale || true || false" && !/Loch Ness|Christmas favorites|Billie Jean King/i.test(body)) pass("Thursday preview stays locked");
    else fail("Thursday preview stays locked", thu + " || " + body.slice(0, 300));
    const fri = await ev(`(() => { const s = BCDaily.getDailySet("2026-12-25"); return [s.worldRush.pins.map(p => p.name).join(" | "), s.history.theme, s.sports[0].options[s.sports[0].a], s.connections.groups.map(g => g.pts).join("/"), ThinkRiddle.on("2026-12-25"), EagleEye.dayPlan("2026-12-25").cap].join(" || "); })()`);
    if (fri === "Loch Ness, Scotland | Aswan, Egypt || Christmas favorites arrive || Billie Jean King || 250/250/250/250 || false || 1000") pass("live Friday set is locked without a preview query");
    else fail("live Friday set is locked without a preview query", fri);
  } catch (e) {
    fail("browser run", String(e && e.stack || e));
  } finally {
    chrome.kill("SIGKILL");
    srv.close();
  }
  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("dec25.browser.js: all pass");
})().catch(e => { console.error(e); process.exit(1); });
