/* Phase 0 social layer: privacy-safe usage counts (BCAnalytics) and no-account challenge links (BCChallenge).
   Everything here is fire-and-forget. Any failure (offline, blocked, storage off, in-app browser) returns quietly
   and the game plays exactly as before. Usage counts carry no ID: only {event, day, detail}, and the server keeps
   daily totals, never a row per player. */
(function (root, factory) {
  const api = factory(root);
  root.BCSocial = api; root.BCAnalytics = api.analytics; root.BCChallenge = api.challenge;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";
  // Crockford base32 (no I, L, O, U) so codes survive being read aloud or typed. 7 chars = 34 billion codes.
  const ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const CODE = /^[0-9A-HJKMNP-TV-Z]{7}$/;
  const DEMO = /^demo(?:-(win|lose|old|missing))?$/;
  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  const EVENTS = {
    finish: /^(solo|challenge)$/,
    share: /^(x|copy|sheet|sendback)$/,
    challenge_open: /^(today|past|missing)$/,
    challenge_finish: /^(win|lose|tie)$/,
    "return": /^(d1|d2_6|d7_29|d30p)$/
  };
  const cfg = () => root.BC_SOCIAL || {};
  function search() { try { return String((root.location && root.location.search) || ""); } catch (e) { return ""; } }

  // ---- storage that never throws (Safari private mode, cookies off, sandboxed in-app browsers) ----
  const mem = Object.create(null);
  function sget(area, k) {
    try { const s = root[area]; if (s) { const v = s.getItem(k); if (v != null) return v; } } catch (e) {}
    return (area + "|" + k) in mem ? mem[area + "|" + k] : null;
  }
  function sset(area, k, v) {
    mem[area + "|" + k] = String(v);
    try { const s = root[area]; if (s) s.setItem(k, String(v)); } catch (e) {}
  }
  function sdel(area, k) {
    delete mem[area + "|" + k];
    try { const s = root[area]; if (s) s.removeItem(k); } catch (e) {}
  }
  function jget(area, k) { try { const v = sget(area, k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }

  // ---- ?c= parsing ----
  function rawParam(s) {
    const m = /[?&]c=([^&#]*)/.exec(s == null ? search() : s);
    if (!m) return null;
    try { return decodeURIComponent(m[1].replace(/\+/g, " ")).trim(); } catch (e) { return null; }
  }
  // "ab3-x7k9q" -> "AB3X7K9" style normalising: case-insensitive, I/L read as 1, O as 0, dashes and spaces ignored.
  function parseCode(s) {
    const v = rawParam(s);
    if (!v || v.length > 24) return null;
    if (DEMO.test(v.toLowerCase())) return v.toLowerCase();
    const up = v.toUpperCase().replace(/[\s-]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0");
    return CODE.test(up) ? up : null;
  }
  function mockMode(s) {
    const q = s == null ? search() : s;
    if (/[?&]social=mock\b/.test(q)) return true;
    const c = parseCode(q);
    return !!(c && DEMO.test(c));
  }
  function randomCode() {
    const out = [];
    let bytes = null;
    try { if (root.crypto && root.crypto.getRandomValues) bytes = root.crypto.getRandomValues(new Uint8Array(7)); } catch (e) {}
    for (let i = 0; i < 7; i++) out.push(ALPHA[(bytes ? bytes[i] : Math.floor(Math.random() * 256)) % 32]);
    return out.join("");
  }

  // ---- validation shared by fetch, demo and compare ----
  function cleanScores(a) {
    if (!Array.isArray(a) || a.length !== 5) return null;
    const out = [];
    for (let i = 0; i < 5; i++) { const n = a[i]; if (typeof n !== "number" || !isFinite(n) || n < 0 || n > 1000 || Math.floor(n) !== n) return null; out.push(n); }
    return out;
  }
  function cleanName(n) {
    if (typeof n !== "string") return "";
    const t = n.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();
    return t.length >= 1 && t.length <= 24 ? t : "";
  }
  function cleanChallenge(b, code) {
    if (!b || typeof b !== "object") return null;
    const scores = cleanScores(b.scores);
    if (!scores || typeof b.day !== "string" || !DAY.test(b.day)) return null;
    const total = scores.reduce((x, y) => x + y, 0);
    return { code: code, day: b.day, name: cleanName(b.name), scores: scores, score: total };
  }

  // ---- demo challenges for previews: ?c=demo (Luke 3,850 today), demo-win (easy to beat), demo-lose (near perfect), demo-old (yesterday), demo-missing (not found) ----
  function prevDay(key) { const p = key.split("-").map(Number); const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1)); return d.toISOString().slice(0, 10); }
  function demoChallenge(code, todayKey) {
    const kind = (code.split("-")[1] || "");
    const day = kind === "old" ? prevDay(todayKey) : todayKey;
    const scores = kind === "win" ? [300, 250, 200, 300, 250] : kind === "lose" ? [965, 990, 960, 980, 995] : [820, 760, 700, 810, 760];
    return { code: code, day: day, name: "Luke", scores: scores, score: scores.reduce((a, b) => a + b, 0), demo: true };
  }

  // ---- network (simple CORS requests only: no custom headers, so no preflight) ----
  function endpoint() { const e = cfg().endpoint; return typeof e === "string" && /^https:\/\//.test(e) ? e.replace(/\/$/, "") : ""; }
  function timeoutFetch(url, init, ms) {
    if (typeof root.fetch !== "function") return Promise.reject(new Error("nofetch"));
    let ctrl = null; try { ctrl = typeof AbortController !== "undefined" ? new AbortController() : null; } catch (e) {}
    const t = setTimeout(() => { try { if (ctrl) ctrl.abort(); } catch (e) {} }, ms);
    return root.fetch(url, Object.assign({}, init, ctrl ? { signal: ctrl.signal } : {})).then(r => { clearTimeout(t); return r; }, e => { clearTimeout(t); throw e; });
  }

  // ================= analytics =================
  let blocked = false;
  const sent = []; // last few events, for previews and tests (mock mode never touches the network)
  function analyticsOn() { return !blocked && (cfg().ANALYTICS_ENABLED === true || mockMode()); }
  function beacon(body) {
    const url = endpoint(); if (!url) return false;
    try {
      if (root.navigator && typeof root.navigator.sendBeacon === "function") {
        const blob = typeof Blob !== "undefined" ? new Blob([body], { type: "text/plain" }) : body;
        if (root.navigator.sendBeacon(url + "/event", blob)) return true;
      }
    } catch (e) {}
    try {
      timeoutFetch(url + "/event", { method: "POST", body: body, headers: { "Content-Type": "text/plain" }, keepalive: true, credentials: "omit", mode: "cors" }, 4000).catch(() => {});
      return true;
    } catch (e) { return false; }
  }
  function track(event, day, detail) {
    try {
      if (!Object.prototype.hasOwnProperty.call(EVENTS, event) || typeof day !== "string" || !DAY.test(day)) return false;
      if (!analyticsOn()) return false;
      const d = typeof detail === "string" && EVENTS[event].test(detail) ? detail : "";
      const ev = { event: event, day: day, detail: d };
      sent.push(ev); if (sent.length > 50) sent.shift();
      if (mockMode()) { try { (root.__bcEvents = root.__bcEvents || []).push(ev); } catch (e) {} return true; }
      return beacon(JSON.stringify(ev));
    } catch (e) { return false; }
  }
  // Counted at most once per browser per day (and per key, e.g. a challenge code).
  function once(event, day, detail, key) {
    try {
      if (!analyticsOn()) return false;
      const k = "dg-ev:" + day + ":" + event + (key ? ":" + key : "");
      if (sget("localStorage", k)) return false;
      const ok = track(event, day, detail);
      if (ok) sset("localStorage", k, "1");
      return ok;
    } catch (e) { return false; }
  }
  function dayNum(key) { const p = key.split("-").map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); }
  function gapBucket(gap) { return gap <= 1 ? "d1" : gap <= 6 ? "d2_6" : gap <= 29 ? "d7_29" : "d30p"; }
  // "return" = this browser was here on an earlier day. Only the gap bucket is sent, never the dates themselves.
  function noteVisit(todayKey) {
    try {
      if (typeof todayKey !== "string" || !DAY.test(todayKey)) return null;
      const last = sget("localStorage", "dg-last-visit");
      let bucket = null;
      if (last && DAY.test(last) && last < todayKey) {
        bucket = gapBucket(dayNum(todayKey) - dayNum(last));
        once("return", todayKey, bucket);
      }
      if (!last || last < todayKey) sset("localStorage", "dg-last-visit", todayKey);
      prune(todayKey);
      return bucket;
    } catch (e) { return null; }
  }
  function prune(todayKey) {
    try {
      const s = root.localStorage; if (!s) return;
      const cut = dayNum(todayKey) - 14, drop = [];
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i), m = k && /^dg-(?:ev|chal-mine):(\d{4}-\d{2}-\d{2})/.exec(k);
        if (m && dayNum(m[1]) < cut) drop.push(k);
      }
      drop.forEach(k => s.removeItem(k));
    } catch (e) {}
  }

  // ================= challenge =================
  function challengeOn() { return cfg().CHALLENGE_ENABLED === true || mockMode(); }
  function siteUrl() { const u = cfg().siteUrl; return typeof u === "string" && /^https:\/\//.test(u) ? u : "https://dailydosetrivia.com/"; }
  function linkFor(code) { return code && (CODE.test(code) || DEMO.test(code)) ? siteUrl() + "?c=" + code : ""; }
  // A random per-browser challenge ID. Sent only when creating a link (dedupe + rate limit). Never returned by the server.
  function challengerId() {
    let id = sget("localStorage", "dg-challenger");
    if (!id || !/^[0-9a-f]{32}$/.test(id)) {
      let b = null; try { b = root.crypto.getRandomValues(new Uint8Array(16)); } catch (e) {}
      id = Array.from({ length: 16 }, (_, i) => ((b ? b[i] : Math.floor(Math.random() * 256)) + 256).toString(16).slice(1)).join("");
      sset("localStorage", "dg-challenger", id);
    }
    return id;
  }

  // The challenge this browser is answering. Session-scoped (sessionStorage, else memory) so it survives home -> game -> results.
  const ACTIVE = "dg-challenge";
  function active() { const c = jget("sessionStorage", ACTIVE); return c && cleanChallenge(c, c.code) ? Object.assign(cleanChallenge(c, c.code), { demo: !!c.demo, dismissed: !!c.dismissed }) : null; }
  function setActive(c) { if (c) sset("sessionStorage", ACTIVE, JSON.stringify(c)); else sdel("sessionStorage", ACTIVE); }
  function dismiss() { const c = active(); if (c) { c.dismissed = true; setActive(c); } }

  async function fetchChallenge(code, todayKey) {
    if (!code) return null;
    if (DEMO.test(code)) return code === "demo-missing" ? null : demoChallenge(code, todayKey);
    if (!challengeOn() || mockMode()) return null;
    const url = endpoint(); if (!url) return null;
    try {
      const res = await timeoutFetch(url + "/challenge?c=" + encodeURIComponent(code), { method: "GET", credentials: "omit", mode: "cors" }, 4000);
      if (!res || !res.ok) return null;
      const body = await res.json();
      return body && body.ok === true ? cleanChallenge(body, code) : null;
    } catch (e) { return null; }
  }
  // Reads ?c=, fetches it, remembers it for this tab. Resolves to the challenge or null. Never throws.
  async function load(todayKey) {
    try {
      const code = parseCode();
      if (!code) return active();
      const prev = active();
      if (prev && prev.code === code) return prev;
      const got = await fetchChallenge(code, todayKey);
      if (!got) { once("challenge_open", todayKey, "missing", code); return null; }
      setActive(got);
      once("challenge_open", todayKey, got.day === todayKey ? "today" : "past", code);
      return active();
    } catch (e) { return null; }
  }

  // This player's own challenge code for a finished day. One code per browser per day and score (cached).
  async function mine(day, scores, name) {
    try {
      const sc = cleanScores(scores);
      if (!sc || !DAY.test(day) || !challengeOn()) return null;
      const total = sc.reduce((a, b) => a + b, 0);
      const cached = jget("localStorage", "dg-chal-mine:" + day);
      if (cached && cached.total === total && typeof cached.code === "string" && CODE.test(cached.code)) return cached.code;
      let code = null;
      if (mockMode()) code = randomCode();
      else {
        const url = endpoint(); if (!url) return null;
        const body = JSON.stringify({ day: day, scores: sc, name: cleanName(name) || null, challenger: challengerId() });
        const res = await timeoutFetch(url + "/challenge", { method: "POST", body: body, headers: { "Content-Type": "text/plain" }, credentials: "omit", mode: "cors" }, 4000);
        if (!res || !res.ok) return null;
        const got = await res.json();
        code = got && got.ok === true && typeof got.code === "string" && CODE.test(got.code) ? got.code : null;
      }
      if (code) sset("localStorage", "dg-chal-mine:" + day, JSON.stringify({ code: code, total: total }));
      return code;
    } catch (e) { return null; }
  }

  // Head-to-head: per category and total. winner is "me", "them" or "tie".
  function compare(myScores, theirs) {
    const a = cleanScores(myScores), b = cleanScores(theirs && theirs.scores);
    if (!a || !b) return null;
    const rows = a.map((x, i) => ({ mine: x, theirs: b[i], win: x > b[i] ? "me" : x < b[i] ? "them" : "tie" }));
    const mt = a.reduce((x, y) => x + y, 0), tt = b.reduce((x, y) => x + y, 0);
    return { rows: rows, mine: mt, theirs: tt, margin: Math.abs(mt - tt), winner: mt > tt ? "me" : mt < tt ? "them" : "tie", catsWon: rows.filter(r => r.win === "me").length, catsLost: rows.filter(r => r.win === "them").length };
  }

  return {
    analytics: { track: track, once: once, noteVisit: noteVisit, gapBucket: gapBucket, enabled: analyticsOn, block(v) { blocked = v !== false; }, sent: sent, EVENTS: Object.keys(EVENTS) },
    challenge: { parseCode: parseCode, mockMode: mockMode, enabled: challengeOn, load: load, active: active, setActive: setActive, dismiss: dismiss, fetch: fetchChallenge, mine: mine, linkFor: linkFor, compare: compare, cleanName: cleanName, CODE: CODE, randomCode: randomCode }
  };
});
