// Today's Competition card (Dec 5 fix, Tester 360 run). The card used to stop at "No other results yet" when the
// day read came back "unavailable" (the player's own finish had not landed, so the server sent no rank) or when
// the first sign-in timed out, and never read again. It also said "Top 0%" for first place and "Top 100%" for
// last. This drives the real results card with scripted FieldCompare answers and checks: it re-posts and re-reads
// after a failed save / missing own finish / "unavailable"; the empty copy only shows when nobody else finished;
// and the standing label for n = 1, 2, 3, 4 and 10, first and last place.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.env.G1_SHOTS || "/tmp/g1-retry-shots";
fs.mkdirSync(SHOTS, { recursive: true });
let bad = 0, checks = 0;
const fail = (n, d) => { bad++; console.log("FAIL", n, d == null ? "" : typeof d === "string" ? d : JSON.stringify(d)); };
const pass = () => { checks++; };

function startServer() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const file = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    const fp = path.normalize(path.join(ROOT, file));
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end("missing"); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json" }[path.extname(fp)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    res.end(fs.readFileSync(fp));
  });
  return new Promise(resolve => srv.listen(0, "127.0.0.1", () => resolve(srv)));
}
class CDP {
  constructor(ws) { this.ws = ws; this.next = 0; this.pending = new Map();
    ws.addEventListener("message", ev => { const msg = JSON.parse(ev.data);
      if (msg.method === "Page.javascriptDialogOpening") this.send("Page.handleJavaScriptDialog", { accept: true }).catch(() => {}); if (msg.id && this.pending.has(msg.id)) { const p = this.pending.get(msg.id); this.pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result || {}); } });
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
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SCORES = [700, 680, 660, 640, 680]; // 3,360
const BINS = [0, 0, 0, 0, 0, 0, 1, 1, 1, 0];
const full = (rest, above, extra) => Object.assign({ ok: true, comparison_available: true, reason: "ok", own_included: true, rest_average: 4486, rest_category_average: [800, 900, 1000, 900, 886], rest_finishes: rest, score_bins: BINS, category_bins: [BINS, BINS, BINS, BINS, BINS], others_at_or_above: above, category_at_or_above: [above, above, above, above, above] }, extra || {});

(async () => {
  const srv = await startServer();
  const origin = "http://127.0.0.1:" + srv.address().port;
  const userDir = fs.mkdtempSync(path.join("/tmp", "bc-g1retry-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "--user-data-dir=" + userDir, "--no-first-run", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  chrome.stderr.on("data", d => { log += d; });
  chrome.stdout.on("data", d => { log += d; });
  const port = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("chrome\n" + log)), 20000);
    const watch = () => { const m = log.match(/DevTools listening on ws:\/\/(?:127\.0\.0\.1|\[::1\]):(\d+)/); if (m) { clearTimeout(t); resolve(+m[1]); } };
    chrome.stderr.on("data", watch); chrome.stdout.on("data", watch); watch();
  });
  const created = JSON.parse(await (await fetch("http://127.0.0.1:" + port + "/json/new?" + encodeURIComponent("about:blank"), { method: "PUT" })).text());
  const cdp = new CDP(await wsOpen(created.webSocketDebuggerUrl));
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
  // saves / days: scripted answers, used in order (the last one repeats). Each entry is a FieldCompare result or
  // a raw server body (run through the real interpret()).
  async function card(lang, saves, days) {
    await cdp.send("Page.navigate", { url: origin + "/index.html?dgtest&lang=" + (lang || "en") });
    await ev(cdp, `new Promise(r => { const t = Date.now(); const tick = () => window.DGTest && window.FieldCompare ? r(true) : Date.now() - t > 10000 ? r(false) : setTimeout(tick, 40); tick(); })`);
    return ev(cdp, `(() => {
      const real = window.FieldCompare, saves = ${JSON.stringify(saves)}, days = ${JSON.stringify(days)};
      window.__n = { save: 0, day: 0 };
      const pick = (a, i) => a[Math.min(i, a.length - 1)];
      window.FieldCompare = Object.assign({}, real, {
        watch: null,
        backfillToday: () => Promise.resolve(pick(saves, window.__n.save++)),
        dayFor: () => { const d = pick(days, window.__n.day++); return Promise.resolve(d && d.status ? real.interpret(d) : d); }
      });
      window.FIELD_COMPARE_ENABLED = true;
      DGTest.openResults(BCDaily.todayKey(), ${JSON.stringify(SCORES)});
      return true;
    })()`);
  }
  const read = () => ev(cdp, `(() => { const g = document.getElementById("results-g1"); if (!g) return null; const r = g.querySelector(".g1-retry"); return { state: g.getAttribute("data-g1-state"), reason: g.getAttribute("data-g1-reason"), standing: g.getAttribute("data-standing"), pct: g.getAttribute("data-percentile"), quiet: (g.querySelector(".g1-quiet") || {}).textContent, strip: (g.querySelector(".g1-strip") || {}).textContent, retry: !!(r && !r.hidden), n: window.__n }; })()`);
  const until = async (pred, ms) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await read(); if (v && pred(v)) return v; await sleep(100); } return v; };
  const B = body => ({ status: 200, body });
  const check = (name, v, ok) => { if (!ok) fail(name, v); else pass(); };
  try {
    // 1. Tester's 360 run: the save timed out, the server had the field but not this player's finish.
    await card(null, [{ ok: false, reason: "network" }, { ok: true }], [B(full(4, null, { own_included: false, others_at_or_above: null, category_at_or_above: null })), B(full(4, 4))]);
    let v = await until(x => x.state === "ready", 3000);
    check("360 case: field shows at once even before the finish lands", v, v && v.state === "ready" && !/No other results yet/.test(v.quiet || ""));
    v = await until(x => x.state === "ready" && x.standing && x.standing !== "—", 6000);
    check("360 case: finish re-posted and the card re-read, last place is Below average (not a board rank)", v, v && v.n.save >= 2 && v.n.day >= 2 && v.standing === "Below average");
    // 2. "unavailable" twice, then the read works.
    await card(null, [{ ok: true }], [B({ ok: true, comparison_available: true, reason: "ok" }), { state: "quiet", reason: "unavailable" }, B(full(9, 0, { rest_average: 2000 }))]);
    v = await until(x => x.state === "quiet", 2000);
    check("unavailable shows Loading while it retries, not the empty copy", v, v && v.quiet === "Loading…");
    v = await until(x => x.state === "ready", 9000);
    check("unavailable is re-read until it works", v, v && v.state === "ready" && v.standing === "Top score");
    // 3. Cancelled / timed-out read after a good save.
    await card(null, [{ ok: true }], [{ state: "quiet", reason: "network" }, B(full(3, 1, { rest_average: 2000 }))]);
    v = await until(x => x.state === "ready", 5000);
    check("a cancelled read is retried", v, v && v.state === "ready" && v.standing === "Top 50%");
    // 4. Too few players: others have finished, so never "No other results yet".
    await card(null, [{ ok: true }], [B({ ok: true, comparison_available: false, reason: "below_threshold", rest_finishes: 2 })]);
    v = await until(x => x.state === "quiet", 3000);
    check("below threshold with 2 others does not say No other results yet", v, v && v.quiet === "Not enough players yet today" && v.n.day === 1);
    await card(null, [{ ok: true }], [B({ ok: true, comparison_available: false, reason: "below_threshold", rest_finishes: 0 })]);
    v = await until(x => x.state === "quiet", 3000);
    check("nobody else finished: No other results yet", v, v && v.quiet === "No other results yet");
    await card("es", [{ ok: true }], [B({ ok: true, comparison_available: false, reason: "below_threshold", rest_finishes: 2 })]);
    v = await until(x => x.state === "quiet", 3000);
    check("es below threshold copy", v, v && v.quiet === "Todavía no hay suficientes jugadores hoy");
    // 5. Standing labels on the card: n = 1, 2, 3, 4, 10; first and last.
    const cases = [
      [0, 0, "Top score", { rest_average: 3360 }],
      [1, 0, "Top score", { rest_average: 2000 }],
      [1, 1, "Below average", { rest_average: 4486 }],
      [2, 0, "Top score", { rest_average: 2000 }],
      [2, 2, "Below average", {}],
      [3, 3, "Below average", {}],
      [9, 0, "Top score", { rest_average: 2000 }],
      [9, 9, "Below average", {}],
      [9, 8, "Top 90%", { rest_average: 2000 }],
      [9, 8, "Below average", { rest_average: 4486 }],
      [9, 1, "Top 20%", { rest_average: 2000 }]
    ];
    for (const [rest, above, want, extra] of cases) {
      await card(null, [{ ok: true }], [B(full(rest, above, extra))]);
      v = await until(x => x.state === "ready", 3000);
      check("standing n=" + (rest + 1) + " rank " + (above + 1) + " → " + want, v, v && v.standing === want && !/Top 0%|Top 100%|#\d/.test(v.strip || "") && /Percentile/.test(v.strip));
    }
    await card("es", [{ ok: true }], [B(full(1, 1))]);
    v = await until(x => x.state === "ready", 3000);
    check("es below-average words, never a rank", v, v && v.standing === "Por debajo del promedio" && /Percentil/.test(v.strip) && !/#/.test(v.strip));
    // Saved finish + failed first read: Loading, no Retry button, then the card fills itself.
    await card(null, [{ ok: true }], [{ state: "quiet", reason: "network" }, B(full(9, 9))]);
    v = await until(x => x.quiet === "Loading…", 2000);
    check("saved + failed read shows Loading, not Saved + Retry", v, v && v.quiet === "Loading…" && v.retry === false);
    v = await until(x => x.state === "ready", 5000);
    check("saved + failed read then fills with Below average (Elena-style last of 10)", v, v && v.standing === "Below average" && v.retry === false);
    // Tester #186: World Rush 472 vs average 751 showed "Top 82%" while Total Score said "Below average".
    const owen = [472, 200, 750, 700, 200]; // 2,322
    const owenBody = Object.assign({}, full(10, 10), { rest_average: 4242, rest_category_average: [751, 800, 900, 800, 700], others_at_or_above: 10, category_at_or_above: [8, 9, 6, 7, 9] });
    await ev(cdp, `(() => {
      const real = window.FieldCompare;
      window.__n = { save: 0, day: 0 };
      window.FieldCompare = Object.assign({}, real, {
        watch: null,
        backfillToday: () => Promise.resolve({ ok: true }),
        dayFor: () => Promise.resolve(real.interpret({ status: 200, body: ${JSON.stringify(owenBody).replace('`','')} }))
      });
      window.FIELD_COMPARE_ENABLED = true;
      DGTest.openResults(BCDaily.todayKey(), ${JSON.stringify(owen)});
      return true;
    })()`);
    v = await until(x => x.state === "ready", 3000);
    check("Owen total 2322 vs 4242 is Below average", v, v && v.standing === "Below average");
    const cat = await ev(cdp, `(() => { document.querySelector("[data-g1-view=category]").click(); const g = document.getElementById("results-g1"); return { mode: g.getAttribute("data-g1-mode"), standing: g.getAttribute("data-standing"), you: g.getAttribute("data-you"), rest: g.getAttribute("data-rest"), strip: (g.querySelector(".g1-strip")||{}).textContent }; })()`);
    check("By Category WR 472 vs 751 uses the same Below average label, not Top 82%", cat, cat && cat.mode === "category" && cat.standing === "Below average" && cat.you === "472" && cat.rest === "751" && !/Top 82%/.test(cat.strip || ""));
    const back = await ev(cdp, `(() => { document.querySelector("[data-g1-view=total]").click(); const g = document.getElementById("results-g1"); return { mode: g.getAttribute("data-g1-mode"), standing: g.getAttribute("data-standing") }; })()`);
    check("back to Total Score stays Below average", back, back && back.mode === "total" && back.standing === "Below average");
    // Tester #187: MVP 1,000 vs 894 read "Top 70%", Word Nerd 1,000 vs 950 read "Top 85%" because ties
    // were counted as being ahead. Both are the cap and should read "Top score".
    const perfect = [0, 200, 1000, 1000, 100]; // 2,300
    const perfectBody = Object.assign({}, full(9, 8), {
      rest_average: 4110,
      rest_category_average: [738, 742, 894, 950, 786],
      others_at_or_above: 8,
      category_at_or_above: [9, 8, 6, 16, 9],
      category_above: [9, 8, 0, 0, 9]
    });
    await ev(cdp, `(() => {
      const real = window.FieldCompare;
      window.__n = { save: 0, day: 0 };
      window.FieldCompare = Object.assign({}, real, {
        watch: null,
        backfillToday: () => Promise.resolve({ ok: true }),
        dayFor: () => Promise.resolve(real.interpret({ status: 200, body: ${JSON.stringify(perfectBody)} }))
      });
      window.FIELD_COMPARE_ENABLED = true;
      DGTest.openResults(BCDaily.todayKey(), ${JSON.stringify(perfect)});
      return true;
    })()`);
    v = await until(x => x.state === "ready", 3000);
    const pickCat = async (i, name) => ev(cdp, `(() => { document.querySelector("[data-g1-view=category]").click(); const p = document.getElementById("g1-cat"); p.value = "${i}"; p.dispatchEvent(new Event("change")); const g = document.getElementById("results-g1"); return { name: "${name}", mode: g.getAttribute("data-g1-mode"), standing: g.getAttribute("data-standing"), you: g.getAttribute("data-you"), rest: g.getAttribute("data-rest"), strip: (g.querySelector(".g1-strip")||{}).textContent }; })()`);
    const mvp = await pickCat(2, "MVP");
    check("MVP 1000 vs 894 is Top score, not Top 70%", mvp, mvp && mvp.standing === "Top score" && mvp.you === "1000" && mvp.rest === "894" && !/Top 70%/.test(mvp.strip || ""));
    const wn = await pickCat(3, "Word Nerd");
    check("Word Nerd 1000 vs 950 is Top score, not Top 85%", wn, wn && wn.standing === "Top score" && wn.you === "1000" && wn.rest === "950" && !/Top 85%/.test(wn.strip || ""));
    const midTie = Object.assign({}, full(9, 4), { rest_average: 3000, others_at_or_above: 4, others_above: 2 });
    await ev(cdp, `(() => {
      const real = window.FieldCompare;
      window.FieldCompare = Object.assign({}, real, {
        watch: null,
        backfillToday: () => Promise.resolve({ ok: true }),
        dayFor: () => Promise.resolve(real.interpret({ status: 200, body: ${JSON.stringify(midTie)} }))
      });
      window.FIELD_COMPARE_ENABLED = true;
      DGTest.openResults(BCDaily.todayKey(), [800, 800, 800, 800, 800]);
      return true;
    })()`);
    v = await until(x => x.state === "ready", 3000);
    check("mid-field tie (2 strictly above of 9) is Top 30%, not Top 50%", v, v && v.standing === "Top 30%" && !/Top 50%/.test(v.strip || ""));
    // By Category must not throw when the finish has not landed (categoryAtOrAbove is null).
    await card(null, [{ ok: true }], [B(full(4, null, { own_included: false, others_at_or_above: null, category_at_or_above: null }))]);
    v = await until(x => x.state === "ready", 3000);
    const catClick = await ev(cdp, `(() => { const b = document.querySelector("[data-g1-view=category]"); try { b.click(); const g = document.getElementById("results-g1"); return { mode: g.getAttribute("data-g1-mode"), standing: g.getAttribute("data-standing"), err: null }; } catch (e) { return { err: String(e) }; } })()`);
    check("By Category with ownMissing does not throw", catClick, catClick && !catClick.err && catClick.mode === "category");
  } finally {
    try { chrome.kill("SIGKILL"); } catch (e) {}
    srv.close();
  }
  console.log(bad ? bad + " g1-retry.browser.js failures (" + checks + " checks passed)" : "g1-retry.browser.js: all pass (" + checks + " checks)");
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
