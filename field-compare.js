/* Daily field client. Talks only to field-compare, and only when
   FIELD_COMPARE_ENABLED is true. Practice, preview, admin, ?dgtest,
   ?tester=1 (sticky until ?tester=0), and headless/webdriver runs never post.
   A failure resolves to a quiet result. It does not throw, log, or rewrite a saved score.
   The posted flag lives in dg-field-meta, separate from dg-YYYY-MM-DD results. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FieldCompare = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  const STORAGE_PREFIX = "sb-field-";
  const TESTER_FLAG = "bc-board-tester";
  const sent = new Set();
  const starts = new Map();
  const runIds = new Map();
  let clientP = null;
  let tokenP = null;
  let tokenAt = 0;

  function cfg() { return root.FIELD_COMPARE || {}; }

  function validDay(day) {
    if (typeof day !== "string" || !DAY.test(day)) return false;
    const p = day.split("-").map(Number);
    const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
  }

  function page(extra) {
    const loc = extra && extra.location ? extra.location : (root.location || { pathname: "", search: "" });
    const boot = extra && Object.prototype.hasOwnProperty.call(extra, "boot") ? extra.boot === true : root.BC_NO_BOOT === true;
    return { loc: loc, boot: boot };
  }

  function under13() {
    try { return root.localStorage && root.localStorage.getItem("bc-board-eligible") === "no"; } catch (e) { return false; }
  }
  function forget() {
    clientP = null;
    tokenP = null;
    try {
      const store = root.localStorage;
      if (!store) return;
      const drop = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.indexOf(STORAGE_PREFIX) === 0) drop.push(k);
      }
      drop.forEach(k => store.removeItem(k));
    } catch (e) {}
  }
  function syncTesterFlag(search) {
    const q = String(search || "");
    try {
      const store = root.localStorage;
      if (!store) return;
      if (/[?&]tester=0\b/.test(q)) store.removeItem(TESTER_FLAG);
      else if (/[?&]tester=1\b/.test(q)) store.setItem(TESTER_FLAG, "1");
    } catch (e) {}
  }
  function isAutomation(extra) {
    const nav = extra && extra.navigator ? extra.navigator : root.navigator;
    try { if (nav && nav.webdriver === true) return true; } catch (e) {}
    try {
      const ua = String((nav && nav.userAgent) || "");
      if (/HeadlessChrome/i.test(ua)) return true;
    } catch (e) {}
    return false;
  }
  function blocked(session, extra) {
    if (under13()) { forget(); return "under13"; }
    if (root.FIELD_COMPARE_ENABLED !== true) return "flag";
    const c = cfg();
    if (!c.url || !c.publishableKey) return "config";
    const here = page(extra);
    if (here.boot) return "admin";
    const path = String(here.loc && here.loc.pathname || "");
    if (/admin\.html$/i.test(path)) return "admin";
    const search = String(here.loc && here.loc.search || "");
    if (/[?&]preview=/.test(search)) return "preview";
    if (/[?&]dgtest\b/.test(search)) return "dgtest";
    syncTesterFlag(search);
    if (/[?&]tester=1\b/.test(search)) return "tester";
    try { if (root.localStorage && root.localStorage.getItem(TESTER_FLAG) === "1") return "tester"; } catch (e) {}
    if (isAutomation(extra)) return "tester";
    if (session && session.practice === true) return "practice";
    return "";
  }

  function wireScores(scores) {
    if (!Array.isArray(scores) || scores.length !== 5) return null;
    const out = [];
    for (let i = 0; i < 5; i++) {
      const n = scores[i];
      if (typeof n !== "number" || !Number.isFinite(n)) return null;
      const r = Math.round(n);
      if (r < 0 || r > 1000 || !Number.isInteger(r)) return null;
      out.push(r);
    }
    return out;
  }

  function quiet(reason, extra) { return Object.assign({ state: "quiet", reason: reason || "network" }, extra || {}); }

  function interpret(input) {
    const src = input || {};
    if (src.error || src.status == null) return quiet("network");
    const body = src.body && typeof src.body === "object" ? src.body : {};
    const status = src.status;
    const err = typeof body.error === "string" ? body.error : "";
    const reason = typeof body.reason === "string" ? body.reason : "";
    if (status === 403 || err === "origin_denied") return quiet("origin_denied");
    if (status === 429 || err === "rate_limited") return quiet("rate_limited");
    if (status === 503 || err === "collection_off") return quiet(err || "collection_off");
    if (reason === "threshold_unresolved" || err === "threshold_unresolved") return quiet("threshold_unresolved");
    if (reason === "below_threshold" || err === "below_threshold") {
      // Dec 5: keep the count so the card never says "No other results yet" when others have finished.
      const rest = Number(body.rest_finishes);
      return quiet("below_threshold", Number.isFinite(rest) && rest > 0 ? { restFinishes: rest } : null);
    }
    if (status !== 200 || body.ok === false || body.comparison_available !== true) return quiet(reason || err || "unavailable");
    const avg = Number(body.rest_average);
    const cats = Array.isArray(body.rest_category_average) ? body.rest_category_average.map(Number) : null;
    const bins = Array.isArray(body.score_bins) ? body.score_bins.map(Number) : null;
    const catBins = Array.isArray(body.category_bins) ? body.category_bins.map(row => Array.isArray(row) ? row.map(Number) : []) : null;
    const catAbove = Array.isArray(body.category_at_or_above) ? body.category_at_or_above.map(Number) : null;
    const ten = row => Array.isArray(row) && row.length === 10 && row.every(n => Number.isFinite(n));
    if (!Number.isFinite(avg) || !cats || cats.length !== 5 || cats.some(n => !Number.isFinite(n))) return quiet("unavailable");
    if (!ten(bins) || !catBins || catBins.length !== 5 || !catBins.every(ten)) return quiet("unavailable");
    // Dec 5: when this player's own finish has not landed yet (own_included false) the server sends the field
    // without the at-or-above counts. That used to read as "unavailable" and the card never re-read. Now the
    // field shows (no rank yet) and ownMissing tells the card to post the finish again and re-read.
    const ownMissing = body.own_included === false;
    if (ownMissing) {
      if (catAbove && (catAbove.length !== 5 || catAbove.some(n => !Number.isFinite(n)))) return quiet("unavailable");
    } else if (!catAbove || catAbove.length !== 5 || catAbove.some(n => !Number.isFinite(n))) return quiet("unavailable");
    const above = ownMissing || body.others_at_or_above == null ? null : Number(body.others_at_or_above);
    if (above != null && !Number.isFinite(above)) return quiet("unavailable");
    const aboveStrict = ownMissing || body.others_above == null ? null : Number(body.others_above);
    if (aboveStrict != null && !Number.isFinite(aboveStrict)) return quiet("unavailable");
    const catStrict = Array.isArray(body.category_above) ? body.category_above.map(Number) : null;
    if (catStrict && (catStrict.length !== 5 || catStrict.some(n => !Number.isFinite(n)))) return quiet("unavailable");
    return {
      state: "ready",
      reason: "ok",
      restAverage: avg,
      restCategoryAverage: cats,
      restFinishes: Number(body.rest_finishes),
      scoreBins: bins,
      categoryBins: catBins,
      othersAtOrAbove: above,
      categoryAtOrAbove: ownMissing ? null : catAbove,
      othersAbove: ownMissing ? null : aboveStrict,
      categoryAbove: ownMissing ? null : catStrict,
      ownMissing: ownMissing
    };
  }

  function percentile(above, others) {
    if (above == null || !Number.isFinite(Number(above)) || !Number.isFinite(Number(others)) || Number(others) <= 0) return null;
    return Math.round(100 * Number(above) / Number(others));
  }
  // Dec 5: never "#N of M". Total Score and By Category share this function. A below-average
  // score never gets "Top X%". `above` is the number of other scores strictly above this one,
  // so ties share the best rank. A max possible score, or anyone tied for highest (rank 1),
  // reads "Top score". "Top X%" is held to 1-99.
  // atOrAbove includes ties; when the score is the max possible those ties cannot be ahead,
  // so the strict count is 0. A server `strict` count (others_above) wins when present.
  function strictAbove(atOrAbove, you, max, strict) {
    if (strict != null && Number.isFinite(Number(strict)) && Number(strict) >= 0) return Math.round(Number(strict));
    if (you != null && max != null && Number.isFinite(Number(you)) && Number.isFinite(Number(max)) && Number(you) >= Number(max)) return 0;
    if (atOrAbove == null || !Number.isFinite(Number(atOrAbove)) || Number(atOrAbove) < 0) return null;
    return Math.round(Number(atOrAbove));
  }
  function standing(above, others, you, avg, maxScore) {
    const a = Number(above), o = Number(others);
    if (above == null || others == null || !Number.isFinite(a) || !Number.isFinite(o) || o < 0 || a < 0) return null;
    const n = Math.round(o) + 1, rank = Math.min(n, Math.round(a) + 1);
    const has = you != null && avg != null && Number.isFinite(Number(you)) && Number.isFinite(Number(avg));
    const delta = has ? Number(you) - Number(avg) : null;
    const isMax = maxScore != null && you != null && Number.isFinite(Number(you)) && Number.isFinite(Number(maxScore)) && Number(you) >= Number(maxScore);
    // Tied or unique first, or a score equal to the cap (1000 / 5000), is "Top score" — never "Top 70%".
    if (isMax || rank === 1) return { kind: "best", rank: 1, n: n, pct: null };
    if (n <= 2 || rank === n || (delta != null && delta <= 0)) {
      const tone = delta != null ? (delta > 0 ? "up" : delta < 0 ? "down" : "even")
        : (rank === n && n > 1 ? "down" : "even");
      return { kind: "vs", rank: rank, n: n, pct: null, tone: tone };
    }
    return { kind: "top", rank: rank, n: n, pct: Math.max(1, Math.min(99, Math.ceil(100 * rank / n))) };
  }
  function standingLabel(s) {
    if (!s) return null;
    if (s.kind === "best") return { kind: "best", key: "Top score", pct: null, rank: s.rank, n: s.n };
    if (s.kind === "top") return { kind: "top", key: "Top {0}%", pct: s.pct, rank: s.rank, n: s.n };
    const key = s.tone === "up" ? "Above average" : s.tone === "down" ? "Below average" : "At the average";
    return { kind: "vs", key: key, pct: null, rank: s.rank, n: s.n };
  }
  function scoreBin(total) {
    if (!Number.isFinite(Number(total))) return 0;
    return Math.min(9, Math.max(0, Math.floor(Number(total) / 500)));
  }
  function categoryBin(score) {
    if (!Number.isFinite(Number(score))) return 0;
    return Math.min(9, Math.max(0, Math.floor(Number(score) / 100)));
  }

  function fieldStorage() {
    const p = STORAGE_PREFIX;
    return {
      getItem(k) { try { return root.localStorage ? root.localStorage.getItem(p + k) : null; } catch (e) { return null; } },
      setItem(k, v) { try { if (root.localStorage) root.localStorage.setItem(p + k, String(v)); } catch (e) {} },
      removeItem(k) { try { if (root.localStorage) root.localStorage.removeItem(p + k); } catch (e) {} }
    };
  }
  function rawStorage() {
    return {
      getItem(k) { try { return root.localStorage ? root.localStorage.getItem(k) : null; } catch (e) { return null; } },
      setItem(k, v) { try { if (root.localStorage) root.localStorage.setItem(k, String(v)); } catch (e) {} },
      removeItem(k) { try { if (root.localStorage) root.localStorage.removeItem(k); } catch (e) {} }
    };
  }

  function uuid() {
    try { if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID(); } catch (e) {}
    return null;
  }

  function runIdFor(day) {
    let id = runIds.get(day);
    if (id) return id;
    id = uuid();
    if (id) runIds.set(day, id);
    return id;
  }

  function clientFor() {
    if (clientP) return clientP;
    clientP = (async () => {
      const c = cfg();
      if (!c.url || !c.publishableKey) throw new Error("config");
      let create = c.createClient;
      if (typeof create !== "function") {
        const load = typeof c.loadSdk === "function" ? c.loadSdk : (url => import(url));
        const mod = await load(c.supabaseJs);
        create = mod && mod.createClient;
      }
      if (typeof create !== "function") throw new Error("sdk");
      const made = create(c.url, c.publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          storageKey: "sb-field-auth",
          storage: rawStorage()
        }
      });
      return made && typeof made.then === "function" ? await made : made;
    })().catch(err => { clientP = null; throw err; });
    return clientP;
  }

  // Dec 5: a failed anonymous sign-in is retried with backoff (it used to fail once and stay failed), and a
  // sign-in still in flight when a call's deadline passes is kept and reused by the next call instead of
  // being thrown away (a slow SDK load used to start a second and third anonymous sign-up). A sign-in
  // that has hung for 30 s is dropped so the next call starts fresh.
  const ANON_BACKOFF = [0, 600, 1800];
  function pause(ms) { return new Promise(r => setTimeout(r, ms)); }
  function tokenFor() {
    if (under13()) return Promise.reject(new Error("under13"));
    if (tokenP && Date.now() - tokenAt < 30000) return tokenP;
    tokenAt = Date.now();
    const mine = tokenP = (async () => {
      const supabase = await clientFor();
      const got = await supabase.auth.getSession();
      const existing = got && got.data && got.data.session && got.data.session.access_token;
      if (existing) return existing;
      let lastErr = null;
      for (let i = 0; i < ANON_BACKOFF.length; i++) {
        if (ANON_BACKOFF[i]) await pause(ANON_BACKOFF[i]);
        try {
          const signed = await supabase.auth.signInAnonymously();
          const token = signed && signed.data && signed.data.session && signed.data.session.access_token;
          if (token) return token;
          lastErr = (signed && signed.error) || new Error("anon");
        } catch (e) { lastErr = e; }
      }
      throw lastErr || new Error("anon");
    })().catch(err => { if (tokenP === mine) tokenP = null; throw err; });
    return mine;
  }

  function deadlineMs() {
    const n = Number(cfg().deadlineMs);
    return Number.isFinite(n) && n > 0 ? n : 8000;
  }
  // start, finish, and day each get this full budget. One shared window used to
  // expire during the save, so the day read returned "network" without a GET.
  function within(started, work) {
    const left = Math.max(0, deadlineMs() - (Date.now() - started));
    if (left === 0) return Promise.resolve(null);
    let timer;
    const timeout = new Promise(resolve => { timer = setTimeout(() => resolve(null), left); });
    return Promise.race([Promise.resolve().then(work), timeout]).finally(() => clearTimeout(timer));
  }
  async function call(op, session, scores) {
    const started = Date.now();
    const timerBox = { id: null };
    try {
      const c = cfg();
      const day = session && session.key;
      const runId = runIdFor(day);
      if (!runId || !validDay(day)) return quiet("invalid");
      const token = await within(started, () => tokenFor());
      // A sign-in that never arrives is not worth two more 8s waits. A fetch that aborted is.
      if (!token) return quiet("network", { retryable: false });
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      // The GET/POST gets a full deadline of its own. Subtracting the sign-in wait used to abort a
      // healthy day read a second or two after it started, and the card sat empty for ~8–10s.
      timerBox.id = setTimeout(() => { if (ctrl) ctrl.abort(); }, deadlineMs());
      const base = String(c.url).replace(/\/$/, "") + "/functions/v1/field-compare/";
      let url = base + op;
      const headers = { apikey: c.publishableKey, Authorization: "Bearer " + token };
      let init = { method: "GET", headers: headers };
      if (op === "day") url += "?day=" + encodeURIComponent(day) + "&runId=" + encodeURIComponent(runId);
      else {
        headers["Content-Type"] = "application/json";
        init = { method: "POST", headers: headers, body: JSON.stringify(op === "finish" ? { runId: runId, day: day, scores: scores } : { runId: runId, day: day }) };
      }
      if (ctrl) init.signal = ctrl.signal;
      const fetchFn = root.fetch;
      if (typeof fetchFn !== "function") return quiet("network");
      const res = await fetchFn(url, init);
      const text = await res.text();
      let body = {};
      try { body = text ? JSON.parse(text) : {}; } catch (e) { body = {}; }
      return interpret({ status: res.status, body: body });
    } catch (e) {
      return quiet("network");
    } finally {
      if (timerBox.id) clearTimeout(timerBox.id);
    }
  }

  function onPlay(session) {
    if (blocked(session)) return;
    if (!session || !validDay(session.key)) return;
    if (Array.isArray(session.scores) && session.scores.length >= 5) return;
    const mark = "start:" + session.key;
    if (sent.has(mark)) return;
    sent.add(mark);
    const p = call("start", session, null).then(() => {});
    starts.set(session.key, p);
    p.catch(() => {});
  }

  function onFinish(session) {
    if (blocked(session)) return;
    const scores = wireScores(session && session.scores);
    if (!scores || !session || !validDay(session.key)) return;
    const mark = "finish:" + session.key;
    if (sent.has(mark)) return;
    sent.add(mark);
    const prev = starts.get(session.key) || Promise.resolve();
    prev.then(() => rawCall("finish", session, scores)).then(result => {
      if (result && (result.ok || result.error === "player_day_exists")) markPosted(session.key);
    }).catch(() => {});
  }

  function softDay(result) {
    if (result && result.ownMissing) return true;
    if (!result || result.state !== "quiet") return false;
    if (result.retryable === false) return false;
    return /^(network|unavailable|rate_limited|db_unavailable|not_configured)$/.test(result.reason || "");
  }
  const days = new Map();
  function dayFor(session) {
    const why = blocked(session);
    if (why) return Promise.resolve(quiet(why));
    if (!session || !validDay(session.key)) return Promise.resolve(quiet("invalid"));
    const key = session.key;
    if (days.has(key)) return days.get(key);
    // Dec 5: the first day GET was often cancelled at 8s on a phone (cold function). A second try with a
    // fresh deadline usually lands in under a second. Do those retries here so the card is not left on
    // "Saved / Retry" for the long UI backoff. In-flight reads are shared so the overlay prefetch and
    // the card load are the same request.
    const job = (async () => {
      const n = Number(cfg().dayRetries);
      const extra = Number.isFinite(n) ? Math.max(0, n) : 2;
      let last = await call("day", session, null);
      for (let i = 0; i < extra && softDay(last); i++) {
        await pause(i === 0 ? 400 : 800);
        last = await call("day", session, null);
      }
      return last;
    })();
    days.set(key, job);
    job.then(() => { if (days.get(key) === job) days.delete(key); }, () => { if (days.get(key) === job) days.delete(key); });
    return job;
  }

  function metaAll() {
    try {
      const raw = root.localStorage && root.localStorage.getItem("dg-field-meta");
      const o = raw ? JSON.parse(raw) : {};
      return o && typeof o === "object" && !Array.isArray(o) ? o : {};
    } catch (e) { return {}; }
  }
  function metaWrite(o) {
    try { if (root.localStorage) root.localStorage.setItem("dg-field-meta", JSON.stringify(o)); } catch (e) {}
  }
  function markPosted(day) {
    if (!validDay(day)) return;
    const meta = metaAll();
    const prev = meta[day] && typeof meta[day] === "object" ? meta[day] : {};
    meta[day] = { runId: runIds.get(day) || prev.runId || null, posted: true };
    metaWrite(meta);
  }
  function saveView(saveResult, dayResult) {
    const saved = !!(saveResult && saveResult.ok === true);
    const ready = !!(dayResult && dayResult.state === "ready");
    const reason = (dayResult && dayResult.reason) || (saved ? "" : (saveResult && saveResult.reason)) || "";
    // Dec 5: the field showed but this player's finish has not landed: post again and re-read.
    if (ready) return { saved: saved, state: "ready", reason: "ok", retry: dayResult.ownMissing === true };
    if (saved && reason === "network") return { saved: true, state: "saved", reason: "network", retry: true };
    // Dec 5: a failed read ("unavailable", a timed-out or cancelled fetch, a busy server) is re-read on a
    // backoff whether or not the finish was saved. Too few players and an unset threshold stay quiet.
    const soft = /^(network|unavailable|rate_limited|db_unavailable|not_configured)$/;
    const again = soft.test(reason || "network") || (!saved && !!saveResult && saveResult.ok === false && soft.test(saveResult.reason || ""));
    return { saved: false, state: "quiet", reason: reason || "network", retry: again };
  }
  async function rawCall(op, session, scores) {
    const started = Date.now();
    const timerBox = { id: null };
    try {
      const c = cfg();
      const day = session && session.key;
      const runId = runIdFor(day);
      if (!runId || !validDay(day)) return { ok: false, error: "invalid" };
      const token = await within(started, () => tokenFor());
      if (!token) return { ok: false, error: "network" };
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      timerBox.id = setTimeout(() => { if (ctrl) ctrl.abort(); }, deadlineMs());
      const headers = { apikey: c.publishableKey, Authorization: "Bearer " + token, "Content-Type": "application/json" };
      const init = { method: "POST", headers: headers, body: JSON.stringify(op === "finish" ? { runId: runId, day: day, scores: scores } : { runId: runId, day: day }) };
      if (ctrl) init.signal = ctrl.signal;
      const res = await root.fetch(String(c.url).replace(/\/$/, "") + "/functions/v1/field-compare/" + op, init);
      const text = await res.text();
      let body = {};
      try { body = text ? JSON.parse(text) : {}; } catch (e) { body = {}; }
      return { ok: res.status === 200 && body.ok === true, error: body.error || "", idempotent: body.idempotent === true };
    } catch (e) {
      return { ok: false, error: "network" };
    } finally {
      if (timerBox.id) clearTimeout(timerBox.id);
    }
  }
  const fills = new Map();
  function backfillToday(session, today) {
    const why = blocked(session);
    if (why) return Promise.resolve({ ok: false, reason: why });
    if (!session || session.practice === true || !validDay(session.key) || session.key !== today) return Promise.resolve({ ok: false, reason: "not_today" });
    const scores = wireScores(session.scores);
    if (!scores) return Promise.resolve({ ok: false, reason: "scores" });
    const key = session.key;
    if (fills.has(key)) return fills.get(key);
    const job = (async () => {
      const meta = metaAll();
      const row = meta[key] && typeof meta[key] === "object" ? meta[key] : {};
      if (row.posted === true) return { ok: true, skipped: true };
      const runId = runIds.get(key) || row.runId || uuid();
      if (!runId) return { ok: false, reason: "id" };
      runIds.set(key, runId);
      meta[key] = { runId: runId, posted: false };
      metaWrite(meta);
      const started = await rawCall("start", session, null);
      if (!started.ok) return { ok: false, reason: started.error || "network" };
      const finished = await rawCall("finish", session, scores);
      if (finished.ok || finished.error === "player_day_exists") {
        const next = metaAll();
        next[key] = { runId: runId, posted: true };
        metaWrite(next);
        return { ok: true, idempotent: finished.idempotent === true || finished.error === "player_day_exists" };
      }
      return { ok: false, reason: finished.error || "network" };
    })();
    fills.set(key, job);
    job.then(() => { fills.delete(key); }, () => { fills.delete(key); });
    return job;
  }
  function watch(fn) {
    const run = () => { try { if (root.document && root.document.visibilityState === "hidden") return; fn(); } catch (e) {} };
    const onFocus = () => run();
    if (root.addEventListener) root.addEventListener("focus", onFocus);
    if (root.document && root.document.addEventListener) root.document.addEventListener("visibilitychange", onFocus);
    const id = setInterval(run, 300000);
    return function stop() {
      clearInterval(id);
      if (root.removeEventListener) root.removeEventListener("focus", onFocus);
      if (root.document && root.document.removeEventListener) root.document.removeEventListener("visibilitychange", onFocus);
    };
  }

  const warms = new Map();
  // Kick off backfill + the day read as soon as the name step ends (the completion overlay is still up),
  // so the Competition card can be ready on first look instead of waiting another 8s. Same promise is
  // reused if the results card starts its own load.
  function warm(session, today) {
    const why = blocked(session);
    if (why) return Promise.resolve({ saved: null, result: quiet(why) });
    if (!session || !validDay(session.key)) return Promise.resolve({ saved: null, result: quiet("invalid") });
    const key = session.key;
    if (warms.has(key)) return warms.get(key);
    const fc = (typeof window !== "undefined" && window.FieldCompare) ? window.FieldCompare : null;
    const doSave = (fc && fc.backfillToday) || backfillToday;
    const doDay = (fc && fc.dayFor) || dayFor;
    const job = (async () => {
      const saveJob = doSave(session, today || session.key);
      const dayJob = doDay(session);
      const saved = await saveJob;
      let result = await dayJob;
      if (saved && saved.ok && (softDay(result) || (result && result.ownMissing))) result = await doDay(session);
      return { saved: saved, result: result };
    })();
    warms.set(key, job);
    // Share only while in flight so a later Retry or watch re-read is not stuck on the first answer.
    job.then(() => { if (warms.get(key) === job) warms.delete(key); }, () => { if (warms.get(key) === job) warms.delete(key); });
    return job;
  }

  return {
    blocked: blocked,
    onPlay: onPlay,
    onFinish: onFinish,
    dayFor: dayFor,
    warm: warm,
    backfillToday: backfillToday,
    saveView: saveView,
    watch: watch,
    interpret: interpret,
    percentile: percentile,
    standing: standing,
    standingLabel: standingLabel,
    strictAbove: strictAbove,
    scoreBin: scoreBin,
    categoryBin: categoryBin,
    wireScores: wireScores,
    forget: forget,
    fieldStorage: fieldStorage,
    storagePrefix: STORAGE_PREFIX
  };
});
