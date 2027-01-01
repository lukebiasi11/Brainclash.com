(() => {
"use strict";
// GoatCounter events (cookie-free, aggregate). Sends only a fixed event name: never nicknames, scores or IDs.
// Silent when GoatCounter isn't loaded (previews, local copies, blockers) and never throws.
const GC_CATS = ["world-rush", "time-warp", "spotlight", "word-nerd", "think-fast"];
const GC_SKIP = /[?&](preview|tester|dgtest)(=|&|$)/.test(location.search);
// Devices flagged under 13 (DailyBoard flag "bc-board-eligible" = "no") and sticky testers ("bc-board-tester" = "1") send no events.
function gcOptedOut() { try { return localStorage.getItem("bc-board-eligible") === "no" || localStorage.getItem("bc-board-tester") === "1"; } catch (e) { return false; } }
function gcEvent(name, title) {
  try {
    if (GC_SKIP || typeof name !== "string" || !name || gcOptedOut()) return;
    const gc = window.goatcounter;
    if (!gc || typeof gc.count !== "function") return;
    gc.count({ path: name, title: typeof title === "string" && title ? title : name, event: true });
  } catch (e) {}
}
function gcDaily() { try { return !!session && !session.practice && !PREVIEW_KEY; } catch (e) { return false; } }
// Older browsers (Chrome < 86, Safari < 14) lack Element.replaceChildren, which some word games use.
if (typeof Element !== "undefined" && !Element.prototype.replaceChildren) Element.prototype.replaceChildren = function (...nodes) { while (this.firstChild) this.removeChild(this.firstChild); if (nodes.length) this.append(...nodes); };
// ======================= SETTINGS YOU MAY CHANGE =======================
// RESET_TIMEZONE: the ONE time zone where everyone's Gauntlet resets at midnight.
// Any IANA zone name works ("America/New_York", "UTC", ...). Daylight saving is
// handled automatically. Changing it mid-season shifts the day boundary once.
const RESET_TIMEZONE = "America/New_York";
// LAUNCH_DATE: day #1 of the game, in the reset zone. Used for "Gauntlet #N" in share text.
const LAUNCH_DATE = "2026-10-23";
// ======================================================================
const I18N = window.BC_I18N || { LANG: "en", t: s => s, toggleVisible: () => false }, tr = I18N.t, LANG = I18N.LANG;
const privacyLink = document.querySelector("a[data-privacy]");
if (privacyLink) privacyLink.textContent = tr("Privacy");
if (LANG === "es") { // static footer text is English in index.html; Spanish mode swaps it (English mode untouched)
  document.querySelectorAll(".site-footer > span").forEach(n => { if (!n.querySelector("a")) n.textContent = tr(n.textContent.trim()); });
}
if (LANG === "es") document.documentElement.lang = "es";
if (window.Answers && Answers.setLang) Answers.setLang(LANG); // nov3f: es dot-thousands in typed numbers
const C = window.CONTENT;
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const CATS = [
  { id: "world", img: "cat-world", name: "World Rush", icon: "🌎", sub: "Geography", desc: "2 map pins + 1 geography question" },
  { id: "history", img: "cat-history", name: "Time Warp", icon: "📜", sub: "History", desc: "2 timelines · drag cards into order" },
  { id: "sports", img: "cat-sports", name: "Spotlight", icon: "🏆", sub: "Famous faces", desc: "3 questions · easy → hard" },
  { id: "word", img: "cat-word", name: "Word Nerd", icon: "📝", sub: "Word games", desc: "" },
  { id: "think", img: "cat-brain", name: "Brain Teaser", icon: "🧠", sub: "Logic", desc: "2 brain-benders · one shot each" }
];
if (LANG === "es") CATS.forEach(c => { c.name = tr(c.name); c.sub = tr(c.sub); c.desc = tr(c.desc); });
function isBrainTeaserDay(key) {
  if (key && window.EagleEye && typeof EagleEye.on === "function") return !!EagleEye.on(key);
  return key === "2026-11-26" || key === "2026-11-27" || key === "2026-11-28";
}
function memoryMatchDay(key) {
  if (key && window.MemoryMatch && typeof MemoryMatch.on === "function") return !!MemoryMatch.on(key);
  return key === "2026-12-01";
}
// Think Fast riddle days (think-riddle.js): slot 5 is one riddle, then the day's interactive game (Memory Match for now).
// The slot stays 1,000: the riddle's share comes from window.THINK_RIDDLES[day].pts (default 250), the game gets the rest.
function reactionTapDay(key) {
  return !!(key && window.ReactionTap && typeof ReactionTap.on === "function" && ReactionTap.on(key));
}
// Dec 11: ... and with the Brain Teaser (Path Recall only, 750; Track the Dot removed for Dec 11).
function eagleDay(key) {
  // Tuesday 2026-12-22 is Crowd Guess, so Track the Dot stays off that day.
  if (key === "2026-12-22") return false;
  // Wednesday 2026-12-23 is Rule Breaker, so Track the Dot stays off that day.
  if (key === "2026-12-23") return false;
  // Wednesday 2026-12-30 is Rule Breaker alone, so Path Recall stays off that day.
  if (key === "2026-12-30") return false;
  // Thursday 2026-12-31 is Memory Match alone, so Path Recall stays off that day.
  if (key === "2026-12-31") return false;
  return !!(key && window.EagleEye && typeof EagleEye.on === "function" && EagleEye.on(key));
}
// Dec 10: a riddle day can pair with Reaction Tap as well as Memory Match.
function cityStreetDay(key) {
  return !!(key && window.CityStreet && typeof CityStreet.on === "function" && CityStreet.on(key));
}
function riddleDay(key) {
  return !!(key && window.ThinkRiddle && typeof ThinkRiddle.on === "function" && ThinkRiddle.on(key) && (memoryMatchDay(key) || reactionTapDay(key) || eagleDay(key) || sliceItDay(key) || cityStreetDay(key) || crowdGuessDay(key) || (ruleBreakerDay(key) && !ruleBreakerAloneDay(key))));
}
// Rule Breaker (2026-12-16): the part-2 game after the riddle. Other days never match.
function ruleBreakerDay(key) {
  return !!(key && window.RuleBreaker && typeof RuleBreaker.on === "function" && RuleBreaker.on(key));
}
// Dec 16 and Dec 30: Rule Breaker alone, five rounds, 1,000 points, no riddle and no guesstimate.
function ruleBreakerAloneDay(key) {
  if (!ruleBreakerDay(key)) return false;
  const plan = RuleBreaker.plan(key, "en");
  return !!(plan && plan.slot1 === 1000 && plan.slot2 === 0 && plan.rounds && plan.rounds.length === 5);
}
// Slice It (2026-12-20 draft): the part-2 game after the map riddle. Other days never match.
function sliceItDay(key) {
  return !!(key && window.SliceIt && typeof SliceIt.on === "function" && SliceIt.on(key));
}
// Crowd Guess (Tuesday 2026-12-22 preview): the part-2 game after the stairs riddle. Other days never match.
function crowdGuessDay(key) {
  return !!(key && window.CrowdGuess && typeof CrowdGuess.on === "function" && CrowdGuess.on(key));
}
// English name of the game that follows the riddle (pass through tr() to show it).
function riddleGameName(key) { return sliceItDay(key) ? "Slice It" : crowdGuessDay(key) ? "Crowd Guess" : ruleBreakerDay(key) ? "Rule Breaker" : memoryMatchDay(key) ? "Memory Match" : reactionTapDay(key) ? "Reaction Tap" : cityStreetDay(key) ? "City Street" : "Brain Teaser"; }
function thinkCatName(key) {
  if (riddleDay(key)) return "Think Fast";
  if (key === "2026-12-25" || key === "2026-12-26" || key === "2026-12-27" || key === "2026-12-28" || key === "2026-12-29" || key === "2026-12-30" || key === "2026-12-31" || key === "2027-01-01" || key === "2027-01-02") return "Think Fast";
  if (memoryMatchDay(key)) return "Memory Match";
  if (cityStreetDay(key) && !riddleDay(key)) return "City Street";
  if (key && window.ReactionTap && typeof ReactionTap.on === "function" && ReactionTap.on(key)) return "Reaction Tap";
  return isBrainTeaserDay(key) ? "Brain Teaser" : "Think Fast";
}
function catsFor(key) {
  const list = CATS.map(c => Object.assign({}, c));
  if (list[4]) {
    // The label belongs to that stored day. A later slot-5 name must not rename it.
    list[4].name = tr(thinkCatName(key));
    if (riddleDay(key)) list[4].desc = tr(part1Name(key) + " + " + riddleGameName(key));
    else if (memoryMatchDay(key)) list[4].desc = tr("8 pairs · 60 seconds");
    else if (key && window.CityStreet && typeof CityStreet.on === "function" && CityStreet.on(key)) list[4].desc = tr("8 differences · 45 seconds");
    else if (key && window.ReactionTap && typeof ReactionTap.on === "function" && ReactionTap.on(key)) list[4].desc = tr("3 rounds · tap before they vanish");
  }
  return list;
}
const WORD_GAMES = [
  { id: "flip", name: "Unscramble", sub: "Unscramble 6 words from hints · 60s" },
  { id: "bridge", name: "Word Bridge", sub: "Finish the first word, start the second · 75s" },
  { id: "conn", name: "Clusters", sub: "Find 3 groups of 3 · 90s" },
  { id: "odd", name: "Imposter", sub: "Spot the word that doesn't fit · 60s" },
  { id: "anag", name: "Anagram Rush", sub: "Make words from 6 letters · 60s" }
];
if (LANG === "es") WORD_GAMES.forEach(w => { w.name = tr(w.name); w.sub = tr(w.sub); });
// Placeholder timers for categories whose time limits are not yet locked.
const THINK_SECS = 45;   // Luke, Oct 26: every Think Fast puzzle (all 6 types) gets 45 s — the single source for timer + copy
const TBD = { pin: 45, mc: 20, think: THINK_SECS };

// Optional icon hook: uses assets/icons.js when loaded + key given, else the emoji text.
const ic = (emoji, key, cls) => (key && window.icon) ? window.icon(key, emoji, cls) : emoji;
// Swaps the first flag emoji in a question for its SVG (if an img key is given).
// Deterministic shuffle: same day key + question => same order for everyone.
function seededOrder(n, seed) {
  let x = 2166136261; for (const ch of String(seed)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { x = Math.imul(x ^ (x >>> 15), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  const o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
const qText = q => Array.isArray(q) ? q.map(x => typeof x === "string" ? x : "").join("") : String(q);
// Nov 3i: flag MCs have no emoji in q (385dba7: emoji/alt read the answer aloud), so show the img with a neutral alt.
const withFlag = (text, key) => { if (!key || !window.icon) return text; const m = text.match(/\p{RI}\p{RI}/u); if (!m) { if (!/^flag-/.test(key)) return text; const f = ic("🏳️", key, "inline-flag"); if (f.alt != null) f.alt = tr("Flag"); return [text, " ", f]; } const i = m.index; return [text.slice(0, i), ic(m[0], key, "inline-flag"), text.slice(i + m[0].length)]; };
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
const fmt = n => Math.round(n).toLocaleString();
const norm = s => s.toLowerCase().replace(/[^a-z0-9$./ ]/g, "").replace(/\s+/g, " ").trim();
function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Reorder unused letter tiles only. Placed/typed letters stay in their slots.
// Never returns the same free-tile order when another order is possible.
function shuffleFreeTiles(letters, built, rnd) {
  rnd = rnd || Math.random;
  letters = letters.slice();
  const taken = {};
  (built || []).forEach(i => { taken[i] = true; });
  const free = [];
  for (let i = 0; i < letters.length; i++) if (!taken[i]) free.push(i);
  if (free.length < 2) return letters;
  const before = free.map(i => letters[i]);
  for (let t = 0; t < 24; t++) {
    const vals = shuffle(before, rnd);
    let same = true;
    for (let k = 0; k < free.length; k++) if (vals[k] !== before[k]) { same = false; break; }
    if (!same) {
      const next = letters.slice();
      free.forEach((i, k) => { next[i] = vals[k]; });
      return next;
    }
  }
  return letters;
}
window.BCShuffle = { free: shuffleFreeTiles };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- day / storage ----------
// ---- Daily clock (all day logic goes through here; never the device's own zone) ----
let clockSkew = 0; // ms added to Date.now() if the device clock is found to be running ahead
const now = () => Date.now() + clockSkew;
const TZF = new Intl.DateTimeFormat("en-US", { timeZone: RESET_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
function zoneParts(ms) { const p = {}; for (const x of TZF.formatToParts(new Date(ms))) p[x.type] = +x.value; if (p.hour === 24) p.hour = 0; return p; }
function keyOf(day) { return new Date(day * 864e5).toISOString().slice(0, 10); }
function dayOfKey(k) { return Math.floor(Date.parse(k + "T00:00:00Z") / 864e5); }
function zoneDay(ms) { const p = zoneParts(ms); return Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 864e5); }
// Anti-clock-tamper (best effort): never go back to a day older than the newest one seen.
function dayIndex() {
  const seen = store.get("dg-maxday", 0), d = Math.max(seen, zoneDay(now()));
  if (d > seen) store.set("dg-maxday", d);
  return d;
}
function todayKey() { return keyOf(dayIndex()); }
// ms until the next midnight in RESET_TIMEZONE (correct on DST change days).
function msToReset() {
  const t = now(), offAt = ms => { const p = zoneParts(ms); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
  const nextMidLocal = (zoneDay(t) + 1) * 864e5; // next zone midnight, written as if it were UTC
  let m = nextMidLocal - offAt(t); m = nextMidLocal - offAt(m);
  return Math.max(0, m - t);
}
// ---- Same game for everyone: trusted time + fresh build (one request) ----
// GET this page with no-store and a unique query, so no browser, in-app WebView or CDN copy can answer.
// 1) The HTTP Date header fixes a device clock that is off by more than 10 min in EITHER direction
//    (a slow clock used to get an older day's game; a day reached by a fast clock is undone).
// 2) The script ?v= keys in that fresh HTML are compared with the ones this tab actually runs. If they
//    differ, this tab is an old build (restored tab, cached in-app browser, stale HTML) whose content.js
//    may not have today's DAY_OVERRIDES, which falls back to the old rotation. It reloads once onto the
//    fresh build before a daily run starts (never mid-category). Silently ignored offline / on file://.
const FRESH_PARAM = "_fresh";
function buildKeys(html) {
  const out = {};
  String(html || "").replace(/<script\b[^>]*\bsrc=["']([^"'?#]+)\?v=([^"'&#]+)["']/gi, (m, f, v) => { out[f.replace(/^\.?\//, "")] = v; return m; });
  return out;
}
function staleBuild(fresh, mine) {
  const names = Object.keys(fresh || {});
  if (!names.length || !mine || !Object.keys(mine).length) return false;
  return names.some(n => mine[n] !== fresh[n]);
}
function keysSig(keys) {
  let x = 2166136261; const str = Object.keys(keys).sort().map(k => k + "=" + keys[k]).join("&");
  for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); }
  return (x >>> 0).toString(36);
}
function myBuildKeys() { return buildKeys(Array.from(document.scripts || []).map(el => el.outerHTML).join("\n")); }
// A fresh-build reload already tried in this tab (URL param, also kept in sessionStorage) is never repeated.
const triedFresh = (() => {
  let tried = null;
  try {
    const u = new URL(location.href); tried = u.searchParams.get(FRESH_PARAM);
    if (tried) {
      sessionStorage.setItem("dg-fresh-tried:" + tried, "1");
      u.searchParams.delete(FRESH_PARAM); window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
    }
  } catch (e) {}
  return tried;
})();
let staleTarget = null, serverCheck = null, serverCheckAt = 0;
function moveToFreshBuild() {
  if (!staleTarget || window.BC_NO_BOOT || playingNow()) return false;
  if (triedFresh === staleTarget) return false;
  try { if (sessionStorage.getItem("dg-fresh-tried:" + staleTarget)) return false; } catch (e) {}
  try { const u = new URL(location.href); u.searchParams.set(FRESH_PARAM, staleTarget); clearScreenTimers(); location.replace(u.toString()); return true; } catch (e) { return false; }
}
function syncClock() {
  if (!/^https?:/.test(location.protocol)) return Promise.resolve();
  if (serverCheck && Date.now() - serverCheckAt < 60e3) return serverCheck;
  serverCheckAt = Date.now();
  const u = new URL(location.href); u.search = "?_t=" + Date.now().toString(36); u.hash = "";
  serverCheck = fetch(u.toString(), { cache: "no-store", credentials: "same-origin" }).then(r => {
    const srv = Date.parse(r.headers.get("Date"));
    if (srv) {
      const before = dayIndex(), off = Date.now() - srv;
      clockSkew = Math.abs(off) > 10 * 60e3 ? -off : 0;
      const real = zoneDay(now()); if (store.get("dg-maxday", 0) > real) store.set("dg-maxday", real); // undo a day reached by a fast clock
      if (dayIndex() !== before && !window.BC_NO_BOOT && (!session || (!session.practice && !session.scores.length && session.inProgress == null && !playingNow()))) { session = null; home(); }
    }
    return r.ok ? r.text() : "";
  }).then(html => {
    const fresh = buildKeys(html);
    if (staleBuild(fresh, myBuildKeys())) { staleTarget = keysSig(fresh); if (!session || !playingNow()) moveToFreshBuild(); }
  }).catch(() => {});
  return serverCheck;
}
// Start waits (at most 2.5 s) for that check, so a daily run never begins on the wrong day or an old build.
function afterServerCheck(fn) {
  const p = serverCheck || Promise.resolve();
  let done = false; const once = () => { if (!done) { done = true; fn(); } };
  p.then(once, once); setTimeout(once, 2500);
}
const gameNumber = day => day - dayOfKey(LAUNCH_DATE) + 1;
const pick = (arr, i) => (Array.isArray(arr) && arr.length ? arr[((i % arr.length) + arr.length) % arr.length] : (console.error("Empty content list"), undefined));
const store = {
  get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let session = null;
let onKey = null; // per-screen physical keyboard handler
let timers = new Set(), cdInterval = null;
var rvRelease = null; // MVP clue screen: undoes its visual-viewport pinning when any other screen replaces it
function clearScreenTimers() { timers.forEach(t => t.stop()); timers.clear(); clearInterval(cdInterval); cdInterval = null; if (rvRelease) rvRelease(); }
// New York day these scripts were loaded for. A tab left open past midnight still
// has that day's content.js and eagle-eye.js in memory until location.reload().
// Admin (BC_NO_BOOT) does not stamp a day or reload.
const PAGE_DAY_KEY = window.BC_NO_BOOT ? null : todayKey();
const DAY_RELOAD_PREFIX = "dg-day-reload:";
function playingNow() {
  if (document.body && document.body.classList.contains("in-game")) return true;
  return !!(session && session.inProgress != null);
}
function idleDayScreen() {
  if (playingNow()) return false;
  if ($("#countdown")) return true; // home
  if ($(".final")) return true; // results
  return false;
}
// sessionStorage only. Saved dg- scores, stats, and streaks are not read or written.
function claimDayReload() {
  const key = todayKey();
  if (!key || PAGE_DAY_KEY == null || key === PAGE_DAY_KEY) return false;
  if (!location || typeof location.reload !== "function") return false;
  const marker = DAY_RELOAD_PREFIX + key;
  try {
    if (sessionStorage.getItem(marker)) return false;
    sessionStorage.setItem(marker, "1");
  } catch (e) {
    return false;
  }
  clearScreenTimers();
  location.reload();
  return true;
}
// Home and results only. A category still on screen keeps the scripts it started with.
function reloadIfNewDayIdle() {
  if (!idleDayScreen()) return false;
  return claimDayReload();
}
window.addEventListener("pageshow", e => { if (e && e.persisted) reloadIfNewDayIdle() || syncClock(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reloadIfNewDayIdle() || syncClock(); });
// Coming back online re-runs the trusted-time / fresh-build check that failed while offline.
window.addEventListener("online", () => { serverCheck = null; serverCheckAt = 0; reloadIfNewDayIdle() || syncClock(); });
window.addEventListener("beforeunload", e => { if (session && session.inProgress != null) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("keydown", e => {
  if (!onKey || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.matches && e.target.matches("input,textarea")) return;
  if (onKey(e) !== false) { if (/^[a-z]$/i.test(e.key) || ["Backspace", "Enter", " "].includes(e.key)) e.preventDefault(); }
});
// Tall portrait map cards (e.g. 390x844): let the globe slightly overfill the width instead of leaving dead space above/below.
function globeBase(W, H) { return Math.max(20, H > W * 1.3 ? Math.min(W * 0.56, H / 2 - 8) : Math.min(W, H) / 2 - 8); }
window.globeBase = globeBase;
// The figure on screen is the committed score. A count-up used to leave 804 on a
// perfect 1,000 card and 3,591 on a 3,700 total when the frame was read mid-way.
function countUp(el, to, ms = 900, onDone) {
  const n = Math.round(Number(to));
  const v = Number.isFinite(n) ? n : 0;
  if (el && el.setAttribute) el.setAttribute("data-score", String(v));
  const skip = !ms || prefersReduce() || window.BC_NO_BOOT;
  let finished = false;
  const done = () => { if (finished) return; finished = true; if (el) el.textContent = fmt(v); if (onDone) onDone(); };
  if (!el) { if (onDone) onDone(); return 0; }
  if (skip) { done(); return 0; }
  const t0 = performance.now();
  const step = t => {
    if (finished) return;
    const k = Math.min(1, (t - t0) / ms);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(v * eased));
    if (k < 1) requestAnimationFrame(step);
    else done();
  };
  el.textContent = fmt(0);
  requestAnimationFrame(step);
  // If animation frames stall (starved or paused WebView, very slow phone), the exact score still lands on time.
  setTimeout(done, ms + 400);
  return ms;
}
function burst(x, y, n = 18) {
  const cols = ["#E8582A", "#F2C230", "#FFF6E8", "#1F2C7A"];
  for (let i = 0; i < n; i++) {
    const p = h("i", { class: "spark" }); const a = Math.random() * 6.28, d = 40 + Math.random() * 70;
    p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.append(p); setTimeout(() => p.remove(), 700);
  }
} // {day, practice, scores:[], details:[]}

// Loads today's saved run. If the page was closed mid-category, that category is
// locked in at whatever was earned so far (no replays).
function loadToday() {
  const s = store.get("dg-" + todayKey());
  // An unfinished run started on different content for this day (old build / fallback) restarts on today's
  // real game. Finished runs are never touched; runs saved before signatures existed resume as before.
  if (s && s.sig && Array.isArray(s.scores) && s.scores.length < 5 && s.sig !== daySig(s.key)) {
    try { localStorage.removeItem("dg-" + s.key); } catch (e) {}
    try { localStorage.removeItem("dg-review:daily:" + s.key); } catch (e) {}
    return null;
  }
  if (s && s.inProgress != null) {
    if (s.inProgress === s.scores.length && s.scores.length < 5) { s.scores.push(Math.round(Math.max(0, Math.min(1000, s.partialCat === s.inProgress ? s.partial || 0 : 0)))); s.details.push("left mid-category");
      try { if (!s.practice) { const gi = s.scores.length; gcEvent("category_finish/" + gi + "-" + (GC_CATS[gi - 1] || "slot" + gi)); if (gi >= 5) gcEvent("game_finish"); } } catch (e) {}
      const c = catsFor(s.key)[s.scores.length - 1]; toast(tr("{0} was locked in at {1} pts — you left mid-round, so it can't be replayed.", c ? c.name : tr("That category"), fmt(s.scores[s.scores.length - 1]))); }
    delete s.inProgress; delete s.partial; delete s.partialCat; store.set("dg-" + s.key, s);
  }
  return s;
}
function toast(text) {
  const show = () => { const t = h("div", { class: "toast", role: "status" }, text); document.body.append(t); setTimeout(() => t.classList.add("out"), 4200); setTimeout(() => t.remove(), 4700); };
  document.body ? setTimeout(show, 0) : addEventListener("DOMContentLoaded", show);
}
// THE single place that turns a day key into that day's content. To move to a
// backend later, replace the body with a fetch (and make callers await it).
// ===== Append-safe rotation (see SPEC.md "Rotation & how to add content") =====
// FROZEN is the exact schedule for Oct 23 – Oct 31 2026 as played, then the week-2 pack Nov 1 – Nov 14, as content-list indexes.
// Daily lists (worldRush/history/sports/thinkFast) use one unit per day (u = epoch day);
// word-game lists use one unit per 5-day format cycle (u = floor(day / 5)), because each
// word format comes up once every 5 days. idx[k] is the entry shown for unit u0 + k.
// After the frozen window, each list plays its NOT-yet-scheduled entries in content order,
// so appending entries to the end of a list never moves any already-scheduled date.
// Only once every entry has been used does it wrap (and then it repeats in content order).
// Rule for content: never delete or reorder entries; fix one in place or append new ones.
const FROZEN = {
  // k 0-8 = Oct 23-31 (as played). k 9-22 = Nov 1-14 2026 (NY): week-2 / easier pack (Luke, Oct 31).
  worldRush: { u0: 20749, idx: [13,14,15,16,17,0,1,2,3, 32,33,34,35,36,37,38, 39,40,41,42,43,44,45] },
  history: { u0: 20749, idx: [13,14,15,16,17,0,1,2,3, 32,33,34,35,36,37,38,39,40,41,42,43,44,45] },
  sports: { u0: 20749, idx: [13,14,15,16,17,0,1,2,3, 32,33,34,35,36,37,38,39,40,41,42,43,44,45] },
  thinkFast: { u0: 20749, idx: [3,4,5,6,7,0,1,2,8, 41,42,43,44,45,46,47, 19,20,21,22,23,24,25] },
  // Word units (u = floor(day/5)): k2 = Oct 29-Nov 2 (flip/bridge/conn already played Oct 29-31; odd Nov 1, anag Nov 2).
  wordFlip: { u0: 4149, idx: [0,1,2,9,10,5] },
  wordBridge: { u0: 4149, idx: [0,1,2,9,10,5] },
  connections: { u0: 4149, idx: [0,1,2,9,10,5] },
  oddOneOut: { u0: 4149, idx: [0,1,9,10,5] },
  anagram: { u0: 4149, idx: [2,3,7,8,9] }
};
// Indexes named by DAY_OVERRIDES are already scheduled. They stay out of the fresh queue and the wrap
// so appending a pinned day does not move any other date.
function pinnedIdx(name) {
  const out = new Set();
  const all = typeof window !== "undefined" && window.DAY_OVERRIDES;
  if (!all) return out;
  for (const spec of Object.values(all)) {
    if (!spec || typeof spec !== "object") continue;
    const idx = spec[name] != null ? spec[name] : (name === "anagram" ? spec.anagrams : undefined);
    if (Number.isInteger(idx)) out.add(idx);
  }
  return out;
}
function schedIdx(name, len, u) {
  const f = FROZEN[name];
  if (!f || !len) return null;
  const pinned = pinnedIdx(name);
  const pool = [];
  for (let i = 0; i < len; i++) if (!pinned.has(i)) pool.push(i);
  const n = pool.length || len;
  const at = j => pool[((j % n) + n) % n];
  if (u < f.u0) return at(u);            // pre-launch (practice fallback): legacy
  const k = u - f.u0;
  if (k < f.idx.length) return f.idx[k] < len && !pinned.has(f.idx[k]) ? f.idx[k] : at(k);
  const used = new Set(f.idx);
  const fresh = pool.filter(i => !used.has(i));
  const j = k - f.idx.length;
  return j < fresh.length ? fresh[j] : at(j - fresh.length);
}
// Past-date stability (SPEC): word unit 4151 spans Oct 29 – Nov 2. The Nov 1 remap changed that unit's
// oddOneOut/anagram, so days before Nov 1 (20758) keep the as-played indexes (oo 2, an 4).
const PAST_PIN = { oddOneOut: { u: 4151, before: 20758, idx: 2 }, anagram: { u: 4151, before: 20758, idx: 4 } };
const sched = (name, arr, u, day) => { if (!Array.isArray(arr) || !arr.length) return pick(arr, u);
  const p = PAST_PIN[name]; if (p && day != null && u === p.u && day < p.before && p.idx < arr.length) return arr[p.idx];
  return arr[schedIdx(name, arr.length, u)]; };
// nov2es: Spanish content. Indexes are always chosen from the ENGLISH lists (rotation identical in both languages);
// in es mode the item at that index is swapped for CONTENT_ES[name][idx], merged per question/field: null or missing -> English.
// wordBridge and anagram always stay English.
const ES_OK = new Set(["worldRush", "history", "sports", "wordFlip", "connections", "oddOneOut", "thinkFast"]);
function esMerge(en, es) {
  if (es == null) return en;
  if (Array.isArray(en) && Array.isArray(es)) {
    // Index holes stay English (a null emoji or year). Extra Spanish spellings on
    // typed-answer lists are kept: those lists are supersets of the English ones.
    const merged = en.map((x, i) => esMerge(x, i < es.length ? es[i] : null));
    for (let i = en.length; i < es.length; i++) merged.push(esMerge(undefined, es[i]));
    return merged;
  }
  if (en && typeof en === "object" && !Array.isArray(en) && typeof es === "object" && !Array.isArray(es)) {
    const o = { ...en }; for (const k of Object.keys(es)) o[k] = esMerge(en[k], es[k]); return o; }
  return es;
}
function esLocalize(set) {
  const E = window.CONTENT_ES; if (typeof LANG === "undefined" || LANG !== "es" || !E) return set;
  for (const name of ES_OK) { const en = set[name], list = C[name], i = Array.isArray(list) ? list.indexOf(en) : -1;
    // Current-format fallback items (fallback-day.js) carry their Spanish on a hidden __es overlay instead of a CONTENT_ES slot.
    if (en && typeof en === "object" && en.__es != null) { set[name] = esMerge(en, en.__es); continue; }
    if (i >= 0 && Array.isArray(E[name]) && E[name][i] != null) set[name] = esMerge(en, E[name][i]); }
  return set;
}
function getDailySet(dayKey) { return esLocalize(baseDailySet(dayKey)); }
// Identity of a day's game (list index per category, word format, slot 5). Language-independent, and an
// in-place typo fix keeps it. A saved in-progress run whose identity differs was started on other content.
function daySig(dayKey) {
  const s = baseDailySet(dayKey), parts = [];
  for (const k of ["worldRush", "history", "sports", "wordFlip", "wordBridge", "connections", "oddOneOut", "anagram", "thinkFast"]) {
    const list = k === "anagram" ? window.ANAGRAM_SETS : C[k];
    parts.push(k + ":" + (s[k] && s[k].__rid ? s[k].__rid : Array.isArray(list) ? list.indexOf(s[k]) : -1));
  }
  parts.push("wg:" + (s.wordGame && s.wordGame.id), "t5:" + thinkCatName(dayKey));
  return keysSig({ s: parts.join("|") });
}
function baseDailySet(dayKey) {
  const d = dayOfKey(dayKey), w = Math.floor(d / WORD_GAMES.length);
  const set = { day: d, worldRush: sched("worldRush", C.worldRush, d), history: sched("history", C.history, d), sports: sched("sports", C.sports, d),
    // Word formats rotate daily (period 5); each format's list advances once per 5-day cycle: w = floor(day / 5).
    wordGame: pick(WORD_GAMES, d), wordFlip: sched("wordFlip", C.wordFlip, w), wordBridge: sched("wordBridge", C.wordBridge, w),
    connections: sched("connections", C.connections, w), oddOneOut: sched("oddOneOut", C.oddOneOut, w, d),
    anagram: sched("anagram", window.ANAGRAM_SETS, w, d), thinkFast: sched("thinkFast", C.thinkFast, d) };
  // A date can pin one category to a list index. Every other date keeps the frozen schedule.
  const spec = typeof window !== "undefined" && window.DAY_OVERRIDES && window.DAY_OVERRIDES[dayKey];
  if (spec && typeof spec === "object") {
    for (const name of Object.keys(spec)) {
      const key = name === "anagrams" ? "anagram" : name;
      const list = key === "anagram" ? window.ANAGRAM_SETS : (window.CONTENT && window.CONTENT[key]);
      const idx = spec[name];
      if (Array.isArray(list) && Number.isInteger(idx) && idx >= 0 && idx < list.length) set[key] = list[idx];
    }
  }
  // Brain Clash never falls back to the old rotation / pool (Luke, Dec 13 and 14): from 2026-12-16 every category a date does not pin is
  // rebuilt here in the current format from the reserve bank, or from the oldest archived current-format days (fallback-day.js).
  if (window.FallbackDay && typeof FallbackDay.apply === "function") FallbackDay.apply(dayKey, set, { override: spec, gameId: set.wordGame && set.wordGame.id });
  // Unapproved Monday 2026-12-21 draft. Live play never takes this path: only ?preview=2026-12-21, or admin.html.
  applyDraftDec21(dayKey, set);
  // Tuesday 2026-12-22 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-22 and admin.html.
  applyDraftDec22(dayKey, set);
  // Wednesday 2026-12-23 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-23 and admin.html.
  applyDraftDec23(dayKey, set);
  // Thursday 2026-12-24 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-24 and admin.html.
  applyDraftDec24(dayKey, set);
  // Friday 2026-12-25 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-25 and admin.html.
  applyDraftDec25(dayKey, set);
  // Saturday 2026-12-26 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-26 and admin.html.
  applyDraftDec26(dayKey, set);
  // Sunday 2026-12-27 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-27 and admin.html.
  applyDraftDec27(dayKey, set);
  // Monday 2026-12-28 draft. Live play reads the pinned set. ?preview=2026-12-28 and admin.html overlay the same draft.
  applyDraftDec28(dayKey, set);
  // Tuesday 2026-12-29 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-29 and admin.html.
  applyDraftDec29(dayKey, set);
  // Wednesday 2026-12-30 is pinned. The draft overlay still matches the locked set on ?preview=2026-12-30 and admin.html.
  applyDraftDec30(dayKey, set);
  // Thursday 2026-12-31 draft. Live play reads the pinned set. ?preview=2026-12-31 and admin.html overlay the same draft.
  applyDraftDec31(dayKey, set);
  // Friday 2027-01-01 draft. Live play reads the pinned set. ?preview=2027-01-01 and admin.html overlay the same draft.
  applyDraftJan01(dayKey, set);
  // Saturday 2027-01-02 draft. Live play reads the pinned set. ?preview=2027-01-02 and admin.html overlay the same draft.
  applyDraftJan02(dayKey, set);
  return set;
}
function draftDec21On(dayKey) {
  if (dayKey !== "2026-12-21" || typeof window === "undefined" || !window.DRAFT_DEC21) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-21\b/.test(search) || /admin\.html$/i.test(path);
}
function stampDraft(en, es, day) {
  const o = JSON.parse(JSON.stringify(en));
  if (es != null) Object.defineProperty(o, "__es", { value: JSON.parse(JSON.stringify(es)), enumerable: false });
  Object.defineProperty(o, "__draft", { value: day || "2026-12-21", enumerable: false });
  return o;
}
function applyDraftDec21(dayKey, set) {
  if (!draftDec21On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC21;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush);
  set.history = stampDraft(D.en.history, D.es.history);
  set.sports = stampDraft(D.en.sports, D.es.sports);
  set.oddOneOut = stampDraft(D.en.oddOneOut, D.es.oddOneOut);
  return set;
}
function draftDec22On(dayKey) {
  if (dayKey !== "2026-12-22" || typeof window === "undefined" || !window.DRAFT_DEC22) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-22\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec22(dayKey, set) {
  if (!draftDec22On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC22;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-22");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-22");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-22");
  set.anagram = stampDraft(D.en.anagram, null, "2026-12-22");
  return set;
}
function draftDec23On(dayKey) {
  if (dayKey !== "2026-12-23" || typeof window === "undefined" || !window.DRAFT_DEC23) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-23\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec23(dayKey, set) {
  if (!draftDec23On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC23;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-23");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-23");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-23");
  set.wordFlip = stampDraft(D.en.wordFlip, D.es.wordFlip, "2026-12-23");
  return set;
}
function draftDec24On(dayKey) {
  if (dayKey !== "2026-12-24" || typeof window === "undefined" || !window.DRAFT_DEC24) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-24\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec24(dayKey, set) {
  if (!draftDec24On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC24;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-24");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-24");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-24");
  set.wordBridge = stampDraft(D.en.wordBridge, D.es.wordBridge, "2026-12-24");
  return set;
}
function draftDec25On(dayKey) {
  if (dayKey !== "2026-12-25" || typeof window === "undefined" || !window.DRAFT_DEC25) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-25\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec25(dayKey, set) {
  if (!draftDec25On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC25;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-25");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-25");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-25");
  set.connections = stampDraft(D.en.connections, D.es.connections, "2026-12-25");
  return set;
}
function draftDec26On(dayKey) {
  if (dayKey !== "2026-12-26" || typeof window === "undefined" || !window.DRAFT_DEC26) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-26\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec26(dayKey, set) {
  if (!draftDec26On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC26;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-26");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-26");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-26");
  set.oddOneOut = stampDraft(D.en.oddOneOut, D.es.oddOneOut, "2026-12-26");
  return set;
}
function draftDec27On(dayKey) {
  if (dayKey !== "2026-12-27" || typeof window === "undefined" || !window.DRAFT_DEC27) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-27\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec27(dayKey, set) {
  if (!draftDec27On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC27;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-27");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-27");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-27");
  set.anagram = stampDraft(D.en.anagram, null, "2026-12-27");
  return set;
}
function draftDec28On(dayKey) {
  if (dayKey !== "2026-12-28" || typeof window === "undefined" || !window.DRAFT_DEC28) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-28\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec28(dayKey, set) {
  if (!draftDec28On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC28;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-28");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-28");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-28");
  set.wordFlip = stampDraft(D.en.wordFlip, D.es.wordFlip, "2026-12-28");
  return set;
}
function draftDec29On(dayKey) {
  if (dayKey !== "2026-12-29" || typeof window === "undefined" || !window.DRAFT_DEC29) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-29\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec29(dayKey, set) {
  if (!draftDec29On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC29;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-29");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-29");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-29");
  set.wordBridge = stampDraft(D.en.wordBridge, D.es.wordBridge, "2026-12-29");
  return set;
}
function draftDec30On(dayKey) {
  return dayKey === "2026-12-30" && typeof window !== "undefined" && !!window.DRAFT_DEC30;
}
function applyDraftDec30(dayKey, set) {
  if (!draftDec30On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC30;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-30");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-30");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-30");
  set.connections = stampDraft(D.en.connections, D.es.connections, "2026-12-30");
  return set;
}
function draftDec31On(dayKey) {
  if (dayKey !== "2026-12-31" || typeof window === "undefined" || !window.DRAFT_DEC31) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-31\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftDec31(dayKey, set) {
  if (!draftDec31On(dayKey) || !set) return set;
  const D = window.DRAFT_DEC31;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2026-12-31");
  set.history = stampDraft(D.en.history, D.es.history, "2026-12-31");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2026-12-31");
  set.oddOneOut = stampDraft(D.en.oddOneOut, D.es.oddOneOut, "2026-12-31");
  return set;
}
function draftJan01On(dayKey) {
  if (dayKey !== "2027-01-01" || typeof window === "undefined" || !window.DRAFT_JAN01) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2027-01-01\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftJan01(dayKey, set) {
  if (!draftJan01On(dayKey) || !set) return set;
  const D = window.DRAFT_JAN01;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2027-01-01");
  set.history = stampDraft(D.en.history, D.es.history, "2027-01-01");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2027-01-01");
  set.anagram = stampDraft(D.en.anagram, null, "2027-01-01");
  return set;
}
function draftJan02On(dayKey) {
  if (dayKey !== "2027-01-02" || typeof window === "undefined" || !window.DRAFT_JAN02) return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2027-01-02\b/.test(search) || /admin\.html$/i.test(path);
}
function applyDraftJan02(dayKey, set) {
  if (!draftJan02On(dayKey) || !set) return set;
  const D = window.DRAFT_JAN02;
  set.worldRush = stampDraft(D.en.worldRush, D.es.worldRush, "2027-01-02");
  set.history = stampDraft(D.en.history, D.es.history, "2027-01-02");
  set.sports = stampDraft(D.en.sports, D.es.sports, "2027-01-02");
  set.wordFlip = stampDraft(D.en.wordFlip, D.es.wordFlip, "2027-01-02");
  return set;
}
// Practice replays a random PAST daily (launch .. yesterday) so it never spoils today
// or a future day. Before there are past days it falls back to a pre-launch day.
function practiceKey() {
  const L = dayOfKey(LAUNCH_DATE), t = dayOfKey(todayKey());
  const d = t > L ? L + Math.floor(Math.random() * (t - L)) : L - 1 - Math.floor(Math.random() * 30);
  return keyOf(d);
}
function newSession(practice) {
  let s;
  if (!practice) s = loadToday();
  if (s) s.practice = false;
  else { s = { key: practice ? practiceKey() : todayKey(), practice, scores: [], details: [] }; if (!practice) s.sig = daySig(s.key); }
  s.day = dayOfKey(s.key);
  Object.defineProperty(s, "set", { value: getDailySet(s.key), enumerable: false, writable: true }); // not saved
  return s;
}
// Records points earned so far in the current category (used if the page reloads).
// The argument is the absolute category partial, not the latest question by itself.
function track(pts) {
  if (!session || session.inProgress == null) return;
  const gain = Math.round(pts - (session.partial || 0));
  session.partial = pts; session.partialCat = session.inProgress; save(); liveTotal();
  if (gain > 0) scorePop(gain);
}
// Points already banked earlier in this category. A later question (pair rounds, reveal, slider)
// must add these: track() replaces the partial with whatever it is given.
function bankedPartial() {
  if (!session || session.inProgress == null) return 0;
  const n = Number(session.partial);
  return Number.isFinite(n) ? Math.round(n) : 0;
}
// Celebration: "+N" floats up from the header score and the number bumps (CSS, ~600 ms, no layout shift).
function scorePop(gain) {
  const b = document.querySelector(".runtotal b"); if (!b) return;
  b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  const chip = b.closest ? (b.closest(".runtotal") || b) : b;
  const r = chip.getBoundingClientRect();
  const p = h("span", { class: "pts-pop", "aria-hidden": "true" }, "+" + fmt(gain));
  if (document.querySelector(".game-body.rb-live")) placeRulePop(p, r);
  else { p.style.left = (r.left + r.width / 2) + "px"; p.style.top = (r.bottom + 2) + "px"; document.body.append(p); }
  setTimeout(() => p.remove(), 900);
}
// Rule Breaker: the shared pop drops onto the directions, and lifting it covers the score.
// Sit it in a clear gap, fading in place, so it never crosses the score or other text.
function placeRulePop(p, score) {
  p.classList.add("pts-side");
  p.style.left = "0px"; p.style.top = "0px"; p.style.visibility = "hidden";
  document.body.append(p);
  const w = p.offsetWidth || 48, h = p.offsetHeight || 28;
  const boxes = [];
  const add = (b, pad) => {
    if (!b || b.width <= 0 || b.height <= 0) return;
    const n = pad || 0;
    boxes.push({ left: b.left - n, top: b.top - n, right: b.right + n, bottom: b.bottom + n });
  };
  // The whole top bar and the practice/date row, not only their glyphs.
  document.querySelectorAll(".top, .game-head .crumb").forEach(el => {
    const b = el.getBoundingClientRect();
    boxes.push({ left: 0, top: b.top - 2, right: innerWidth, bottom: b.bottom + 2 });
  });
  document.querySelectorAll(".runtotal").forEach(el => add(el.getBoundingClientRect(), 3));
  document.querySelectorAll(".game-head h2, .game-head .muted, .rb-prompt, .rb-kicker, .rb-keys").forEach(el => {
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const box of range.getClientRects()) add(box, 4);
    } catch (e) {}
  });
  const clear = (x, y) => {
    if (x < 4 || y < 4 || x + w > innerWidth - 4 || y + h > innerHeight - 4) return false;
    return !boxes.some(b => x < b.right && x + w > b.left && y < b.bottom && y + h > b.top);
  };
  // The empty header space under the score. Never fall back onto the practice line.
  const spots = [
    [score.right - w, score.bottom + 6],
    [Math.max(4, score.left), score.bottom + 6]
  ];
  const spot = spots.find(s => clear(s[0], s[1]));
  if (!spot) { p.remove(); return; }
  p.style.left = spot[0] + "px";
  p.style.top = spot[1] + "px";
  p.style.visibility = "";
}
const flashBody = cls => { document.body.classList.remove("flash-good", "flash-bad"); void document.body.offsetWidth; document.body.classList.add(cls); setTimeout(() => document.body.classList.remove(cls), 600); };
// Header "Total" follows points as they are earned (committed categories + the current one so far).
function liveTotal() {
  const b = document.querySelector(".runtotal b");
  if (!b || !session) return;
  // Category score (out of 1,000), never the grand total — keeps the timer from being read as "1000 seconds".
  b.textContent = fmt(session.inProgress != null ? Math.round(session.partial || 0) : (session.lastCat != null ? session.lastCat : 0));
}
// November 26, 27, and 28 Brain Teaser is Cup Shuffle 375 plus Track the Dot 250 + 375.
// November 29 Reaction Tap is 250 + 375 + 375. November 30 City Street is 1,000.
// Every other category stays 1,000. The day total stays 5,000.
function catCapFor(key, index) {
  if (index === 4 && window.ThinkRiddle && ThinkRiddle.on && ThinkRiddle.on(key) && (memoryMatchDay(key) || reactionTapDay(key) || eagleDay(key) || ruleBreakerDay(key) || sliceItDay(key) || cityStreetDay(key) || crowdGuessDay(key))) return 1000;
  if (index === 4 && window.MemoryMatch && MemoryMatch.dayPlan) {
    const mm = MemoryMatch.dayPlan(key);
    if (mm) return mm.cap;
  }
  if (index === 4 && window.CityStreet && CityStreet.dayPlan) {
    const street = CityStreet.dayPlan(key);
    if (street) return street.cap;
  }
  if (index === 4 && window.ReactionTap && ReactionTap.dayPlan) {
    const tap = ReactionTap.dayPlan(key);
    if (tap) return tap.cap;
  }
  if (index === 4 && window.EagleEye && EagleEye.dayPlan) {
    const plan = EagleEye.dayPlan(key);
    if (plan) return plan.cap;
  }
  return 1000;
}
function dayCap(key) {
  const plan = window.EagleEye && EagleEye.dayPlan && EagleEye.dayPlan(key);
  if (plan && plan.dayTotal === "sum") {
    let n = 0;
    for (let i = 0; i < 5; i++) n += catCapFor(key, i);
    return n;
  }
  return 5000;
}
function dayTotalLabel(key) {
  const n = dayCap(key);
  return n === 5000 ? tr("5,000") : fmt(n);
}
function scaledThousand(score, cap) {
  const c = cap > 0 ? cap : 1000;
  return score / c * 1000;
}
function activeCatIndex() {
  if (!session) return -1;
  if (session.inProgress != null) return session.inProgress;
  return session.scores.length < 5 ? session.scores.length : session.scores.length - 1;
}
function catScoreChip() {
  const v = session && session.inProgress != null ? Math.round(session.partial || 0) : 0;
  const cap = catCapFor(session && session.key, activeCatIndex());
  const of = cap === 1000 ? tr("/1,000 pts") : tr("/{0} pts", fmt(cap));
  return h("div", { class: "runtotal", "aria-label": tr("Category score") }, tr("Score "), h("b", {}, fmt(v)), of);
}
function save() { if (session && !session.practice) store.set("dg-" + session.key, session); }
// Game Recap hooks. AnswerReview lives in review.js. A missing script or a storage error never stops play.
function recapModeOf(s) {
  if (!s) return "daily";
  if (s.recapMode) return s.recapMode;
  if (typeof PREVIEW_KEY === "string" && PREVIEW_KEY && s.key === PREVIEW_KEY) return "preview";
  return s.practice ? "practice" : "daily";
}
function recapBegin() {
  try {
    if (!session || !window.AnswerReview) return;
    session.recapMode = recapModeOf(session);
    AnswerReview.begin(session);
  } catch (e) {}
}
function recapNote(rec) {
  try { if (session && window.AnswerReview) AnswerReview.note(session, rec); } catch (e) {}
}
function recapFinish() {
  try { if (session && window.AnswerReview) AnswerReview.finish(session); } catch (e) {}
}
function recapText(value) {
  try { const t = showText(value); return typeof t === "string" ? t : String(value == null ? "" : value); } catch (e) { return String(value == null ? "" : value); }
}
// resultsPopup() installs the real closer (modal, Escape listener). Recap uses that
// same path so the dimmed backdrop cannot stay on top of the recap screen.
let closeResultsPopup = () => { $(".result-modal")?.remove(); };
function openGameRecap(from) {
  try {
    if (!window.AnswerReview || !session) { home(); return; }
    const mode = recapModeOf(session);
    const key = session.key;
    if (!AnswerReview.canOpen(key, mode)) { home(); return; }
    const hadPopup = !!$(".result-modal");
    closeResultsPopup();
    if (hadPopup) {
      clearScreenTimers();
      clearRunFx();
      document.body.classList.remove("in-game");
      try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    }
    AnswerReview.open({
      key: key,
      mode: mode,
      onBlocked: home,
      onBack: () => { if (from === "home") home(); else results(); }
    });
  } catch (e) { home(); }
}
function recapButton(from) {
  try {
    if (!window.AnswerReview || !session) return null;
    if (!AnswerReview.canOpen(session.key, recapModeOf(session))) return null;
    return AnswerReview.button(() => openGameRecap(from));
  } catch (e) { return null; }
}
const wordGameFor = day => getDailySet(keyOf(day)).wordGame;

// ---------- timer ----------
function Timer(seconds, onEnd, parent) {
  const bar = h("div", { class: "timer" }, h("div", { class: "timer-fill" }), h("span", { class: "timer-text" }));
  parent.append(bar);
  const end = Date.now() + seconds * 1000; let stopped = false;
  const tick = () => {
    if (stopped) return;
    const left = Math.max(0, end - Date.now());
    bar.firstChild.style.width = (left / (seconds * 1000) * 100) + "%";
    bar.lastChild.textContent = "⏱ " + Math.ceil(left / 1000) + "s";
    bar.classList.toggle("low", left < 10000);
    if (left <= 0) { stopped = true; onEnd(); } else requestAnimationFrame(tick);
  };
  const api = { stop() { stopped = true; timers.delete(api); }, get left() { return Math.max(0, end - Date.now()) / 1000; } };
  timers.add(api);
  tick();
  return api;
}

function screen(title, sub) {
  onKey = null; clearScreenTimers();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  app.innerHTML = ""; app.classList.remove("enter", "wr-app"); void app.offsetWidth; app.classList.add("enter");
  const cat = session && catsFor(session.key)[session.scores.length];
  const head = h("header", { class: "game-head" },
    h("div", { class: "crumb" }, session.practice ? tr("Practice") : "Daily Dose", " · ", session.key === "demo" ? ((session.demoAt || 0) + 1) + "/" + ((window.TYPE_DEMO || []).length || 1) : (session.scores.length + 1) + "/5"),
    h("h2", {}, title), sub ? h("p", { class: "muted" }, sub) : null,
    catScoreChip());
  const body = h("section", { class: "game-body" });
  document.body.classList.add("in-game");
  app.append(head, body);
  scheduleFit();
  return body;
}
function feedback(parent, ok, text) {
  const f = h("div", { class: "fb " + (ok === true ? "good" : ok === false ? "bad" : "neutral") }, text);
  parent.append(f);
  if (ok === true) { const r = f.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); flashBody("flash-good"); }
  else if (ok === false) flashBody("flash-bad");
  return f;
}
// Plain label for a verdict. Strings, {en,es} objects, and flag images (alt) all collapse to text.
function plainAnswer(value) {
  if (value == null || value === false) return "";
  if (typeof value === "string" || typeof value === "number") return String(value).replace(/\s+/g, " ").trim();
  if (typeof Node !== "undefined" && value instanceof Node) {
    if (value.nodeType === 3) return (value.textContent || "").replace(/\s+/g, " ").trim();
    if (value.tagName === "IMG") return plainAnswer(value.getAttribute("alt") || value.getAttribute("aria-label") || "");
    return [...value.childNodes].map(plainAnswer).join("").replace(/\s+/g, " ").trim();
  }
  if (Array.isArray(value)) return value.map(plainAnswer).join("").replace(/\s+/g, " ").trim();
  if (value && typeof value === "object") return plainAnswer(localizedText(value));
  return "";
}
// Green/red on the chosen multiple-choice control, plus a ✓/✗ that is not color alone.
function paintChoice(el, ok) {
  if (!el) return;
  el.classList.toggle("right", !!ok);
  el.classList.toggle("wrong", !ok);
  el.disabled = true;
  let mark = el.querySelector(":scope > .ans-ico");
  if (!mark) { mark = h("span", { class: "ans-ico", "aria-hidden": "true" }); el.prepend(mark); }
  mark.textContent = ok ? "✓" : "✗";
}
// Green/red on a typed field, with a ✓/✗ beside it (inputs cannot contain the icon).
function clearTyped(input) {
  if (!input) return;
  input.classList.remove("right", "wrong");
  input.removeAttribute("aria-invalid");
  const host = input.parentElement;
  if (host) host.querySelectorAll(":scope > .ans-mark").forEach(n => n.remove());
}
function paintTyped(input, ok) {
  if (!input) return;
  clearTyped(input);
  input.classList.add(ok ? "right" : "wrong");
  input.setAttribute("aria-invalid", ok ? "false" : "true");
  // The mark lives inside the input's own box, never over a unit label beside it.
  // aria-hidden: the banner is what screen readers announce.
  let box = input.parentElement;
  if (!box || !box.classList.contains("ans-field")) {
    box = h("span", { class: "ans-field" });
    input.replaceWith(box);
    box.append(input);
  }
  box.append(h("span", { class: "ans-mark " + (ok ? "good" : "bad"), "aria-hidden": "true" }, ok ? "✓" : "✗"));
}
// Show the item's own unit text. Do not invent a plural ("feet" stays "feet").
// A calendar year is just the number in every language ("2016", not "2016 year" or "2016 años").
function answerAmount(formatted, unit) {
  const num = String(formatted);
  if (unit == null || !String(unit).trim()) return num;
  const raw = String(unit).trim();
  if (/^(years?|años?)$/i.test(raw)) return num;
  return num + " " + tr(raw);
}
// One banner for every locked multiple-choice or typed answer.
// Scoring, timers, and the 300 ms guard stay with the caller. The banner sits in the
// column above the Next button (never fixed over the score or the action bar).
// spec: { ok, answer, skipped, timedOut, reveal, extra, quiet, pts, clue }
function answerBanner(parent, spec) {
  // Dec 5: drop the keyboard as soon as the answer is in. Disabling a focused input does not fire blur, so iOS kept
  // the keyboard up and the explanation, category score and Next sat under it (MVP Q3 at 375). The fit pass re-runs
  // when the keyboard has gone.
  dropKeyboard(parent);
  if (!parent) return null;
  spec = spec || {};
  parent.querySelectorAll(":scope > .ans-pop").forEach(n => n.remove());
  const ok = spec.ok === true;
  const skipped = !!spec.skipped;
  const timedOut = !!spec.timedOut && !ok;
  const answer = spec.answer == null ? "" : String(spec.answer).trim();
  const showAnswer = spec.reveal !== false && !ok && !!answer;
  const pts = spec.pts == null || spec.pts === "" ? null : Math.round(Number(spec.pts));
  const hasPts = pts != null && Number.isFinite(pts);
  const kind = ok ? "good" : (skipped || timedOut ? "neutral" : "bad");
  const pop = h("div", { class: "fb ans-pop " + kind, role: "status", "aria-live": "assertive" });
  const line = h("div", { class: "ans-line" });
  const mark = glyph => h("span", { class: "ans-ico", "aria-hidden": "true" }, glyph);
  if (ok && spec.clue) line.append(mark("✓"), h("strong", {}, tr("Correct on clue {0}! +{1}", spec.clue, hasPts ? pts : 0)));
  else if (ok) line.append(mark("✓"), h("strong", {}, hasPts ? tr("Correct! +{0}", pts) : tr("Correct!")));
  else if (skipped) line.append(h("strong", {}, tr("Skipped.")));
  else if (timedOut) line.append(h("strong", {}, tr("Time's up!")));
  else line.append(mark("✗"), h("strong", {}, tr("Wrong answer")));
  pop.append(line);
  if (showAnswer) pop.append(h("span", { class: "ans-was" }, hasPts ? tr("The answer was: {0}. +{1}", answer, pts) : tr("The answer was: {0}", answer)));
  if (spec.extra) pop.append(h("span", { class: "ans-extra" }, spec.extra));
  const bar = parent.querySelector(":scope > .action-bar");
  if (bar) parent.insertBefore(pop, bar); else parent.append(pop);
  if (!spec.quiet) {
    if (ok) { const r = pop.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); flashBody("flash-good"); }
    else if (!timedOut && !skipped) flashBody("flash-bad");
  }
  return pop;
}
function afterBanner(parent, node) {
  const pop = parent.querySelector(":scope > .ans-pop");
  if (pop) pop.after(node); else parent.append(node);
  return node;
}
// Close spelling: show the official answer and wait. Confirm locks it in. Decline leaves the typed text editable.
// The question timer is not stopped here.
function offerSpelling(body, canonical, onConfirm, onDecline) {
  body.querySelectorAll(":scope > .spell-ask").forEach(n => n.remove());
  const name = titleCase(canonical || "");
  const box = h("div", { class: "fb spell-ask", role: "dialog", "aria-live": "assertive" });
  box.append(h("p", { class: "spell-ask__q" }, tr("Did you mean {0}?", name)));
  // Full-width stacked buttons so "Confirm and lock in" stays on one line at phone width.
  const yes = h("button", { type: "button", class: "btn primary big" }, tr("Confirm and lock in"));
  const no = h("button", { type: "button", class: "btn big" }, tr("Keep my spelling"));
  yes.onclick = () => { box.remove(); onConfirm(); };
  no.onclick = () => { box.remove(); onDecline(); };
  box.append(yes, no);
  const form = body.querySelector(":scope > form.answer");
  if (form) form.after(box); else body.append(box);
  try { yes.focus({ preventScroll: true }); } catch (e) { yes.focus(); }
  return box;
}
function typedSuggestion(input, answers, opts) {
  if (window.Answers && window.Answers.suggestSpelling) return window.Answers.suggestSpelling(input, answers, opts);
  const hit = window.Answers && window.Answers.matchAnswer ? window.Answers.matchAnswer(input, answers, opts)
    : { ok: window.Answers ? window.Answers.checkAnswer(input, answers, opts) : false, corrected: false, canonical: (answers && answers[0]) || "" };
  return { suggest: !!(hit.ok && hit.corrected), ok: !!hit.ok, corrected: !!hit.corrected, canonical: hit.canonical || "" };
}
function clearSpelling(body) { body.querySelectorAll(":scope > .spell-ask").forEach(n => n.remove()); }
// One-shot button: ignores double-clicks and key-repeat.
// Once an answer is locked, the Next/Continue button appears: freeze every running timer on the
// screen and remove Skip (applies to every mode, since they all advance through nextBtn/catDone).
function dropKeyboard(scope) {
  const ae = document.activeElement;
  if (!ae || !/^(INPUT|TEXTAREA)$/.test(ae.tagName) || !(scope && scope.contains ? scope.contains(ae) : true)) return;
  try { ae.blur(); } catch (e) {}
  scheduleFit(); setTimeout(scheduleFit, 400); setTimeout(scheduleFit, 900);
}
function answerLocked() {
  timers.forEach(t => t.stop());
  document.querySelectorAll("#app .timer").forEach(t => t.classList.add("stopped"));
  document.querySelectorAll("#app .skip-btn").forEach(b => b.remove());
}
function nextBtn(parent, label, fn, armMs) { if (document.body.classList.contains("in-game") && session && parent.closest && parent.closest(".game-body")) { answerLocked(); dropKeyboard(parent.closest(".game-body")); } let used = false; const born = performance.now(); const b = h("button", { class: "btn primary big", onclick: () => { if (used || performance.now() - born < (armMs || 300)) return; used = true; b.disabled = true; b.blur(); fn(); } }, label); parent.append(b); if (matchMedia("(hover: hover) and (pointer: fine)").matches) b.focus({ preventScroll: true }); return b; }
// Sticky bottom bar for the main action on game screens (always reachable on phones).
const actionBar = body => { const bar = h("div", { class: "action-bar" }); body.append(bar); return bar; };
// Visible Skip control for every play screen — lives in the action bar so it stays above the browser chrome.
// Unicode-safe \b\w title case: "maría" -> "María" (\b\w treated í as a word break -> "MaríA"). ASCII output unchanged.
// No regex lookbehind here: Safari before 16.4 (iOS 16.3 and older) cannot parse it, and one bad regex stops all of app.js.
const titleCase = s => String(s).replace(/(^|[^\p{L}\p{N}_])(\p{L})/gu, (m, pre, c) => pre + c.toUpperCase());
function skipBtn(onSkip, label) {
  return h("button", { class: "btn skip-btn", type: "button", "aria-label": tr("Skip"), onclick: e => { e.preventDefault(); onSkip(); } }, label || tr("Skip"));
}
// RULE (Luke): Skip always sits BESIDE the Lock in / Submit button on one row, mid-screen, never under the phone's bottom bar.
// Typed-answer screens (form.answer): Skip joins the submit button in an .answer-row inside the form.
// Everything else: Skip goes in the action bar next to the primary button (see .action-bar CSS).
// RULE (Luke, 2026-10-30): no Skip on already-timed per-question modes (History/Time Warp, World Rush, Sports; shared helpers also serve Think Fast).
// Shared timed helpers call this; it now only returns the bar/row and adds no Skip. Word Nerd games add Skip directly.
const TIMED_SKIP = false;
function ensureSkipBar(body, onSkip) {
  const form = body.querySelector(":scope > form.answer"), sub = form && form.querySelector(":scope > .btn.primary, :scope > .answer-row > .btn.primary");
  if (form && sub) {
    let row = sub.parentNode.classList.contains("answer-row") ? sub.parentNode : null;
    if (!row) { row = h("div", { class: "answer-row" }); sub.replaceWith(row); row.append(sub); }
    if (TIMED_SKIP && !row.querySelector(".skip-btn")) row.append(skipBtn(onSkip));
    return row;
  }
  let bar = body.querySelector(":scope > .action-bar");
  if (!bar) bar = actionBar(body);
  if (TIMED_SKIP && !bar.querySelector(".skip-btn")) bar.append(skipBtn(onSkip));
  return bar;
}

// ---------- home ----------
// nov2b: after-play results graph on home (own points per category for today, from the saved dg-<day> session; no backend).
function scoreGraph(scores, day) {
  const tot = scores.reduce((a, b) => a + b, 0);
  const anim = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dt = new Date(day * 864e5).toLocaleDateString(I18N.locale, { month: "short", day: "numeric", timeZone: "UTC" });
  // nov3g: vertical bars (thin, wide gaps) — player's own points per category, 0–1,000 each.
  const card = h("section", { class: "score-graph" + (anim ? " anim" : ""), "aria-label": tr("Today's points by category") },
    h("p", { class: "sg-date" }, tr("Today's scores · ") + dt),
    h("div", { class: "sg-card" },
      h("h3", {}, tr("Points by category")),
      h("ul", { class: "sg-cols" }, catsFor(keyOf(day)).map((c, i) => {
        const cap = catCapFor(keyOf(day), i);
        const v = Math.max(0, Math.min(cap, scores[i] || 0));
        return h("li", { "aria-label": c.name + ": " + fmt(scores[i] || 0) },
          h("b", { class: "sg-v", "aria-hidden": "true" }, fmt(scores[i] || 0)),
          h("span", { class: "sg-track", "aria-hidden": "true" }, h("span", { class: "sg-bar", style: "--h:" + (v / cap * 100) + "%;--d:" + (i * 90) + "ms" })),
          h("span", { class: "sg-nm", "aria-hidden": "true" }, c.name)); })),
      h("div", { class: "sg-total" }, h("span", {}, tr("Total")), h("b", {}, fmt(tot)))));
  if (anim) requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("in")));
  return card;
}
function home() {
  // Opening home after midnight must not paint the new day with yesterday's scripts.
  if (claimDayReload()) return;
  if (moveToFreshBuild()) return;
  document.body.classList.remove("in-game");
  $(".result-modal")?.remove();
  session = null; onKey = null; clearScreenTimers();
  app.innerHTML = ""; app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter");
  const s = loadToday();
  const done = s && s.scores.length === 5;
  const day = dayIndex();
  const wg = wordGameFor(day);
  const cats = catsFor(todayKey());
  app.append(
    h("div", { class: "hero" },
      h("div", { class: "logo" }, "DAILY", h("span", {}, "DOSE")),
      h("p", { class: "tag" }, h("b", {}, tr("5")), tr(" categories."), h("span", { class: "sep", "aria-hidden": "true" }, "•"), h("b", {}, tr("1")), tr(" shot a day."), h("span", { class: "sep", "aria-hidden": "true" }, "•"), h("b", {}, dayTotalLabel(todayKey())), tr(" points on the line.")),
      h("p", { class: "date" }, new Date(day * 864e5).toLocaleDateString(I18N.locale, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) + " · Clash #" + gameNumber(day))),
    I18N.toggleVisible() ? h("div", { class: "lang-toggle", role: "group", "aria-label": tr("Language") }, ["en", "es"].map(l =>
      h("button", { type: "button", class: "lang-btn" + (LANG === l ? " on" : ""), "aria-pressed": String(LANG === l), lang: l,
        onclick: () => { if (LANG !== l) { I18N.set(l); location.reload(); } } }, l === "en" ? "English" : "Español"))) : null,
    h("ol", { class: "path" }, cats.map((c, i) => {
      const sc = s && s.scores[i];
      const state = sc != null ? "done" : (s ? s.scores.length : 0) === i ? "next" : "locked";
      return h("li", { class: "step " + state },
        h("span", { class: "num" }, sc != null ? "✓" : i + 1),
        h("span", { class: "ic" }, ic(c.icon, c.img)),
        h("span", { class: "nm" }, h("b", {}, c.name), h("small", c.id === "word" ? { class: "sub-wrap" } : {}, c.id === "word" ? c.sub + tr(" · Today: ") + wg.name : c.sub)),
        h("span", { class: "pts" }, sc != null ? fmt(sc) : state === "locked" ? "🔒" : (catCapFor(todayKey(), i) === 1000 ? "1,000" : fmt(catCapFor(todayKey(), i)))));
    })),
    challengeBanner(),
    done
      ? h("div", { class: "cta" }, streakChip(), h("p", {}, tr("You've finished today's Clash: "), h("b", {}, fmt(s.scores.reduce((a, b) => a + b, 0)) + " / " + dayTotalLabel(s.key || todayKey()))),
          h("button", { class: "btn primary big", "data-action": "view-results", onclick: () => { session = newSession(false); results(); } }, tr("View results")),
          (() => { try { if (window.AnswerReview && AnswerReview.canOpen(todayKey(), "daily")) return AnswerReview.button(() => { session = newSession(false); openGameRecap("home"); }); } catch (e) {} return null; })(),
          h("p", { class: "muted", id: "countdown" }),
          myStats([scoreGraph(s.scores, day)]))
      : h("div", { class: "cta" }, streakChip(), h("button", { class: "btn primary big" + (s && s.scores.length ? " long" : ""), onclick: () => {
          const btn = document.querySelector(".cta .btn.primary");
          if (btn && btn.dataset.starting === "1") return;
          if (btn) btn.dataset.starting = "1";
          const release = () => { if (btn) delete btn.dataset.starting; };
          const go = () => afterServerCheck(() => {
            if (moveToFreshBuild()) return;
            if (document.querySelector(".cta .btn.primary") !== btn) return; // home was redrawn for the corrected day
            session = newSession(false); runNext();
          });
          if (!window.DailyBoard) return go();
          const gate = window.DailyBoard.beforeStart({ started: !!(s && s.scores.length) });
          if (gate && typeof gate.then === "function") { gate.then(ok => { if (ok !== false) go(); else release(); }); return; }
          if (gate === false) { release(); return; }
          go();
        } }, s && s.scores.length ? tr("Continue the Clash") : tr("Start the Clash")),
          h("p", { class: "muted", id: "countdown" })),
    h("details", { class: "rules" }, h("summary", {}, tr("How it works")),
      h("ul", {},
        h("li", {}, tr("Same challenge for everyone, new every day at midnight US Eastern (New York) time.")),
        h("li", {}, tr("Fixed order: World Rush → Time Warp → Spotlight → Word Nerd → {0}.", tr(thinkCatName(todayKey())))),
        h("li", {}, tr("Each category is worth up to 1,000 points. No speed bonuses — accuracy wins.")),
        h("li", {}, tr("Finish a category to unlock the next. No skipping or replays.")),
        h("li", {}, tr("Word Nerd rotates daily between Unscramble, Word Bridge, Clusters, Imposter and Anagram Rush.")))),
    h("button", { class: "btn ghost", onclick: () => { session = newSession(true); runNext(); } }, "🎯 " + tr("Practice mode (doesn't count)")),
    window.DailyBoard ? window.DailyBoard.section() : null,
    statBoxes(),
    h("p", { class: "fine" }, tr("Beta prototype · scores saved on this device only. An optional nickname can appear on today's leaderboard. "), h("a", { href: "credits.html" }, tr("Credits & licenses"))));
  // A finished day whose end step was never answered (tab closed on it) asks again here, so the score is not left unposted.
  // Change name / Join the leaderboard stay available after a finish, not only before the first play.
  let boardSession = null;
  if (window.DailyBoard) {
    try {
      if (done) {
        const fin = newSession(false);
        if (fin && !fin.practice) {
          boardSession = fin;
          session = fin;
          if (!gateEnd(home)) { fieldCatchUp(); DailyBoard.retryFinish(fin); }
        }
      }
    } catch (e) {}
    window.DailyBoard.decorate($(".cta"), { started: !!(s && s.scores.length), refresh: home, session: boardSession });
  }
  const cd = () => {
    const el = $("#countdown"); if (!el) return;
    if (dayIndex() !== day) return reloadIfNewDayIdle();
    const t = Math.floor(msToReset() / 1000);
    el.textContent = tr(done ? tr("Next Clash in ") : tr("Resets in ")) + fmtCountdown(t * 1000);
  };
  cd(); cdInterval = setInterval(cd, 1000);
}

// The one end-of-game step (Dec 4): a new player's birth year and name are asked together, right before the
// results. Returns true when it took over (the modal is up); next() runs once the player answers, skips or closes.
function gateEnd(next) {
  const board = window.DailyBoard;
  if (!board || !session || session.practice || !board.needsEnd(session)) return false;
  const mine = session;
  const go = () => { if (session === mine) { fieldCatchUp(); next(); } };
  board.finishStep(mine, { save: () => { if (session === mine) save(); } }).then(go, go);
  return true;
}
// Saves a category score immediately (before the score screen is shown). One-shot per category.
function commitCat(score, detail) {
  slotBank = 0;
  if (session.inProgress == null) return;
  session.scores.push(Math.round(Math.max(0, Math.min(1000, score))));
  session.details.push(detail || "");
  delete session.inProgress; delete session.partial; delete session.partialCat;
  save(); session.lastCat = session.scores[session.scores.length - 1]; liveTotal(); session.lastCat = null;
  if (gcDaily()) {
    const gi = session.scores.length;
    gcEvent("category_finish/" + gi + "-" + (GC_CATS[gi - 1] || "slot" + gi));
    if (gi >= 5) gcEvent("game_finish");
  }
  if (session.scores.length >= 5 && !agePending()) fieldNoteFinish();
  try { if (window.DailyBoard) window.DailyBoard.noteFinish(session); } catch (e) {}
  recapFinish();
}
const WG_SECS = { flip: 60, bridge: 75, conn: 90, odd: 60, anag: 60 };
// ---- section How to play cards ----
// Live play used to hide these after the first visit ("dg-intros-seen"). Returning players then
// landed on Word Bridge with no directions and a running clock. Every section now shows its
// How to play card on every run, before the questions and before any timer starts.
// Seen flags stay in localStorage so older tests and ?intros=real still have a map to read.
const INTRO_SEEN_KEY = "dg-intros-seen";
const INTRO_PARAM = (location.search.match(/[?&]intros=(force|real)\b/) || [])[1] || "";
let introNoHowto = false; // slot-5 modules skip their own second rules screen when the intro card covers it
function introSeenMap() { const m = store.get(INTRO_SEEN_KEY, {}); return m && typeof m === "object" ? m : {}; }
function introSeen(type) { return !!introSeenMap()[type]; }
function introMarkSeen(type) { const m = introSeenMap(); if (m[type]) return; m[type] = 1; store.set(INTRO_SEEN_KEY, m); }
function introMode() {
  if (window.BC_NO_BOOT) return "legacy";
  if (INTRO_PARAM === "force") return "force";
  if (INTRO_PARAM === "real") return "once";
  if (/[?&](preview|tester)=/.test(location.search) || /[?&]dgtest\b/.test(location.search)) return "legacy";
  let tester = false;
  try { tester = !!(window.DailyBoard && window.DailyBoard.isTester && window.DailyBoard.isTester({ practice: false, key: session && session.key })); } catch (e) {}
  return tester ? "legacy" : "once";
}
function pathRecallDay(key) {
  if (key && window.EagleEye && typeof window.EagleEye.firstName === "function") return window.EagleEye.firstName(key) === "Path Recall";
  return !!(key && String(key) >= "2026-12-06");
}
function introTypeFor(i) {
  if (i === 0) return "world";
  if (i === 1) return "history";
  if (i === 2) return "sports";
  if (i === 3) return "word:" + wordGameFor(session.day).id;
  const slot = slot5Wanted(session.key) || "puzzles";
  if (ruleBreakerDay(session.key) && riddleDay(session.key)) return "think:riddle-rule";
  if (crowdGuessDay(session.key) && riddleDay(session.key)) return "think:riddle-crowd";
  if (sliceItDay(session.key) && riddleDay(session.key)) return "think:riddle-slice";
  if (slot === "memory" && riddleDay(session.key)) return "think:riddle-memory";
  if (slot === "tap" && riddleDay(session.key)) return "think:riddle-tap";
  if (slot === "eagle" && riddleDay(session.key)) return "think:riddle-eagle";
  if (slot === "city" && riddleDay(session.key)) return "think:riddle-city";
  if (slot === "eagle" && pathRecallDay(session.key)) return "think:path";
  return "think:" + slot;
}
const INTRO_CARDS = {
  "world": { tag: "How to play", rule: "Spin the globe, put the crosshair on your guess, then tap Lock in.", chips: ["⏱ 45 s per pin"] },
  "history": { tag: "How to play", rule: "Drag the picture cards into time order, earliest first.", chips: ["⏱ 45 s per round"] },
  "sports": { tag: "How to play", rule: "Read each question, then tap, match, pick, or order.", chips: ["3 questions"] },
  "word:flip": { tag: "How to play", rule: "Read the hint. Tap letters to spell the word.", chips: [] },
  "word:bridge": { tag: "How to play", rule: "One word finishes the first word and starts the second.", chips: [] },
  "word:conn": { tag: "How to play", rule: "Sort 9 words into 3 groups of 3.", chips: [] },
  "word:odd": { tag: "How to play", rule: "Tap the word that does not belong.", chips: [] },
  "word:anag": { tag: "How to play", rule: "Make words from the six letters.", chips: [] },
  "think:memory": { tag: "How to play", rule: "Click or tap two cards to match each pair of items.", chips: ["⏱ 60 s"] },
  "think:city": { tag: "How to play", rule: "Double-tap each difference to mark it.", chips: ["⏱ 45 s"] },
  "think:tap": { tag: "How to play", rule: "Tap the blue circles before they vanish.", chips: ["3 rounds"] },
  "think:eagle": { tag: "How to play", rule: "Cup Shuffle: tap the cup with the ball. Track the Dot: tap the orange dots.", chips: ["2 puzzles"] },
  "think:path": { tag: "How to play", rule: "Path Recall: tap the squares in order. Track the Dot: tap the orange dots.", chips: ["2 puzzles"] },
  "think:puzzles": { tag: "How to play", rule: "Two puzzles. One submission each.", chips: ["2 puzzles"] }
};
// Intro card for a riddle day. Built from the day's split so the numbers always match THINK_RIDDLES[day].pts.
function riddleIntroInfo(type) {
  if ((type !== "think:riddle-memory" && type !== "think:riddle-tap" && type !== "think:riddle-eagle" && type !== "think:riddle-rule" && type !== "think:riddle-slice" && type !== "think:riddle-city" && type !== "think:riddle-crowd") || !riddleDay(session && session.key)) return null;
  const r = ThinkRiddle.riddlePts(session.key), g = ThinkRiddle.gamePts(session.key), game = riddleGameName(session.key);
  if (part1Type(session.key) === "sequence") return { tag: "One number sequence, then a game.",
    rule: tr("Type the next number in the sequence ({0} points, {1} seconds, exact answer only). Then play " + game + " for up to {2} points.", r, THINK_SECS, g),
    chips: [tr("Sequence · {0} pts", r), tr(game + " · {0} pts", g)] };
  if (part1Type(session.key) === "guesstimate") return { tag: "One guesstimate, then a game.",
    rule: tr("Guess the number ({0} points, {1} seconds). The closer you are, the more points you get. Then play " + game + " for up to {2} points.", r, THINK_SECS, g),
    chips: [tr("Guesstimate · {0} pts", r), tr(game + " · {0} pts", g)] };
  return { tag: "One riddle, then a game.",
    rule: tr("Type your answer to the riddle ({0} points, {1} seconds). Then play " + game + " for up to {2} points.", r, THINK_SECS, g),
    chips: [tr("Riddle · {0} pts", r), tr(game + " · {0} pts", g)] };
}
// Brain Teaser game rules for a riddle day (Dec 11), from the day's own Path Recall and Track the Dot plan.
function eagleGameRules() {
  const pts = EagleEye.roundPoints(session.key), how = EagleEye.firstHow ? EagleEye.firstHow(session.key) : EagleEye.CUPS_HOW;
  if (EagleEye.dotsOnly && EagleEye.dotsOnly(session.key)) {
    const base = tr("{0} is worth {1} points. {2} {3}", tr("Track the Dot"), pts[3] + pts[4], tr("Follow the orange dots."), tr("Tap them when they stop."));
    const pp = EagleEye.dayPlan && EagleEye.dayPlan(session.key);
    return pp && Array.isArray(pp.partial)
      ? base + " " + tr("Two rounds. In each round, finding both orange dots scores {0}, finding one scores {1}, and finding none scores 0.", pts[3], pp.partial[0])
      : base;
  }
  if (EagleEye.soloPath && EagleEye.soloPath(session.key)) return tr("{0} is worth {1} points. {2} {3}",
    tr(EagleEye.firstName ? EagleEye.firstName(session.key) : "Path Recall"), pts[0], tr(how[0]), tr(how[1]));
  return tr("Puzzle 1, {0}, is worth {1} points. {2} {3} Puzzle 2, {4}, is worth {5} points. {6} {7}",
    tr(EagleEye.firstName ? EagleEye.firstName(session.key) : "Cup Shuffle"), pts[0], tr(how[0]), tr(how[1]),
    tr("Track the Dot"), pts[3] + pts[4], tr("Follow the orange dots."), tr("Tap them when they stop."));
}
// Rule Breaker rules for the intro card, from the day's own plan so the points always match.
function ruleBreakerRules() {
  const pts = RuleBreaker.plan(session.key, LANG).rounds.map(x => x.pts);
  if (pts.length === 4) return tr("Rule Breaker is four rounds. Each round shows three pictures that follow a secret rule, then four pictures. Tap the one picture that follows the rule. One tap each, {4} seconds per round. The rounds are worth {0}, {1}, {2} and {3} points.", pts[0], pts[1], pts[2], pts[3], RuleBreaker.ROUND_SECS || 25);
  return tr("Rule Breaker is five rounds. Each round shows three pictures that follow a secret rule, then four pictures. Tap the one picture that follows the rule. One tap each, 25 seconds per round. The rounds are worth {0}, {1}, {2}, {3} and {4} points.", pts[0], pts[1], pts[2], pts[3], pts[4]);
}
function riddleIntroText() {
  const r = ThinkRiddle.riddlePts(session.key), g = ThinkRiddle.gamePts(session.key);
  if (sliceItDay(session.key)) return tr("First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Slice It, worth up to {2} points.", r, THINK_SECS, g) + " " +
    tr("Four rounds. Drag a line across the shape to split it into two equal halves. You can adjust the line after lifting your finger. The cut counts only when you tap Confirm. The rounds are worth {0}, {1}, {2} and {3} points.", 150, 175, 200, 225);
  if (crowdGuessDay(session.key)) return tr("First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Crowd Guess, worth up to {2} points.", r, THINK_SECS, g) + " " +
    tr("Four rounds. Watch the crowd, then guess. Some rounds ask for every dot. Other rounds ask for one color. The slider starts at 0. Closer guesses score more. The rounds are worth {0}, {1}, {2} and {3} points.", 150, 175, 200, 225);
  if (ruleBreakerDay(session.key) && !ruleBreakerAloneDay(session.key)) return tr("First, a guesstimate worth up to {0} points: guess the number in {1} seconds, one submission. The closer you are, the more points you get. Then Rule Breaker, worth up to {2} points.", ThinkRiddle.riddlePts(session.key), THINK_SECS, ThinkRiddle.gamePts(session.key)) + " " + ruleBreakerRules();
  if (ruleBreakerDay(session.key)) return ruleBreakerRules();
  if (part1Type(session.key) === "sequence") return tr("First, a number sequence worth {0} points: type the next number in {1} seconds, one submission, exact answer only. Then " + riddleGameName(session.key) + ", worth up to {2} points.", r, THINK_SECS, g) + " " +
    (eagleDay(session.key) ? eagleGameRules() : memoryMatchDay(session.key) ? (window.MemoryMatch && MemoryMatch.introFor ? MemoryMatch.introFor(g, LANG === "es", session.key) : "") :
    tr("Three rounds. Circles pop up and shrink to nothing. Tap each blue one before it vanishes. A few red circles are decoys: tapping one costs points."));
  if (eagleDay(session.key)) return tr(part1Type(session.key) === "guesstimate" ? "First, a guesstimate worth up to {0} points: guess the number in {1} seconds, one submission. The closer you are, the more points you get. Then Brain Teaser, worth up to {2} points." : "First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Brain Teaser, worth up to {2} points.", r, THINK_SECS, g) + " " + eagleGameRules();
  if (cityStreetDay(session.key)) return tr("First, a guesstimate worth up to {0} points: guess the number in {1} seconds, one submission. The closer you are, the more points you get. Then City Street, worth up to {2} points.", r, THINK_SECS, g) + " " +
    tr(window.CityStreet && CityStreet.introFor ? CityStreet.introFor(session.key) : "");
  if (part1Type(session.key) === "guesstimate") return tr("First, a guesstimate worth up to {0} points: guess the number in {1} seconds, one submission. The closer you are, the more points you get. Then " + riddleGameName(session.key) + ", worth up to {2} points.", r, THINK_SECS, g) + " " +
    (memoryMatchDay(session.key) ? (window.MemoryMatch && MemoryMatch.introFor ? MemoryMatch.introFor(g, LANG === "es", session.key) : "") :
    tr("Three rounds. Circles pop up and shrink to nothing. Tap each blue one before it vanishes. A few red circles are decoys: tapping one costs points."));
  if (!memoryMatchDay(session.key)) return tr("First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Reaction Tap, worth up to {2} points.", r, THINK_SECS, g) + " " +
    tr("Three rounds. Circles pop up and shrink to nothing. Tap each blue one before it vanishes. A few red circles are decoys: tapping one costs points.");
  return tr("First, a riddle worth {0} points: type your answer in {1} seconds, one submission. Then Memory Match, worth up to {2} points.", r, THINK_SECS, g) + " " +
    (window.MemoryMatch && MemoryMatch.introFor ? MemoryMatch.introFor(g, LANG === "es", session.key) : "");
}
// Swallows stray taps for a moment so a double-tap on NEXT cannot hit the screen that replaces it.
function tapShield(ms) {
  if (window.BC_NO_BOOT || !document.body || typeof document.createElement !== "function") return;
  const s = h("div", { class: "tap-shield", "aria-hidden": "true" });
  const stop = e => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
  ["pointerdown", "pointerup", "click", "mousedown", "mouseup", "touchstart", "touchend"].forEach(ev => s.addEventListener(ev, stop, { capture: true, passive: false }));
  document.body.append(s);
  setTimeout(() => { if (s.remove) s.remove(); }, ms || 500);
}
function catIntro(i, start) {
  // Always show How to play. Do not skip because this device has seen the card before.
  const type = introTypeFor(i);
  const go = () => { introNoHowto = false; session.inProgress = i; session.partial = 0; session.partialCat = i; save(); start(); };
  introCard(i, type, "always", go);
}
function nodeText(n) {
  if (n == null || n === false) return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (n.nodeType === 3) return n.nodeValue || n.textContent || "";
  const kids = n.childNodes && n.childNodes.length ? n.childNodes : n.children;
  if (kids && kids.length) return Array.prototype.map.call(kids, nodeText).join(" ");
  return n.textContent || "";
}
function memoryHowtoLines(key) {
  const hard = window.MemoryMatch && MemoryMatch.hardOn ? MemoryMatch.hardOn(key) : true;
  const peekLine = window.MemoryMatch && MemoryMatch.peekMs && MemoryMatch.peekMs(key) === 2000
    ? tr("You get 2.0 seconds to see every card. Memorize where each pair is.")
    : tr("You get 1.5 seconds to see every card. Memorize where each pair is.");
  const tapLine = key === "2026-12-31"
    ? tr("Click or tap two cards to match pairs of items together. If they show the same item, they stay face up. If they do not match, they flip back.")
    : tr("Click or tap two cards. If they show the same item, they stay face up. If they do not match, they flip back.");
  const scoreLine = key === "2026-12-31"
    ? tr("Each pair is worth 125 points. Your first 2 misses are free; after that each miss costs 100. Up to 1,000 points.")
    : hard
      ? tr("Each pair is worth points. Your first 2 misses are free; after that each miss costs 100. Up to 1,000 points.")
      : tr("Each pair is 100 points. Clear the board for up to 200 more from time left. After 4 free misses, each miss costs 15. Up to 1,000 points.");
  return [
    tr("The board hides 8 pairs of matching items, face down."),
    peekLine,
    tapLine,
    tr("Match every pair and clear the board before 60 seconds run out."),
    scoreLine
  ];
}
function howtoList(texts) {
  const list = h("ol", { class: "howto-lines howto-steps" });
  (texts || []).forEach(text => { if (text) list.append(h("li", { class: "howto-line" }, text)); });
  return list;
}
function howtoLines(i, type) {
  const key = session && session.key;
  if (i === 0) {
    const plan = worldPlan(session && session.set && session.set.worldRush);
    if (plan.count === 2 && !plan.third) return [
      tr("Spin the globe until the crosshair sits on your guess, then tap Lock in."),
      tr("You have 45 seconds for each of the 2 pins."),
      tr("Closer pins score more, up to {0} points each.", plan.each),
      tr("A pin 4,000 km or farther from the place scores 0.")
    ];
    return [
      tr("Spin the globe until the crosshair sits on your guess, then tap Lock in."),
      tr("You have 45 seconds for each of the 2 pins. Closer pins score more, up to 450 each."),
      tr("Then answer one geography question, worth 100 points. You have 20 seconds.")
    ];
  }
  if (i === 1) {
    const rounds = historyPlan(session && session.set && session.set.history);
    if (rounds.length === 1 && rounds[0].solo) return [
      tr("Drag the 5 picture cards into time order."),
      tr("Put the earliest event first and the latest event last."),
      tr("You have 45 seconds. This round is worth up to 1,000 points."),
      tr("You still get partial credit for every pair that is in the right order.")
    ];
    return [
      tr("Drag the picture cards into time order, earliest first."),
      tr("Put the earliest event first and the latest event last."),
      tr("Round 1: 4 cards, 45 seconds, 400 points."),
      tr("Round 2: 5 cards, 45 seconds, 600 points."),
      tr("You still get partial credit for every pair that is in the right order.")
    ];
  }
  if (i === 2) {
    if (session && session.key === "2026-12-30") return [
      tr("Three questions, from easier to harder. Read each one, then answer."),
      tr("Question 1: type the two-word nickname. Question 2: you can select more than one actor. Question 3: read the clues, then name the musician."),
      tr("The questions are worth 250, then 350, then 400 points."),
      tr("A partial pick on question 2 can still score. You have 45 seconds per question.")
    ];
    if (session && session.key === "2026-12-31") return [
      tr("Three questions, from easier to harder. Read each one, then answer."),
      tr("Question 1: tap one team. Question 2: type the TV series. Question 3: read the clues, then name the TV star."),
      tr("The questions are worth 250, then 350, then 400 points."),
      tr("You have 45 seconds per question.")
    ];
    const sportsDay = session && session.set && Array.isArray(session.set.sports) ? session.set.sports : [];
    const celeb = sportsDay.some(q => q && CELEB_KINDS.has(q.kind));
    return [
      celeb ? tr("Three questions about athletes or celebrities. Read each one, then answer.") : tr("Three questions, from easier to harder. Read each one, then answer."),
      tr("Tap one choice, match pairs, tap every correct choice, reveal clues, or drag items into order."),
      tr("The questions are worth 250, then 350, then 400 points."),
      tr("Matching and ordering give partial credit. You have 45 seconds per question.")
    ];
  }
  if (i === 3) {
    const id = wordGameFor(session.day).id;
    if (id === "flip") return [
      tr("Read the hint, then tap the letters in order to spell the word."),
      tr("You get 6 words and 60 seconds."),
      tr("The first 4 words are 150 points. The last 2 are 200."),
      tr("Skip sends a word to the end if time remains.")
    ];
    if (id === "bridge") return [
      LANG === "es" ? tr("This game is in English.") : null,
      tr("Type the one word that finishes the first word and starts the second."),
      tr("It is not a word that blends both meanings."),
      tr("You get 6 puzzles and 75 seconds. The first 4 are 150 points. The last 2 are 200.")
    ].filter(Boolean);
    if (id === "conn") {
      const groups = (session.set.connections && session.set.connections.groups) || [];
      const n = (groups[0] && groups[0].words && groups[0].words.length) || 3;
      if (n === 3 && groups.length === 3) return [
        tr("Tap 3 words that belong together, then tap Submit."),
        tr("Find all 3 groups of 3. The groups are worth 300, 300, and 400 points."),
        tr("3 wrong guesses ends the round. You have 90 seconds.")
      ];
      const pts = groups.map(g => g.pts).join(", ");
      const lines = [
        tr("Tap {0} words that belong together, then tap Submit.", n),
        tr("Find all {0} groups of {1}. The groups are worth {2} points.", groups.length || 4, n, pts),
        tr("3 wrong guesses ends the round. You have 90 seconds.")
      ];
      if (session && session.key === "2026-12-30") lines.splice(2, 0, tr("Group names stay hidden until you solve that group."));
      return lines;
    }
    if (id === "odd") {
      if (session && session.key === "2026-12-31") return [
        tr("Read each question and tap the one answer that does not belong."),
        tr("You get 8 puzzles and 60 seconds."),
        tr("The first 4 puzzles are worth 100 points each. The last 4 are worth 150 each."),
        tr("Skipped puzzles come back at the end if time remains.")
      ];
      return [
        tr("Four words appear. Tap the one word that does not belong."),
        tr("You get 8 puzzles and 60 seconds."),
        tr("The first 4 puzzles are 100 points. The last 4 are 150.")
      ];
    }
    const mode = window.Answers && Answers.anagramMode(key);
    const scoreLine = mode === "dec22" || mode === "dec27" || mode === "jan01"
      ? tr("3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 60% of the common-word points.")
      : mode === "eased"
      ? tr("3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 80% of the common-word points.")
      : window.Answers && Answers.anagramStrict(key)
      ? tr("3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 92.5% of the common-word points.")
      : tr("3 letters = 10, 4 = 25, 5 = 50, 6 = 100.");
    return [
      LANG === "es" ? tr("This game is in English.") : null,
      tr("Tap letters to make as many 3–6 letter words as you can, then Submit."),
      tr("You have 60 seconds. Wrong guesses cost nothing."),
      scoreLine
    ].filter(Boolean);
  }
  if (riddleDay(key)) {
    const info = riddleIntroInfo(type);
    const lines = [];
    if (info && info.rule) lines.push(info.rule);
    if (memoryMatchDay(key)) memoryHowtoLines(key).forEach(line => lines.push(line));
    else if (cityStreetDay(key)) {
      lines.push(tr("Two pictures stay on screen. Find the 8 differences between them."));
      lines.push(tr("Double-tap each difference to mark it. A single tap does not count."));
    } else if (reactionTapDay(key)) {
      lines.push(tr("Blue circles pop up and shrink. Tap each blue circle before it vanishes."));
      lines.push(tr("Red circles are decoys. Tapping a red circle costs points."));
    } else if (sliceItDay(key)) {
      lines.push(tr("Drag one straight line across the shape to split it into two equal halves."));
      lines.push(tr("You can move the line as often as you like. Lifting your finger does not lock it in."));
      lines.push(tr("Tap Confirm when the cut looks even."));
    } else if (crowdGuessDay(key)) {
      lines.push(tr("Watch the crowd flash for a few seconds, then it hides."));
      lines.push(tr("Guess how many dots you saw. Some rounds ask for every dot. Other rounds ask for one color."));
      lines.push(tr("Drag the slider to your guess. It starts at 0. Then lock it in."));
    } else if (ruleBreakerDay(key)) {
      lines.push(tr("Each round shows 3 example pictures that follow a secret rule."));
      lines.push(tr("Look at the 4 choices and tap the one picture that follows the same rule."));
    } else {
      const extraText = nodeText(introText("think")).replace(/\s+/g, " ").trim();
      if (extraText && lines.every(line => extraText.indexOf(line) < 0 && line.indexOf(extraText) < 0)) lines.push(extraText);
    }
    lines.push(tr("Worth up to ") + (catCapFor(key, 4) === 1000 ? tr("1,000 points") : tr("{0} points", fmt(catCapFor(key, 4)))) + ".");
    return lines.length ? lines : [tr("Read the directions, then tap Start.")];
  }
  if (memoryMatchDay(key)) return memoryHowtoLines(key);
  if (cityStreetDay(key)) return [
    tr("Two pictures stay on screen. Find the 8 differences between them."),
    tr("Double-tap each difference to mark it. A single tap does not count."),
    tr("You have 45 seconds. Up to 1,000 points.")
  ];
  if (reactionTapDay(key)) return [
    tr("Blue circles pop up and shrink. Tap each blue circle before it vanishes."),
    tr("Red circles are decoys. Tapping a red circle costs points."),
    tr("There are 3 rounds, worth up to 1,000 points.")
  ];
  if (pathRecallDay(key) || (window.EagleEye && EagleEye.on && EagleEye.on(key))) {
    if (window.EagleEye && EagleEye.soloPath && EagleEye.soloPath(key)) return [
      tr("Watch the squares light up, then tap them back in the same order."),
      tr("A wrong tap ends the round. Later rounds add more squares."),
      tr("Up to 1,000 points.")
    ];
    if (pathRecallDay(key)) return [
      tr("Watch the path light up one square at a time, then tap the squares in the same order."),
      tr("Then Track the Dot: follow the orange dots and tap them when they stop."),
      tr("Up to 1,000 points.")
    ];
    return [
      tr("Cup Shuffle: watch the cup with the ball, then tap that cup when the cups stop."),
      tr("Track the Dot: follow the orange dots and tap them when they stop."),
      tr("Up to 1,000 points.")
    ];
  }
  return [
    tr("Two puzzles. Read each one, then type or tap your answer."),
    tr("You get one submission for each puzzle."),
    tr("Up to 1,000 points.")
  ];
}
function howtoExample(i) {
  if (i === 0) return worldExample();
  if (i === 1) return timeExample();
  if (i === 2) return spotExample();
  if (i === 4) return thinkExample();
  if (i !== 3) return null;
  const id = wordGameFor(session.day).id;
  if (id === "bridge") {
    const box = h("div", { class: "howto-example", "data-example": "bridge" });
    box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
    const snap = h("div", { class: "howto-snap", "aria-hidden": "true" });
    snap.append(h("div", { class: "bridge howto-bridge" },
      h("span", {}, "SUN"), h("span", { class: "gap" }, "?"), h("span", {}, "POT")));
    snap.append(h("div", { class: "txt right howto-bridge-answer" }, "FLOWER"));
    box.append(snap);
    box.append(h("p", { class: "howto-example__cap" }, tr("SUN + FLOWER = SUNFLOWER. FLOWER + POT = FLOWERPOT.")));
    return box;
  }
  if (id === "flip") {
    const box = h("div", { class: "howto-example", "data-example": "flip" });
    box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
    const es = LANG === "es";
    const hint = es ? "Una fruta cítrica" : "A citrus fruit";
    const scramble = es ? ["N", "Ó", "M", "I", "L"] : ["M", "O", "L", "N", "E"];
    const answer = es ? "LIMÓN" : "LEMON";
    const snap = h("div", { class: "howto-flip", "aria-hidden": "true" });
    snap.append(h("div", { class: "hint" }, h("span", { class: "badge" }, tr("definition")), " ", hint));
    const tiles = h("div", { class: "tiles" });
    scramble.forEach(c => tiles.append(h("button", { class: "tile", type: "button", tabindex: "-1" }, c)));
    const slots = h("div", { class: "slots right" });
    answer.split("").forEach(c => slots.append(h("span", { class: "slot on" }, c)));
    snap.append(tiles, slots);
    box.append(snap);
    return box;
  }
  if (id === "conn") {
    const box = h("div", { class: "howto-example", "data-example": "conn" });
    box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
    const snap = h("div", { class: "howto-snap", "aria-hidden": "true" });
    const groupPts = (((session.set.connections || {}).groups || [])[0] || {}).pts || 300;
    const solved = h("div", { class: "solved" }, h("div", { class: "group g0" }, h("b", {}, (LANG === "es" ? "Colores" : "Colors") + " · " + groupPts), h("span", {}, "RED, BLUE, GREEN")));
    const grid = h("div", { class: "grid3 howto-grid" });
    ["RED", "BLUE", "GREEN", "DOG", "CAT", "SUN"].forEach(w => grid.append(h("button", { class: "wtile" + (w === "RED" || w === "BLUE" || w === "GREEN" ? " sel" : ""), type: "button", tabindex: "-1" }, w)));
    snap.append(solved, grid);
    box.append(snap);
    box.append(h("p", { class: "howto-example__cap" }, tr("RED, BLUE, GREEN are one group: colors.")));
    return box;
  }
  if (id === "odd") {
    const box = h("div", { class: "howto-example", "data-example": "odd" });
    box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
    const snap = h("div", { class: "howto-snap", "aria-hidden": "true" });
    snap.append(h("p", { class: "prompt howto-prompt" }, tr("Which one doesn't belong?")));
    const opts = h("div", { class: "options two" });
    ["APPLE", "PEAR", "CARROT", "BANANA"].forEach(w => opts.append(h("button", { class: "opt" + (w === "CARROT" ? " right" : ""), type: "button", tabindex: "-1" }, w + (w === "CARROT" ? " ✓" : ""))));
    snap.append(opts);
    box.append(snap);
    box.append(h("p", { class: "howto-example__cap" }, tr("APPLE, PEAR, CARROT, BANANA. Carrot does not belong.")));
    return box;
  }
  if (id === "anag") {
    const box = h("div", { class: "howto-example", "data-example": "anag" });
    box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
    const snap = h("div", { class: "howto-snap howto-anag", "aria-hidden": "true" });
    const slots = h("div", { class: "slots" });
    "PLANET".split("").forEach((c, k) => slots.append(h("span", { class: "slot" + (k < 4 ? " on" : "") }, k < 4 ? c : "")));
    const tiles = h("div", { class: "tiles" });
    "PLANET".split("").forEach((c, k) => tiles.append(h("button", { class: "tile" + (k < 4 ? " used" : ""), type: "button", tabindex: "-1" }, c)));
    snap.append(slots, tiles, h("div", { class: "found" }, h("span", { class: "chip" }, "PLAN +10")));
    box.append(snap);
    box.append(h("p", { class: "howto-example__cap" }, tr("Letters PLANET can make PLAN, LANE, and PLANET.")));
    return box;
  }
  return null;
}
function thinkKind() {
  const key = session && session.key;
  if (!key) return null;
  if (ruleBreakerDay(key)) return "rule";
  if (sliceItDay(key)) return "slice";
  if (crowdGuessDay(key)) return "crowd";
  if (memoryMatchDay(key)) return "memory";
  if (cityStreetDay(key)) return "city";
  if (reactionTapDay(key)) return "tap";
  if (pathRecallDay(key)) return "path";
  if (eagleDay(key)) return "cups";
  return null;
}
function thinkExample(kind) {
  kind = kind || thinkKind();
  if (!kind || kind === "rule" || kind === "slice" || kind === "crowd") return null;
  const box = h("div", { class: "howto-example", "data-example": kind });
  box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
  const snap = h("div", { class: "howto-snap howto-snap--" + kind, "aria-hidden": "true" });
  if (kind === "memory") {
    snap.append(h("p", { class: "mm-msg good" }, tr("Pair found!")));
    const grid = h("div", { class: "mm-grid howto-mm" });
    [["🍎", "matched"], ["🍎", "matched"], ["🌙", "down"], ["⭐", "down"]].forEach(([emoji, state]) => {
      const card = h("button", { class: "mm-card" + (state === "down" ? "" : " up matched"), type: "button", tabindex: "-1" });
      const face = h("span", { class: "mm-face" }, h("span", { class: "mm-emoji" }, emoji));
      card.append(h("span", { class: "mm-inner" }, h("span", { class: "mm-back" }, "⚡"), face));
      grid.append(card);
    });
    snap.append(grid);
  } else if (kind === "path") {
    snap.append(h("p", { class: "ee-status" }, tr("Your turn")));
    const grid = h("div", { class: "pr-grid pr-grid-3 pr-grid-3x4 howto-path" });
    grid.style.gridTemplateColumns = "repeat(3, 1fr)";
    for (let i = 0; i < 12; i++) {
      const cell = h("button", { class: "pr-cell" + (i === 1 || i === 5 ? " ok" : ""), type: "button", tabindex: "-1" }, i === 1 ? "1" : i === 5 ? "2" : "");
      grid.append(cell);
    }
    snap.append(grid);
  } else if (kind === "tap") {
    snap.append(h("p", { class: "rt-status" }, tr("Tap the blue circles")));
    const arena = h("div", { class: "rt-arena howto-tap" });
    const blue = h("button", { class: "rt-dot rt-yes", type: "button", tabindex: "-1", "data-kind": "good" }, h("span", { class: "rt-dot-vis" }));
    const red = h("button", { class: "rt-dot", type: "button", tabindex: "-1", "data-kind": "bad" }, h("span", { class: "rt-dot-vis" }));
    blue.style.left = "18%"; blue.style.top = "22%"; blue.style.width = "64px"; blue.style.height = "64px";
    red.style.left = "58%"; red.style.top = "38%"; red.style.width = "52px"; red.style.height = "52px";
    blue.querySelector(".rt-dot-vis").style.width = "48px";
    blue.querySelector(".rt-dot-vis").style.height = "48px";
    red.querySelector(".rt-dot-vis").style.width = "40px";
    red.querySelector(".rt-dot-vis").style.height = "40px";
    arena.append(blue, red);
    snap.append(arena);
  } else if (kind === "city") {
    snap.append(h("p", { class: "cs-tip" }, tr("Double-tap each difference")));
    const scenes = h("div", { class: "cs-scenes cs-row howto-city" });
    const key = session.key;
    const left = window.CityStreet && CityStreet.drawScene ? CityStreet.drawScene(key, "a") : "";
    const right = window.CityStreet && CityStreet.drawScene ? CityStreet.drawScene(key, "b") : "";
    const scene = window.CityStreet && CityStreet.sceneFor ? CityStreet.sceneFor(key) : null;
    const spot = scene && scene.diffs && scene.diffs[0];
    const mark = spot ? '<circle cx="' + spot.x + '" cy="' + spot.y + '" r="' + (spot.r || 16) + '" fill="none" stroke="#1F9D55" stroke-width="4"/>' : "";
    [left, right].forEach(svg => {
      const fig = h("div", { class: "cs-scene" });
      if (svg) fig.innerHTML = '<svg viewBox="0 0 320 240" width="100%" aria-hidden="true">' + svg + mark + "</svg>";
      scenes.append(fig);
    });
    snap.append(scenes, h("p", { class: "howto-example__cap" }, tr("A found difference is marked on both pictures.")));
  } else if (kind === "cups") {
    snap.append(h("p", { class: "ee-status ok" }, tr("The ball is under this cup")));
    const row = h("div", { class: "howto-cups" });
    [0, 1, 2].forEach(n => row.append(h("div", { class: "howto-cup" + (n === 1 ? " on" : "") }, h("span", {}, n === 1 ? "●" : ""))));
    snap.append(row);
  }
  box.append(snap);
  return box;
}
function worldExample() {
  const es = LANG === "es";
  const place = es ? "Reikiavik, Islandia" : "Reykjavík, Iceland";
  const box = h("div", { class: "howto-example", "data-example": "world" });
  box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
  const snap = h("div", { class: "howto-snap howto-world", "aria-hidden": "true" });
  snap.append(h("p", { class: "prompt wr-prompt howto-prompt" }, tr("Where is "), h("b", { class: "hl" }, place), tr("?")));
  const mapEl = h("div", { class: "lmap" });
  snap.append(h("div", { class: "map-wrap" }, mapEl, h("div", { class: "map-hint" }, tr("Spin to put the ✛ on your guess, then Lock in"))));
  snap.append(h("button", { class: "btn primary big", type: "button", tabindex: "-1" }, tr("📍 Lock in pin")));
  snap.append(h("p", { class: "fb ans-pop good" }, tr("{0} km away → +{1}", "18", "450")));
  box.append(snap);
  return box;
}
function mountHowtoGlobe() {
  const el = document.querySelector(".howto-world .lmap");
  if (!el || el.dataset.ready) return;
  el.dataset.ready = "1";
  const target = { name: LANG === "es" ? "Reikiavik, Islandia" : "Reykjavík, Iceland", lat: 64.15, lon: -21.94 };
  const guess = { lat: 64.28, lon: -21.72 };
  try {
    const api = window.d3 && window.d3.geoOrthographic && window.topojson && window.WORLD_ATLAS_110M ? globeMap(el, () => {}) : svgMap(el, () => {});
    const show = () => { if (api && api.reveal) api.reveal(target, guess); };
    requestAnimationFrame(() => requestAnimationFrame(show));
    setTimeout(show, 250);
  } catch (e) {}
}
function timeExample() {
  const es = LANG === "es";
  const events = es
    ? [["✉️", "Sale el primer sello postal", "1840"], ["🌐", "Se publica el primer sitio web", "1991"], ["📚", "Nace Wikipedia", "2001"]]
    : [["✉️", "First postage stamp issued", "1840"], ["🌐", "First website goes live", "1991"], ["📚", "Wikipedia launches", "2001"]];
  const box = h("div", { class: "howto-example", "data-example": "history" });
  box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
  const snap = h("div", { class: "howto-snap howto-time", "aria-hidden": "true" });
  snap.append(h("p", { class: "prompt howto-prompt" }, tr("Drag the cards into order — "), h("b", {}, tr("earliest at top, latest at bottom")), "."));
  const play = h("div", { class: "timeline" });
  [1, 2, 0].forEach(i => {
    const e = events[i];
    play.append(h("div", { class: "card" }, h("div", { class: "pic" }, e[0]), h("div", { class: "cap" }, e[1]), h("div", { class: "grip", "aria-hidden": "true" }, "⠿")));
  });
  snap.append(h("p", { class: "drag-hint" }, tr("☝️ Touch and drag to reorder")), play);
  snap.append(h("button", { class: "btn primary big", type: "button", tabindex: "-1" }, tr("Lock in order")));
  const locked = h("div", { class: "timeline locked" });
  events.forEach(e => locked.append(h("div", { class: "card tw-right" }, h("div", { class: "pic" }, e[0]), h("div", { class: "cap" }, e[1]), h("div", { class: "yr" }, e[2]), h("span", { class: "tw-card-mark", "aria-hidden": "true" }, "✓"))));
  snap.append(locked, h("p", { class: "tw-answer-sum" }, tr("{0} of {1} in the right spot", "3", "3")));
  box.append(snap);
  return box;
}
function spotExample() {
  const es = LANG === "es";
  const box = h("div", { class: "howto-example", "data-example": "sports" });
  box.append(h("p", { class: "howto-example__kicker" }, tr("Example")));
  const snap = h("div", { class: "howto-snap howto-spot", "aria-hidden": "true" });
  const block = (label, node) => {
    const wrap = h("div", { class: "howto-spot-block" });
    wrap.append(h("p", { class: "howto-spot-label" }, label), node);
    return wrap;
  };
  const mc = h("div", {});
  mc.append(h("p", { class: "prompt howto-prompt" }, es ? "¿Qué océano es el más grande?" : "Which ocean is the largest?"));
  const mcOpts = h("div", { class: "options" });
  (es ? ["Atlántico", "Pacífico", "Índico", "Ártico"] : ["Atlantic", "Pacific", "Indian", "Arctic"]).forEach((name, i) => mcOpts.append(h("button", { class: "opt" + (i === 1 ? " right" : ""), type: "button", tabindex: "-1" }, name + (i === 1 ? " ✓" : ""))));
  mc.append(mcOpts);
  const multi = h("div", {});
  multi.append(h("p", { class: "prompt howto-prompt" }, es ? "¿Cuáles de estos son planetas?" : "Which of these are planets?"));
  multi.append(h("p", { class: "drag-hint" }, tr("Tap every correct answer, then tap Submit.")));
  const multiOpts = h("div", { class: "options multi-options" });
  [[es ? "Marte" : "Mars", true], [es ? "La Luna" : "The Moon", false], [es ? "Venus" : "Venus", true], [es ? "El Sol" : "The Sun", false]].forEach(([name, ok]) => {
    multiOpts.append(h("button", { class: "opt multi-opt" + (ok ? " right" : ""), type: "button", tabindex: "-1" },
      h("span", { class: "multi-box", "aria-hidden": "true" }, ok ? "✓" : ""),
      h("span", { class: "multi-label" }, name)));
  });
  multi.append(multiOpts, h("button", { class: "btn primary", type: "button", tabindex: "-1" }, tr("Submit")));
  const match = h("div", {});
  match.append(h("p", { class: "prompt howto-prompt" }, es ? "Empareja cada actor con su personaje." : "Match each actor to the character."));
  const board = h("div", { class: "match-board" });
  const left = h("div", { class: "match-col match-left" });
  const right = h("div", { class: "match-col match-right" });
  const actors = es ? ["Judy Garland", "Harrison Ford"] : ["Judy Garland", "Harrison Ford"];
  const roles = es ? ["Dorothy", "Indiana Jones"] : ["Dorothy", "Indiana Jones"];
  actors.forEach((name, i) => left.append(h("button", { class: "match-chip match-paired", type: "button", tabindex: "-1", style: "--match-c:" + (i ? "#ffe600" : "#00f0ff") }, h("span", { class: "match-num" }, String(i + 1)), h("span", { class: "match-label" }, name))));
  roles.forEach((name, i) => right.append(h("button", { class: "match-chip match-paired", type: "button", tabindex: "-1", style: "--match-c:" + (i ? "#ffe600" : "#00f0ff") }, h("span", { class: "match-num" }, String(i + 1)), h("span", { class: "match-label" }, name))));
  board.append(left, right);
  match.append(board);
  const reveal = h("div", {});
  reveal.append(h("p", { class: "prompt howto-prompt" }, es ? "¿Quién es esta persona?" : "Who is this person?"));
  const clues = h("div", { class: "reveal-clues" });
  (es
    ? ["Pista 1 de 2  Pintó la Mona Lisa.", "Pista 2 de 2  También diseñó máquinas voladoras."]
    : ["Clue 1 of 2  He painted the Mona Lisa.", "Clue 2 of 2  He also designed flying machines."]).forEach(text => clues.append(h("p", { class: "reveal-clue" }, text)));
  reveal.append(clues, h("div", { class: "txt right howto-bridge-answer" }, es ? "Leonardo da Vinci" : "Leonardo da Vinci"), h("button", { class: "btn clue-btn", type: "button", tabindex: "-1" }, tr("Next clue")));
  snap.append(
    block(es ? "Opción múltiple" : "Multiple choice", mc),
    block(es ? "Elige todas" : "Pick all", multi),
    block(es ? "Emparejar" : "Match", match),
    block(es ? "Pistas" : "Clue reveal", reveal)
  );
  box.append(snap);
  return box;
}
function introCard(i, type, mode, go) {
  const c = catsFor(session.key)[i];
  const wg = i === 3 ? wordGameFor(session.day) : null;
  const name = wg ? wg.name : c.name;
  const info = riddleIntroInfo(type) || INTRO_CARDS[type] || INTRO_CARDS["think:puzzles"];
  const body = screen(c.icon + " " + c.name, wg ? tr("Rotates daily · today's format below") : null);
  const cap = catCapFor(session.key, i);
  const chips = (info.chips || []).map(s => h("span", { class: "wg-chip" }, tr(s)));
  if (wg) chips.unshift(h("span", { class: "wg-chip" }, "⏱ " + tr("{0} seconds", WG_SECS[wg.id])));
  chips.push(h("span", { class: "wg-chip" }, cap === 1000 ? tr("Up to 1,000 pts") : tr("Up to {0} pts", fmt(cap))));
  const lines = howtoList(howtoLines(i, type));
  const card = h("div", { class: "intro intro1 howto-card", "data-intro-type": type },
    h("div", { class: "big-ic intro1__ic" }, ic(c.icon, c.img)),
    wg ? h("div", { class: "intro1__name" }, wg.name) : null,
    h("p", { class: "intro1__tag" }, tr("How to play")),
    lines,
    howtoExample(i),
    h("div", { class: "intro1__chips" }, chips));
  if (i === 4 && memoryMatchDay(session.key) && window.MemoryMatch && MemoryMatch.PEEK_LINE) {
    const peekText = MemoryMatch.peekLine ? MemoryMatch.peekLine(session.key, LANG === "es") : MemoryMatch.PEEK_LINE;
    card.insertBefore(h("p", { class: "mm-peek-callout", role: "note" }, h("span", { class: "mm-peek-ic", "aria-hidden": "true" }, "👀"), " ",
      h("b", {}, tr(MemoryMatch.PEEK_HEAD)), " ", h("b", {}, LANG === "es" ? peekText : tr(peekText))), lines);
  }
  body.append(card);
  if (i === 0) setTimeout(mountHowtoGlobe, 40);
  const bar = actionBar(body);
  const born = performance.now();
  let done = false;
  const finish = () => { if (done) return; done = true; go(); };
  nextBtn(bar, tr("Start {0}", name), finish, 700);
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
function catIntroLegacy(i, start) {
  const c = catsFor(session.key)[i];
  if (i === 3) {
    const wg = wordGameFor(session.day);
    const body = screen(c.icon + " " + c.name, tr("Rotates daily · today's format below"));
    body.append(h("div", { class: "wg-intro" },
      h("small", { class: "wg-intro__label" }, tr("Today's word game")),
      h("div", { class: "wg-intro__name" }, wg.name),
      h("p", { class: "wg-intro__sub" }, wg.id === "conn" && session.set && session.set.connections && session.set.connections.groups ? tr("Find {0} groups of {1} · 90 seconds", session.set.connections.groups.length, (session.set.connections.groups[0].words || []).length || 3) : wg.sub),
      h("div", { class: "wg-intro__chips" }, h("span", { class: "wg-chip" }, "⏱ " + tr("{0} seconds", WG_SECS[wg.id])), h("span", { class: "wg-chip" }, tr("Up to 1,000 pts"))),
      h("div", { class: "wg-intro__how" }, h("b", {}, tr("How it works")), introText("word"))));
    nextBtn(actionBar(body), tr("Start {0}", wg.name), () => { session.inProgress = i; session.partial = 0; session.partialCat = i; save(); start(); });
    return;
  }
  const blurb = c.id === "world" || c.id === "history" || c.id === "sports" ? tr(catBlurb(c.id)) : c.desc;
  const body = screen(c.icon + " " + c.name, blurb);
  const cap = catCapFor(session.key, i);
  const worth = cap === 1000 ? tr("1,000 points") : tr("{0} points", fmt(cap));
  body.append(h("div", { class: "intro" }, h("div", { class: "big-ic" }, ic(c.icon, c.img)), h("p", {}, tr("Worth up to "), h("b", {}, worth), "."), introText(c.id)));
  nextBtn(body, tr("Start {0}", i === 3 ? wordGameFor(session.day).name : c.name), () => { session.inProgress = i; session.partial = 0; session.partialCat = i; save(); start(); });
}
function introText(id) {
  const worldDay = worldPlan(session && session.set && session.set.worldRush);
  const historyDay = historyPlan(session && session.set && session.set.history);
  const sportsDay = session && session.set && Array.isArray(session.set.sports) ? session.set.sports : [];
  const celebDay = sportsDay.some(q => q && CELEB_KINDS.has(q.kind));
  const t = {
    world: worldDay.count === 2 && !worldDay.third
      ? tr("Drop a pin as close as you can to two places (up to 500 pts each — 0 at 4,000 km+). Spin the globe to put the ✛ on your guess, then hit Lock in. 45 seconds per pin.")
      : tr("Drop a pin as close as you can to two cities (up to 450 pts each — 0 at 4,000 km+), then answer one geography question (100 pts). Spin the globe to put the ✛ on your guess, then hit Lock in. 45 seconds per pin."),
    history: historyDay.length === 1 && historyDay[0].solo
      ? tr("Drag one set of 5 picture cards into chronological order, earliest first (top on phones, left on wider screens). One round, 45 seconds, up to 1,000 pts. Partial credit for every correctly ordered pair.")
      : tr("Drag the picture cards into chronological order, earliest first (top on phones, left on wider screens). Round 1: 4 events in 45s (400 pts). Round 2: 5 events in 45s (600 pts). Partial credit for every correctly ordered pair."),
    sports: celebDay
      ? tr("Three questions of rising difficulty: 250, 350, then 400 points. They can be about athletes or celebrities: actors, singers, artists, and reality TV. Matching and ordering questions give partial credit for each one you get right.")
      : tr("Three questions of rising difficulty: 250, 350, then 400 points. Matching and ordering questions give partial credit for each one you get right."),
    word: { flip: tr("Unscramble 6 medium–hard words using the hint (definition, synonym, antonym or riddle). Tap letters to spell; correct answers auto-advance. First 4 words 150 pts, last 2 worth 200. 60 seconds."),
      bridge: tr("Find the middle word that finishes the first word and starts the second, e.g. SUN _ HOUSE → LIGHT (sunlight, lighthouse). It is NOT a word that blends both meanings. 6 puzzles: the first 4 are worth 150 pts, the last 2 are worth 200. 75 seconds."),
      conn: (() => {
        const groups = (session.set.connections && session.set.connections.groups) || [];
        const n = (groups[0] && groups[0].words && groups[0].words.length) || 3;
        if (n === 3 && groups.length === 3) return tr("Sort 9 words into 3 groups of 3. Groups are worth 300, 300 and 400. Three wrong guesses ends the round. 90 seconds.");
        const total = groups.reduce((s, g) => s + ((g.words && g.words.length) || 0), 0) || 16;
        const pts = groups.map(g => g.pts).join(", ");
        return tr("Sort {0} words into {1} groups of {2}. Groups are worth {3}. Three wrong guesses ends the round. 90 seconds.", total, groups.length || 4, n, pts);
      })(),
      odd: tr("8 sets of four words — tap the one that doesn't belong. 4 medium (100 pts) then 4 hard (150 pts). 60 seconds."),
      anag: (window.Answers && (Answers.anagramMode(session.key) === "dec22" || Answers.anagramMode(session.key) === "dec27" || Answers.anagramMode(session.key) === "jan01")
        ? tr("Make as many 3–6 letter words as you can from 6 letters in 60 seconds. 3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 60% of the common-word points. No penalty for wrong guesses.")
        : window.Answers && Answers.anagramMode(session.key) === "eased"
        ? tr("Make as many 3–6 letter words as you can from 6 letters in 60 seconds. 3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 80% of the common-word points. No penalty for wrong guesses.")
        : window.Answers && Answers.anagramStrict(session.key)
        ? tr("Make as many 3–6 letter words as you can from 6 letters in 60 seconds. 3 letters = 10, 4 = 30, 5 = 70, 6 = 150. A full 1,000 takes about 92.5% of the common-word points. No penalty for wrong guesses.")
        : tr("Make as many 3–6 letter words as you can from 6 letters in 60 seconds. 3 letters = 10, 4 = 25, 5 = 50, 6 = 100. No penalty for wrong guesses.")) },
    think: riddleDay(session.key)
      ? riddleIntroText()
      : (memoryMatchDay(session.key) && window.MemoryMatch && MemoryMatch.hardOn && MemoryMatch.hardOn(session.key))
      ? MemoryMatch.introFor(1000, LANG === "es", session.key)
      : memoryMatchDay(session.key)
      ? tr(window.MemoryMatch ? MemoryMatch.INTRO : "16 face-down cards hide 8 pairs. You get a 1.5-second peek at the whole board, then the cards flip and the 60-second clock starts. Tap two cards at a time. Each pair is 100 points. Clear the board to earn up to 200 more for time left. Your first 4 misses are free; after that each miss costs 15. Up to 1,000 points.")
      : (window.CityStreet && CityStreet.on(session.key))
      ? tr(CityStreet.introFor ? CityStreet.introFor(session.key) : CityStreet.INTRO)
      : (window.ReactionTap && ReactionTap.on(session.key))
      ? tr(ReactionTap.introFor ? ReactionTap.introFor(session.key) : ReactionTap.INTRO)
      : (window.EagleEye && EagleEye.on(session.key))
      ? ((EagleEye.soloPath && EagleEye.soloPath(session.key)) || (EagleEye.dotsOnly && EagleEye.dotsOnly(session.key)) ? eagleGameRules() : tr("Puzzle 1, {0}, is worth {1} points. {2} {3} Puzzle 2, {4}, is worth {5} points. {6} {7}",
        tr(EagleEye.firstName ? EagleEye.firstName(session.key) : "Cup Shuffle"), EagleEye.roundPoints(session.key)[0],
        tr((EagleEye.firstHow ? EagleEye.firstHow(session.key) : EagleEye.CUPS_HOW)[0]), tr((EagleEye.firstHow ? EagleEye.firstHow(session.key) : EagleEye.CUPS_HOW)[1]),
        tr("Track the Dot"), EagleEye.roundPoints(session.key)[3] + EagleEye.roundPoints(session.key)[4],
        tr("Follow the orange dots."), tr("Tap them when they stop.")))
      : tr("Two puzzles worth 400 and 600 points, {0} seconds each. You get ONE submission each — think before you lock it in.", THINK_SECS)
  }[id];
  if (id === "think" && memoryMatchDay(session.key) && window.MemoryMatch && MemoryMatch.PEEK_LINE) {
    // The peek is the whole game: call it out above the rules (Luke, Nov 30). From Dec 27 the peek is 2.0 s.
    const peekText = MemoryMatch.peekLine ? MemoryMatch.peekLine(session.key, LANG === "es") : MemoryMatch.PEEK_LINE;
    return h("div", { class: "mm-intro" },
      h("p", { class: "mm-peek-callout", role: "note" }, h("span", { class: "mm-peek-ic", "aria-hidden": "true" }, "👀"), " ",
        h("b", {}, tr(MemoryMatch.PEEK_HEAD)), " ", h("b", {}, LANG === "es" ? peekText : tr(peekText))),
      h("p", { class: "muted" }, t));
  }
  return h("p", { class: "muted" }, typeof t === "string" ? t : t[wordGameFor(session.day).id]);
}
function runNext() {
  const i = session.scores.length;
  if (i >= 5 || (session.previewOnly && i >= session.previewOnly)) return results();
  fieldNotePlay();
  if (i === 0 && session.inProgress == null && gcDaily() && !session.gcStarted) { session.gcStarted = true; save(); gcEvent("game_start"); } // once per daily run
  if (session.inProgress == null) recapBegin();
  const go = [worldRush, history, sports, wordChallenge, thinkFast][i];
  // Dec 16 (Luke, Dec 15, 10:18 PM): Think Fast opens directly on the Rule Breaker directions card, no intro screen.
  // Dec 17 (Luke, Dec 16, 9:44 PM): same for Memory Match alone.
  if (i === 4 && ruleBreakerAloneDay(session.key) || i === 4 && memoryDirectionsDay(session.key) || i === 4 && reactionDirectionsDay(session.key) || i === 4 && pathDirectionsDay(session.key) || i === 4 && dotsDirectionsDay(session.key) || i === 4 && sliceDirectionsDay(session.key) || i === 4 && cityDirectionsDay(session.key)) { introNoHowto = true; session.inProgress = i; session.partial = 0; session.partialCat = i; save(); return go(); }
  // Preview-only: skip=part1, or only=slot5, opens Slice It / Crowd Guess on that game's own directions card.
  if (i === 4 && PREVIEW_KEY && (crowdGuessDay(session.key) || sliceItDay(session.key)) && (/[?&]skip=part1\b/.test(location.search) || session.previewOnly === 5)) { introNoHowto = true; session.inProgress = i; session.partial = 0; session.partialCat = i; save(); return go(); }
  // Preview-only jump to Spotlight Q2 or Q3 skips the category intro. Inert without ?preview=.
  if (i === 2 && PREVIEW_KEY && session.previewOnly === 3 && /[?&]q=[23]\b/.test(location.search)) { introNoHowto = true; session.inProgress = i; session.partial = 0; session.partialCat = i; save(); return sports(); }
  catIntro(i, go);
}
function catDone(body, score, detail) {
  commitCat(score, detail);
  const committed = session.scores[session.scores.length - 1];
  const b = h("b", { "data-score": String(committed) }, fmt(committed)), quip = h("p", { class: "quip", style: "visibility:hidden" }, catQuip(committed, session.scores.length - 1));
  const doneCap = catCapFor(session.key, session.scores.length - 1);
  const card = h("div", { class: "cat-score" }, h("small", {}, tr("Category score")), b, h("small", {}, doneCap === 1000 ? "/ 1,000" : "/ " + fmt(doneCap)), quip);
  body.append(card); // quip waits until the committed number is on the card
  countUp(b, committed, 0, () => { quip.style.visibility = ""; quip.classList.add("quip-in"); });
  // The last category's own rain/confetti used to sit on the completion modal. The modal uses the day total.
  // Deflate stays on the score card. A transform on the whole game body would trap a fixed Next button.
  const previewDone = session.previewOnly && session.scores.length >= session.previewOnly;
  const runFinished = session.scores.length >= 5 || previewDone;
  if (runFinished) { setTimeout(() => { if (body.isConnected && session && (session.scores.length >= 5 || (session.previewOnly && session.scores.length >= session.previewOnly)) && !gateEnd(resultsPopup)) resultsPopup(); }, 500); }
  else categoryFx(committed, doneCap, card);
  nextBtn(body, runFinished ? tr("See final results") : tr("Next: {0} →", catsFor(session.key)[session.scores.length].name), runNext);
  setTimeout(scheduleFit, 500);
}

// ---------- maps ----------
// Spinnable orthographic globe (d3-geo + topojson-client + world-atlas / Natural Earth). No labels, no tiles.
// Each pin round starts centered on the continental USA so players do not have to spin over from Africa.
const GLOBE_HOME = { lat: 39, lon: -98 };
function globeHomeRotate() { return [-GLOBE_HOME.lon, -GLOBE_HOME.lat, 0]; }
function globeMap(el, onPick) {
  const d3 = window.d3, topo = window.WORLD_ATLAS_110M;
  const land = window.topojson.feature(topo, topo.objects.land);
  const borders = window.topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const grat = d3.geoGraticule10(), sphere = { type: "Sphere" };
  const cv = h("canvas", { class: "globe", tabindex: "0", role: "application",
    "aria-label": tr("Globe. Drag or use arrow keys to spin, plus and minus to zoom, Enter to drop a pin at the centre crosshair.") });
  el.append(cv, h("div", { class: "zbtns" },
    h("button", { type: "button", "aria-label": tr("Zoom in"), onclick: () => zoomBy(1.4) }, "+"),
    h("button", { type: "button", "aria-label": tr("Zoom out"), onclick: () => zoomBy(1 / 1.4) }, "−")));
  const ctx = cv.getContext("2d");
  const gl = window.BCGlobeGL ? window.BCGlobeGL(el, cv, () => req()) : null; // realistic WebGL layer (globe-gl.js); null → flat fallback
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.6).rotate(globeHomeRotate());
  const path = d3.geoPath(proj, ctx);
  let W = 0, H = 0, dpr = 1, base = 1, k = 1, K_MIN = 0.9, K_MAX = 24; // 24× lets small island groups (e.g. Hawaii) fill the screen
  let guess = null, target = null, locked = false, focusX = false, touched = false, raf = 0, vel = [0, 0], anim = null;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  // Flat vector style (no relief/shading/gradients): blue ocean, green land, darker-green borders (Luke's palette, Oct 27).
  const C = { sea: "#2F7DE1", land: "#5DBB63", border: "#3E8E46", coast: "#3E8E46", grat: "rgba(255,255,255,0.12)",
    guess: "#F2C230", target: "#E8582A", arc: "#FFFFFF", rim: "#1F2C7A", ring: "#1F2C7A" };
  function size() {
    // inner box (excludes the border) so the canvas fills the map exactly — no dark strips at the edges
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    if (gl) gl.size(W, H, dpr);
    base = globeBase(W, H); proj.translate([W / 2, H / 2]).scale(base * k); draw();
  }
  const visible = p => d3.geoDistance([p.lon, p.lat], [-proj.rotate()[0], -proj.rotate()[1]]) < Math.PI / 2 - 1e-3;
  function dot(p, col, r) {
    if (!visible(p)) return; const [x, y] = proj([p.lon, p.lat]);
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fillStyle = "#FFF6E8"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = C.ring; ctx.stroke();
  }
  function draw() {
    raf = 0; if (W < 2 || H < 2) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const [cx, cy] = proj.translate(), R = proj.scale();
    if (gl && gl.ready) { gl.draw(proj); // atmosphere glow + optional crisp white borders over the imagery
      const g = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.09); g.addColorStop(0, "rgba(90,160,255,0.55)"); g.addColorStop(1, "rgba(90,160,255,0)");
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.09, 0, 2 * Math.PI); ctx.moveTo(cx + R * 0.995, cy); ctx.arc(cx, cy, R * 0.995, 0, 2 * Math.PI); ctx.fillStyle = g; ctx.fill("evenodd");
      if (window.BCCoast) window.BCCoast(ctx, path, proj, k, land, W, H, req);
      if (window.MAP_BORDERS) { ctx.beginPath(); path(borders); ctx.lineWidth = 0.8; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.stroke(); }
    } else { if (gl) gl.draw(proj);
    ctx.beginPath(); path(sphere); ctx.fillStyle = C.sea; ctx.fill();
    ctx.beginPath(); path(grat); ctx.lineWidth = 0.7; ctx.strokeStyle = C.grat; ctx.stroke();
    ctx.beginPath(); path(land); ctx.fillStyle = C.land; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = C.coast; ctx.stroke();
    ctx.beginPath(); path(borders); ctx.lineWidth = 0.7; ctx.strokeStyle = C.border; ctx.stroke();
    ctx.beginPath(); path(sphere); ctx.lineWidth = 2; ctx.strokeStyle = C.rim; ctx.stroke(); }
    if (guess && target) { ctx.beginPath(); path({ type: "LineString", coordinates: [[guess.lon, guess.lat], [target.lon, target.lat]] });
      ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = C.arc; ctx.stroke(); ctx.setLineDash([]); }
    if (target) dot(target, C.target, 7);
    if (guess) dot(guess, C.guess, 6.5);
    if (!locked && (focusX || !guess)) { // aim crosshair: always visible until a pin is dropped (Lock in with no pin drops here)
      const xh = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx - 4, cy); ctx.moveTo(cx + 4, cy); ctx.lineTo(cx + 14, cy);
        ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy - 4); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + 14); ctx.stroke(); };
      xh(4.5, "rgba(255,255,255,.9)"); xh(2, "#E8582A"); }
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function rotateBy(dx, dy, pointer) { // pixels → degrees, slower when zoomed in
    // Nov 1: was 90/scale (~0.6°/px on phones + inertia → 100°+ per short drag / pole flips).
    // nov3e: 0.45°/px horiz, 0.3°/px vert on mouse; touch was a third of that, no inertia, and felt stiff.
    // nov29: modestly more rotation per pixel, plus a short coast after a flick. Touch is about half of
    // mouse (was a third). Latitude still clamped to ±70°. Coast is capped so a flick cannot flip a pole.
    // dec5: mouse was 0.55°/px, about 3× a true "grab" on desktop, so a short drag overshot by countries.
    // Mouse now never turns faster than the point under the cursor moves (57.3/base °/px). Touch unchanged.
    const touch = pointer === "touch" || pointer === "pen";
    const gx = Math.min(0.55, 57.3 / Math.max(1, base));
    const hx = touch ? 0.24 : gx, hy = touch ? 0.16 : gx * 0.65;
    const r = proj.rotate(), ddx = dx * hx / k, ddy = dy * hy / k;
    proj.rotate([r[0] + ddx, Math.max(-70, Math.min(70, r[1] - ddy)), 0]); req();
    return [ddx, -ddy]; // degrees actually applied (lat sign matches the tilt)
  }
  function zoomBy(f, ax, ay) { // optional anchor (canvas px) stays under the finger/cursor
    const a = ax != null && Math.hypot(ax - proj.translate()[0], ay - proj.translate()[1]) < proj.scale() ? proj.invert([ax, ay]) : null;
    k = Math.max(K_MIN, Math.min(K_MAX, k * f)); proj.scale(base * k);
    for (let i = 0; a && i < 3; i++) { const b = proj.invert([ax, ay]); if (!b || !isFinite(b[0])) break; const r = proj.rotate();
      proj.rotate([r[0] + (((b[0] - a[0]) + 540) % 360 - 180), Math.max(-89, Math.min(89, r[1] + b[1] - a[1])), 0]); }
    if (gl) gl.zoom(k); req(); }
  // Pointer handling: one pointer spins (tap = drop pin), two pointers pinch.
  const pts = new Map(); let start = null, last = null, pinch0 = 0, k0 = 1, moved = false, lastT = 0, wasSpinning = false;
  const TAP_PX = 7;
  cv.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // A new primary pointer with pointers still tracked means an earlier finger's up/cancel never arrived
    // (e.g. after a double-tap). Drop the stale ones so this drag is not treated as a pinch and the globe can move.
    if (e.isPrimary && pts.size) { for (const id of [...pts.keys()]) { try { if (cv.hasPointerCapture(id)) cv.releasePointerCapture(id); } catch {} } pts.clear(); start = last = null; pinch0 = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch {}
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) wasSpinning = !!anim && !locked; // a tap on a still-coasting globe just stops it (no stray pin)
    stopAnim(); vel = [0, 0];
    if (pts.size === 1) { start = last = [e.clientX, e.clientY]; moved = false; lastT = performance.now(); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); k0 = k; moved = true; }
  });
  cv.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size >= 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch0 > 0) { const rc = cv.getBoundingClientRect(); zoomBy(k0 * d / pinch0 / k, (a[0] + b[0]) / 2 - rc.left, (a[1] + b[1]) / 2 - rc.top); } return; }
    if (!start) return;
    if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > TAP_PX) moved = true;
    if (!moved) return;
    const dx = e.clientX - last[0], dy = e.clientY - last[1], now = performance.now(), dt = Math.max(8, now - lastT);
    touched = true; rotateBy(dx, dy, e.pointerType);
    vel[0] = vel[0] * 0.35 + (dx / dt) * 0.65;
    vel[1] = vel[1] * 0.35 + (dy / dt) * 0.65;
    last = [e.clientX, e.clientY]; lastT = now;
  });
  const end = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
    if (pts.size === 1) { const p = [...pts.values()][0]; start = last = p; pinch0 = 0; moved = true; vel = [0, 0]; return; } // finishing a pinch never drops a pin
    if (pts.size) return;
    if (e.type === "pointerup" && !moved && start) { if (!wasSpinning) tapAt(e.clientX, e.clientY); }
    else if (e.type === "pointerup" && moved) {
      // dec5: the velocity is only "live" if the finger/mouse was still moving when it lifted. Dragging the
      // place under the ✛, holding still, then letting go used to replay the old flick (up to ~19° on desktop).
      if (performance.now() - lastT > 80) vel = [0, 0];
      coast(e.pointerType);
    }
    wasSpinning = false;
    start = null;
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  // Capture lost without an up/cancel (browser took over the gesture): forget that pointer so it cannot stay "down".
  cv.addEventListener("lostpointercapture", e => { if (pts.has(e.pointerId)) end({ pointerId: e.pointerId, type: "lostpointercapture" }); });
  // The map is never selectable: no text/element selection, no image drag, no double-click selection.
  for (const t of ["selectstart", "dragstart", "dblclick"]) cv.addEventListener(t, e => e.preventDefault());
  el.addEventListener("selectstart", e => e.preventDefault()); el.addEventListener("dragstart", e => e.preventDefault());
  function stopAnim() { if (anim) cancelAnimationFrame(anim); anim = null; }
  function stopSpin() { if (!locked) stopAnim(); vel = [0, 0]; } // Lock in / pin: freeze exactly what the player sees
  // Light momentum after a drag. High friction, short glide, hard cap on residual degrees
  // so the globe is not floaty and cannot flip over a pole.
  function coast(pointer) {
    const speed = Math.hypot(vel[0], vel[1]);
    // dec5: tamer glide (was 0.04 floor, 1.1 px/ms cap, 0.88 friction, 36° cap → flings of 2,000+ km).
    if (speed < 0.15) { vel = [0, 0]; return; } // px/ms: a slow or careful lift should just stop
    const maxPx = 0.6; // cap a wild flick
    if (speed > maxPx) { vel[0] *= maxPx / speed; vel[1] *= maxPx / speed; }
    stopAnim();
    let leftover = 8 / k; // max residual degrees (less when zoomed in)
    let tPrev = performance.now();
    const step = now => {
      const dt = Math.min(32, Math.max(8, now - tPrev)); tPrev = now;
      vel[0] *= Math.pow(0.78, dt / 16.67);
      vel[1] *= Math.pow(0.78, dt / 16.67);
      if (locked || Math.hypot(vel[0], vel[1]) < 0.03 || leftover <= 0.1) { vel = [0, 0]; anim = null; return; }
      const applied = rotateBy(vel[0] * dt, vel[1] * dt, pointer) || [0, 0];
      leftover -= Math.hypot(applied[0], applied[1]);
      anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  // dec5: wheel deltas normalised (line/page modes, e.g. Firefox mice) and capped per event so one notch or a
  // trackpad burst cannot jump the zoom; trackpad pinch (ctrlKey) gets its own gentler-per-pixel rate.
  cv.addEventListener("wheel", e => { e.preventDefault(); const rc = cv.getBoundingClientRect();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (H || 400) : 1);
    const f = Math.max(0.8, Math.min(1.25, Math.exp(-dy * (e.ctrlKey ? 0.008 : 0.0015))));
    zoomBy(f, e.clientX - rc.left, e.clientY - rc.top); }, { passive: false });
  function pickAt(x, y) { // canvas-local px → exact lat/lng; ignores clicks off the disc
    const [cx, cy] = proj.translate(); if (Math.hypot(x - cx, y - cy) > proj.scale()) return;
    const ll = proj.invert([x, y]); if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) return;
    guess = { lat: ll[1], lon: ((ll[0] + 540) % 360) - 180 }; req(); onPick(guess);
  }
  let tap0 = null; // double-tap = zoom 2.5× at that point (the first tap's pin stays; still needs Lock in)
  function tapAt(clientX, clientY) { const r = cv.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top, now = performance.now();
    if (tap0 && now - tap0[2] < 320 && Math.hypot(x - tap0[0], y - tap0[1]) < 30) { tap0 = null; zoomBy(2.5, x, y); return; }
    tap0 = [x, y, now]; if (locked) return; pickAt(x, y); }
  cv.addEventListener("keydown", e => {
    const s = 12, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (m) { e.preventDefault(); rotateBy(m[0] * proj.scale() / 90 * 0.25, m[1] * proj.scale() / 90 * 0.25); }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.25); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(0.8); }
    else if ((e.key === "Enter" || e.key === " ") && !locked) { e.preventDefault(); stopSpin(); pickAt(W / 2, H / 2); }
  });
  cv.addEventListener("focus", () => { focusX = cv.matches(":focus-visible"); req(); });
  cv.addEventListener("blur", () => { focusX = false; req(); });
  const ro = window.ResizeObserver ? new ResizeObserver(() => size()) : null; ro ? ro.observe(el) : window.addEventListener("resize", size);
  requestAnimationFrame(size);
  function flyTo(rot, kk, ms = 900) {
    stopAnim(); const r0 = proj.rotate(), ka = k, t0 = performance.now();
    let dl = rot[0] - r0[0]; dl = ((dl + 540) % 360) - 180;
    const step = now => { const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      proj.rotate([r0[0] + dl * e, r0[1] + (rot[1] - r0[1]) * e, 0]); k = ka + (kk - ka) * e; proj.scale(base * k); draw();
      anim = t < 1 ? requestAnimationFrame(step) : null; };
    anim = requestAnimationFrame(step);
  }
  const api = { reveal(t, g) {
    locked = true; target = t; if (g) guess = g; cv.setAttribute("aria-label", tr("Globe showing the answer: {0}", t.name));
    let c = [t.lon, t.lat], kk = Math.max(k, 1.6);
    if (g) { c = d3.geoInterpolate([g.lon, g.lat], [t.lon, t.lat])(0.5);
      const half = d3.geoDistance([g.lon, g.lat], [t.lon, t.lat]) / 2; // both points within ~70% of the radius
      kk = Math.max(K_MIN, Math.min(4, 0.7 / Math.max(Math.sin(Math.min(half, Math.PI / 2 - 0.05)), 0.12))); if (half > 1.2) kk = K_MIN; }
    flyTo([-c[0], -c[1]], kk);
  },
    aim() { stopSpin(); if (!locked && !guess) pickAt(W / 2, H / 2); return guess; }, touched: () => touched, stop: stopSpin,
    // test hooks
    _proj: proj, _draw: draw, _gl: () => !!(gl && gl.ready), _state: () => ({ k, rotate: proj.rotate(), guess, target }) };
  el._globe = api;
  return api;
}
// Offline fallback (used only if the globe scripts fail to load): neon SVG map with zoom buttons.
function svgMap(el, onPick) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  const toXY = p => [(p.lon + 180) / 360 * 1000, (90 - p.lat) / 180 * 500];
  const home = toXY(GLOBE_HOME);
  // Same default zoom as before (full-world 1000×500), panned so the USA is in the centre.
  let vb = [home[0] - 500, home[1] - 250, 1000, 500];
  svg.setAttribute("class", "map");
  svg.innerHTML = `<rect x="-500" y="-500" width="2000" height="1500" class="sea"/><path class="land" d="${window.LAND_PATH}"/><g class="marks"></g>`;
  const setVB = () => svg.setAttribute("viewBox", vb.join(" "));
  setVB();
  const zoom = f => { const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2; vb[2] = Math.min(1000, Math.max(80, vb[2] * f)); vb[3] = vb[2] / 2; vb[0] = cx - vb[2] / 2; vb[1] = cy - vb[3] / 2; setVB(); };
  el.append(svg, h("div", { class: "zbtns" }, h("button", { onclick: () => zoom(0.6) }, "+"), h("button", { onclick: () => zoom(1 / 0.6) }, "−")));
  const marks = svg.querySelector(".marks");
  const r = () => vb[2] / 120;
  const draw = (p, cls) => { const [x, y] = toXY(p); const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", r()); c.setAttribute("class", "spin " + cls); marks.append(c); };
  let locked = false, down = null;
  svg.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, vb: vb.slice() }; try { svg.setPointerCapture(e.pointerId); } catch {} });
  svg.addEventListener("pointercancel", () => { down = null; });
  for (const t of ["selectstart", "dragstart", "dblclick"]) svg.addEventListener(t, e => e.preventDefault());
  svg.addEventListener("pointermove", e => { if (!down) return; const k = vb[2] / svg.clientWidth; vb[0] = down.vb[0] - (e.clientX - down.x) * k; vb[1] = down.vb[1] - (e.clientY - down.y) * k; setVB(); });
  svg.addEventListener("pointerup", e => {
    const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6; down = null;
    if (moved || locked) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const g = { lon: Math.max(-180, Math.min(180, p.x / 1000 * 360 - 180)), lat: Math.max(-90, Math.min(90, 90 - p.y / 500 * 180)) };
    marks.innerHTML = ""; draw(g, "guess"); onPick(g);
  });
  const api = { reveal(t, g) { locked = true; draw(t, "target"); if (g) { const [x1, y1] = toXY(g), [x2, y2] = toXY(t); const l = document.createElementNS(NS, "line"); Object.entries({ x1, y1, x2, y2, class: "dist" }).forEach(([k, v]) => l.setAttribute(k, v)); marks.prepend(l); } },
    _state: () => ({ vb: vb.slice(), center: { lon: (vb[0] + vb[2] / 2) / 1000 * 360 - 180, lat: 90 - (vb[1] + vb[3] / 2) / 500 * 180 } }) };
  el._map = api;
  return api;
}

// ---------- 1. World Rush ----------
function haversine(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const pinPointsFor = (d, max) => Math.round((Number(max) > 0 ? Number(max) : 450) * Math.max(0, 1 - d / 4000));
const pinPoints = d => pinPointsFor(d, 450);
// Celebrity MVP clues. A missing team or sport is normal for these kinds.
const CELEB_KINDS = new Set(["actor", "singer", "artist", "reality", "celebrity"]);
// Two pins and no third question still total 1,000 (500 each). A third question keeps 450 + 450 + 100.
function worldPlan(set) {
  const pins = set && Array.isArray(set.pins) ? set.pins : [];
  const third = set && set.pair ? "pair" : set && set.mc ? "mc" : null;
  const each = !third && pins.length ? Math.round(1000 / pins.length) : 450;
  return { count: pins.length, each, third, total: each * pins.length + (third ? 100 : 0) };
}
// A single timeline is one ordering round worth the whole 1,000. Two rounds stay 400 + 600.
function historyPlan(set) {
  if (!set || typeof set !== "object" || Array.isArray(set)) return [];
  if (Array.isArray(set.events) && set.r1 == null && set.r2 == null) {
    return [{ theme: set.theme, events: set.events, type: set.type || "timeline", secs: 45, max: 1000, solo: true, show: set.show }];
  }
  const rounds = [];
  if (set.r1 && typeof set.r1 === "object") rounds.push(Object.assign({}, set.r1, { secs: 45, max: 400 }));
  if (set.r2 && typeof set.r2 === "object") rounds.push(Object.assign({}, set.r2, { secs: 45, max: 600 }));
  if (rounds.length === 1) rounds[0] = Object.assign({}, rounds[0], { max: 1000, solo: true });
  return rounds;
}
function timelineScore(events, order, max) {
  if (!Array.isArray(events) || !Array.isArray(order) || !order.length) return { good: 0, pairs: 0, pts: 0 };
  let good = 0, pairs = 0;
  for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
    pairs++;
    const a = events[order[i]], b = events[order[j]];
    if (a && b && Number(a[2]) < Number(b[2])) good++;
  }
  const cap = Number(max);
  return { good, pairs, pts: pairs && cap > 0 ? Math.round(cap * good / pairs) : 0 };
}
function mvpFace(q) {
  const kind = q && q.kind;
  const celeb = CELEB_KINDS.has(kind);
  return {
    celeb,
    orderHint: celeb
      ? "Drag into order — first name at the top. Or use ▲▼, tap two names to swap, or arrow keys."
      : "Drag into order — first team at the top. Or use ▲▼, tap two chips to swap, or arrow keys.",
    orderAria: celeb ? "Names in order, first at top" : "Teams in career order, first at top",
    swapNoun: celeb ? "name" : "team",
    matchLeft: celeb ? "Names" : "Athletes",
    matchRight: celeb ? "Clues" : "Records",
    matchHint: celeb
      ? "Tap either side first, then its match on the other side. Tap a pair again to unpair. Drag also works."
      : "Tap either side first, then its match on the other side. Tap a pair again to unpair. Drag also works.",
    artAlt: celeb ? "Clue" : "Sports art"
  };
}
// Intro subtitle. Old shapes keep the old line. A 2-pin day, a single 5-event timeline,
// or a day that includes celebrities gets the new line. English keys; callers run them through tr().
function catBlurb(id, set) {
  const day = set || (session && session.set) || {};
  if (id === "world") {
    const plan = worldPlan(day.worldRush);
    return plan.count === 2 && !plan.third ? "2 map pins" : "2 map pins + 1 geography question";
  }
  if (id === "history") {
    const rounds = historyPlan(day.history);
    const one = rounds.length === 1 && rounds[0].solo && Array.isArray(rounds[0].events) && rounds[0].events.length === 5;
    return one ? "One 5-event timeline" : "2 timelines · drag cards into order";
  }
  if (id === "sports") {
    const qs = Array.isArray(day.sports) ? day.sports : [];
    return qs.some(q => q && CELEB_KINDS.has(q.kind))
      ? "Athletes and celebrities · actors, singers, artists, reality TV"
      : "3 questions · easy → hard";
  }
  return "";
}
window.DGScore = Object.freeze({ haversine, pinPoints, pinPointsFor, worldPlan, historyPlan, timelineScore, mvpFace, catBlurb, CELEB_KINDS, slot5Name: thinkCatName });
function worldRush() {
  const set = session.set.worldRush || {};
  const pins = Array.isArray(set.pins) ? set.pins : [];
  const plan = worldPlan(set);
  let total = 0, step = 0; const log = [];
  if (!pins.length) {
    const body = screen("🌎 " + tr("World Rush"), tr("World Rush"));
    catDone(body, 0, "0");
    return;
  }
  const doPin = () => {
    const target = pins[step];
    const sub = plan.third && plan.count === 2 && plan.each === 450
      ? tr("Pin {0} of 2 · up to 450 pts", step + 1)
      : tr("Pin {0} of {1} · up to {2} pts", step + 1, pins.length, plan.each);
    const body = screen("🌎 " + tr("World Rush"), sub);
    body.classList.add("wr-body");
    app.classList.add("wr-app"); // landscape-phone layout hook (CSS only acts on short landscape screens)
    body.append(h("p", { class: "prompt wr-prompt" }, tr("Where is "), h("b", { class: "hl" }, target.name), tr("?")));
    const mapEl = h("div", { class: "lmap" });
    const zhint = h("div", { class: "map-hint", "aria-hidden": "true" }, tr("Spin to put the ✛ on your guess, then Lock in"));
    const wrap = h("div", { class: "map-wrap" }, mapEl, zhint,
      h("a", { class: "map-credit", href: "credits.html", target: "_blank", rel: "noopener" }, tr("Map data: Natural Earth · Imagery: NASA Blue Marble")));
    body.append(wrap);
    const hideHint = () => zhint.classList.add("gone");
    ["pointerdown", "wheel", "touchstart", "keydown"].forEach(ev => wrap.addEventListener(ev, hideHint, { once: true, passive: true }));
    let guess = null, locked = false, api;
    const bar = actionBar(body);
    const btn = h("button", { class: "btn primary big", disabled: true, onclick: () => submit() }, tr("📍 Lock in pin"));
    bar.append(btn);
    const onPick = p => { if (locked) return; guess = p; btn.disabled = false; hideHint(); };
    api = window.d3 && window.d3.geoOrthographic && window.topojson && window.WORLD_ATLAS_110M ? globeMap(mapEl, onPick) : svgMap(mapEl, onPick);
    if (api.aim) btn.disabled = false; // globe: Lock in with no pin drops it at the aim crosshair
    // dec5: freeze any glide the moment Lock in is pressed, so the pin lands under the ✛ the player saw.
    btn.addEventListener("pointerdown", () => { if (api.stop) api.stop(); });
    const timer = Timer(TBD.pin, () => submit(true), body.parentNode.querySelector(".game-head"));
    function submit(timedOut) {
      if (locked) return;
      if (api.stop) api.stop();
      // Aim fallback: player spun the globe (or pressed Lock in) without tapping → pin at the crosshair.
      if (!guess && api.aim && (!timedOut || api.touched())) api.aim();
      locked = true; timer.stop(); btn.remove();
      let pts = 0, msg, dist = null;
      if (guess) {
        const d = haversine(guess, target); dist = d; pts = pinPointsFor(d, plan.each);
        msg = tr("{0} km away → +{1}", fmt(d), pts);
      } else msg = tr("Time's up — no pin placed → +0");
      recapNote({ slot: 0, kind: "pin", i: step, name: target.name, lat: target.lat, lon: target.lon, guess: guess ? { lat: guess.lat, lon: guess.lon } : null, km: dist, pts: pts, status: guess ? "right" : "timeout" });
      api.reveal(target, guess);
      total += pts; log.push(pts); track(total);
      feedback(bar, pts > 300 ? true : pts > 0 ? null : false, msg);
      step++;
      if (step < pins.length) nextBtn(bar, tr("Next pin →"), doPin);
      else if (plan.third === "pair") nextBtn(bar, tr("Next question →"), doPair);
      else if (plan.third === "mc") nextBtn(bar, tr("Geography Q →"), doMC);
      else catDone(body, total, log.join("/"));
    }
  };
  const doPair = () => {
    const q = set.pair && set.pair.type ? set.pair : Object.assign({ type: "pair" }, set.pair || {});
    const body = screen("🌎 " + tr("World Rush"), tr("{0} · {1} pts", pairLabel(q.prompt || "Pair"), 100));
    pairQuestion(body, q, 100, 8, pts => { total += pts; track(total); log.push(pts); catDone(body, total, log.join("/")); });
  };
  const doMC = () => {
    const body = screen("🌎 " + tr("World Rush"), tr("Geography question · 100 pts"));
    mcQuestion(body, withFlag(set.mc.q, set.mc.img), set.mc.optionImgs ? set.mc.options.map((o, k) => ic(o, set.mc.optionImgs[k], "flag")) : set.mc.options, set.mc.a, 100, TBD.mc, pts => { total += pts; track(total); log.push(pts); catDone(body, total, log.join("/")); });
  };
  doPin();
}
// Spotlight decorative emoji "picture" (Luke, Dec 16 / Dec 24): a plain emoji, question mark, or visual:true
// flag is not a real picture, so skip the cream picture card and its dark offset shadow (the black line
// above the question) and space the question better. Real photos stay on q.img / sportsArt nodes.
const decoVisual = v => v === true || (typeof v === "string" && v.trim() !== "");
const spotHasPhoto = q => !!(q && typeof q.img === "string" && q.img.trim());
const inSpotlight = () => !!(session && session.inProgress === 2);
const spotPromptClass = (q, alwaysSpot) => "prompt" + (((alwaysSpot || inSpotlight()) && !spotHasPhoto(q)) ? " nopic-q" : "");
function mcQuestion(body, q, options, answer, value, seconds, done, visual, pinLast) {
  const noPic = decoVisual(visual) || (inSpotlight() && !visual); if (noPic) visual = null;
  if (visual) body.append(visual instanceof Node && visual.classList && visual.classList.contains("tf-svg") ? visual : h("div", { class: "visual" }, visual));
  body.append(h("p", { class: "prompt" + (noPic ? " nopic-q" : "") }, showText(q)));
  let over = false;
  // order[pos] = original index. pinLast (optional index, e.g. an illusion's "They're equal") stays last, the rest seeded-shuffled.
  let order = session.key === "2026-12-31" ? options.map((_, i) => i) : seededOrder(options.length, session.key + "|" + qText(q));
  if (pinLast != null && pinLast >= 0) order = order.filter(i => i !== pinLast).concat(pinLast);
  const opts = h("div", { class: "options" }, order.map(i => h("button", { class: "opt", onclick: () => choose(i) }, showText(options[i]))));
  body.append(opts);
  const skipBar = ensureSkipBar(body, () => choose(-2));
  const timer = seconds ? Timer(seconds, () => choose(-1), body.parentNode.querySelector(".game-head")) : null;
  function choose(i) {
    if (over) return; over = true; timer && timer.stop();
    skipBar.querySelector(".skip-btn")?.remove();
    const skipped = i === -2, timedOut = i < 0 && !skipped, ok = i === answer;
    [...opts.children].forEach((b, pos) => {
      const j = order[pos]; b.disabled = true;
      if (j === answer) paintChoice(b, true);
      else if (j === i) paintChoice(b, false);
    });
    answerBanner(body, { ok, answer: plainAnswer(showText(options[answer])), skipped, timedOut, reveal: !ok, pts: ok ? value : 0 });
    recapNote({ slot: session.inProgress, kind: "mc", prompt: recapText(q), picked: skipped ? "" : timedOut ? "" : recapText(options[i]), correct: recapText(options[answer]), status: skipped ? "skipped" : timedOut ? "timeout" : ok ? "right" : "wrong", pts: ok ? value : 0 });
    done(ok ? value : 0);
  }
}

// ---------- 2. History Timeline ----------
function history() {
  const rounds = historyPlan(session.set.history);
  let total = 0, r = 0; const log = [];
  const R = rng(session.day * 7 + 3);
  const kindOf = rd => {
    const t = rd && rd.type;
    if (t === "pair" || t === "reveal" || t === "mc") return t;
    if (t === "text" || t === "typed") return "text";
    return "timeline";
  };
  if (!rounds.length) {
    const body = screen("📜 " + tr("Time Warp"), tr("Time Warp"));
    catDone(body, 0, "0");
    return;
  }
  const play = () => {
    const rd = rounds[r];
    const kind = kindOf(rd);
    if (kind !== "timeline" || !Array.isArray(rd.events) || rd.events.length < 2) return playRound(rd, kind === "timeline" ? "text" : kind);
    const sub = rd.solo
      ? tr("{0} · {1} events · up to {2} pts", showText(rd.theme), rd.events.length, rd.max)
      : tr("Round {0} of 2 · {1} · up to {2} pts", r + 1, showText(rd.theme), rd.max);
    const body = screen("📜 " + tr("Time Warp"), sub);
    // Instructions follow the layout: stacked cards (≤560px, same breakpoint as the CSS) read top → bottom, a row reads left → right.
    body.append(h("p", { class: "prompt" }, tr("Drag the cards into order — "),
      h("b", { class: "tl-dir tl-dir--v" }, tr("earliest at top, latest at bottom")), h("b", { class: "tl-dir tl-dir--h" }, tr("earliest on the left, latest on the right")), "."));
    let order = Array.isArray(rd.show) && rd.show.length === rd.events.length ? rd.show.slice() : shuffle(rd.events.map((_, i) => i), R);
    if (!Array.isArray(rd.show) && order.every((v, i) => v === i)) order.reverse();
    const line = h("div", { class: "timeline" });
    const axis = h("div", { class: "axis" }, h("span", {}, tr("Earliest ←")), h("span", {}, tr("→ Latest")));
    const vaxis = h("div", { class: "vaxis", "aria-hidden": "true" }, h("span", {}, tr("Earliest")), h("i", {}), h("span", {}, tr("Latest")));
    body.append(h("p", { class: "drag-hint" }, tr("☝️ Touch and drag to reorder")), axis, h("div", { class: "tl-wrap" }, vaxis, line));
    let locked = false;
    const render = () => {
      line.innerHTML = "";
      order.forEach((ev, pos) => {
        const e = rd.events[ev];
        const card = h("div", { class: "card", "data-ev": ev, tabindex: locked ? -1 : 0, "aria-label": showText(e[1]) + (locked ? " · " + yearLabel(e[2]) : tr(" — drag to reorder, or use arrow keys")) },
          h("div", { class: "pic" }, ic(e[0], e[3]), locked && window.histCredit && window.histCredit(e[3]) ? h("a", { class: "pcr", href: window.histCredit(e[3]), target: "_blank", rel: "noopener", "aria-label": tr("Photo credit"), title: tr("Photo credit") }, "i") : null), h("div", { class: "cap" }, showText(e[1])),
          locked ? h("div", { class: "yr" }, yearLabel(e[2])) : h("div", { class: "grip", "aria-hidden": "true" }, "⠿"));
        if (!locked) enableDrag(card);
        line.append(card);
      });
      line.classList.toggle("locked", locked);
    };
    let finishDrag = null;
    const visibleOrder = () => {
      const vis = [];
      [...line.children].forEach(c => {
        if (c.classList.contains("drag-placeholder")) { if (c.dataset.slotFor != null) vis.push(+c.dataset.slotFor); }
        else if (c.dataset.ev != null && !c.classList.contains("drag-src")) vis.push(+c.dataset.ev);
      });
      return vis;
    };
    const syncOrder = () => { const vis = visibleOrder(); if (vis.length) order = vis; };
    // Pointer-event drag: floating preview follows the finger/mouse, a placeholder shows the drop slot,
    // the page auto-scrolls near the edges and never scrolls under the drag (touch-action: none on cards).
    function enableDrag(card) {
      card.addEventListener("keydown", e => {
        const k = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (!k || locked) return;
        e.preventDefault(); if (finishDrag) finishDrag();
        const kids = [...line.children].filter(c => c.dataset.ev != null && !c.classList.contains("drag-src"));
        const i = kids.indexOf(card), j = i + k; if (j < 0 || j >= kids.length) return;
        if (k < 0) line.insertBefore(card, kids[j]); else line.insertBefore(kids[j], card); syncOrder(); card.focus();
      });
      card.addEventListener("pointerdown", e => {
        if (locked || (e.pointerType === "mouse" && e.button !== 0)) return;
        if (finishDrag) finishDrag();
        e.preventDefault();
        const r0 = card.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top;
        const vertical = getComputedStyle(line).gridAutoFlow.startsWith("row");
        const ghost = card.cloneNode(true); ghost.classList.add("drag-ghost"); ghost.removeAttribute("tabindex");
        // Ghost lives on body, outside the fit-pass zoom on .tl-wrap. getBoundingClientRect is already in
        // viewport pixels, so size and position the ghost from those rects — do not divide by line.style.zoom
        // (always empty: fit zooms .tl-wrap, not .timeline).
        Object.assign(ghost.style, { width: r0.width + "px", height: r0.height + "px", left: r0.left + "px", top: r0.top + "px" });
        // The touched card itself is never moved in the DOM while dragging (iOS Safari cancels the touch stream
        // when its target is re-inserted, which made drags stop after one slot). A placeholder moves instead.
        // Capture the pointer BEFORE collapsing the source card, and never use display:none on the active
        // touch target: iOS Safari / WebKit can drop pointermove/up/cancel when the captured node is display:none.
        const slot = card.cloneNode(true); slot.removeAttribute("tabindex"); slot.removeAttribute("data-ev"); slot.dataset.slotFor = card.dataset.ev; slot.classList.add("drag-placeholder");
        document.body.classList.add("is-dragging");
        try { card.setPointerCapture(e.pointerId); } catch {}
        line.insertBefore(slot, card); card.classList.add("drag-src");
        document.body.append(ghost);
        const noScroll = ev => ev.preventDefault(); window.addEventListener("touchmove", noScroll, { passive: false });
        let lastY = e.clientY, lastX = e.clientX, raf = 0, done = false;
        const place = () => {
          // Drop into the SLOT nearest the dragged card's centre (where the user sees it), not "before the
          // first card whose midpoint is below the finger": that rule tied exactly on the top slot, and a card
          // grabbed near its bottom edge and lined up with the top slot landed in slot 2.
          const vis = [...line.children].filter(c => c !== card), others = vis.filter(c => c !== slot);
          const gy = lastY - dy + r0.height / 2, gx = lastX - dx + r0.width / 2;
          let best = 0, bd = Infinity;
          vis.forEach((o, k) => { const r = o.getBoundingClientRect(); if (r.width < 1 && r.height < 1) return; const dd = vertical ? Math.abs(gy - (r.top + r.height / 2)) : Math.abs(gx - (r.left + r.width / 2)); if (dd < bd) { bd = dd; best = k; } });
          const before = others[best] || null;
          let nx = slot.nextSibling; if (nx === card) nx = card.nextSibling;
          if (nx !== before) line.insertBefore(slot, before);
        };
        const scroller = () => {
          if (done) return;
          const edge = 70, H = window.innerHeight; let v = 0;
          if (lastY < edge) v = -Math.ceil((edge - lastY) / 6); else if (lastY > H - edge) v = Math.ceil((lastY - (H - edge)) / 6);
          if (v) { window.scrollBy(0, v); place(); }
          raf = requestAnimationFrame(scroller);
        };
        raf = requestAnimationFrame(scroller);
        const mv = ev => {
          if (done) return;
          if (ev.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return;
          const t = ev.touches && ev.touches[0];
          lastX = t ? t.clientX : ev.clientX; lastY = t ? t.clientY : ev.clientY;
          if (lastX == null || lastY == null) return;
          ghost.style.left = (lastX - dx) + "px"; ghost.style.top = (lastY - dy) + "px"; place();
        };
        const up = ev => {
          if (done) return;
          const touchEnd = ev && (ev.type === "touchend" || ev.type === "touchcancel");
          if (ev && !touchEnd && ev.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return;
          done = true; finishDrag = null;
          cancelAnimationFrame(raf);
          window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
          window.removeEventListener("touchmove", mv); window.removeEventListener("touchend", up); window.removeEventListener("touchcancel", up);
          window.removeEventListener("touchmove", noScroll);
          if (slot.parentNode === line) { line.insertBefore(card, slot); slot.remove(); }
          card.classList.remove("drag-src");
          ghost.remove(); document.body.classList.remove("is-dragging");
          try { if (card.hasPointerCapture && card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId); } catch {}
          syncOrder();
        };
        finishDrag = () => up(null);
        // listen on window: collapsing the source card can drop pointer capture on iOS
        window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
        window.addEventListener("touchmove", mv, { passive: true }); window.addEventListener("touchend", up); window.addEventListener("touchcancel", up);
      });
    }
    render();
    const bar = actionBar(body);
    const btn = h("button", { class: "btn primary big", onclick: () => submit(false) }, tr("Lock in order"));
    bar.append(btn);
    const timer = Timer(rd.secs, () => submit(false), body.parentNode.querySelector(".game-head"));
    function submit(skipped) {
      if (locked) return; locked = true; timer.stop(); btn.remove(); bar.querySelector(".skip-btn")?.remove();
      // Grade the cards the player can see. `order` starts as the shuffle and is updated by drag
      // and arrow keys; reading the timeline again here keeps a visually correct lineup from being
      // scored against a stale shuffle if that sync was missed. Finish an interrupted drag first so
      // a placeholder sitting in the right slot is committed before scoring.
      if (finishDrag) finishDrag();
      syncOrder();
      const yearOf = ev => Number(rd.events[ev] && rd.events[ev][2]);
      const chrono = order.length === rd.events.length && order.every((ev, i) => rd.events[ev] && (i === 0 || yearOf(order[i - 1]) < yearOf(ev)));
      const scored = timelineScore(rd.events, order, rd.max);
      const pairs = scored.pairs || (order.length > 1 ? order.length * (order.length - 1) / 2 : 0);
      const good = chrono ? pairs : scored.good;
      const pts = skipped ? 0 : chrono ? rd.max : scored.pts;
      render();
      const correct = rd.events.map((e, i) => i).sort((a, b) => yearOf(a) - yearOf(b) || a - b);
      // Keep the player's locked-in cards on screen, in the order they submitted, and stamp each
      // card with its year plus a ✓/✗ for that slot. Chronological year order is always 10/10.
      const rightCount = order.filter((ev, pos) => correct[pos] === ev).length;
      [...line.children].forEach((card, pos) => {
        if (card.dataset.ev == null) return;
        const ev = +card.dataset.ev, e = rd.events[ev], ok = chrono || correct[pos] === ev;
        card.classList.add(ok ? "tw-right" : "tw-wrong");
        card.append(h("span", { class: "tw-card-mark", "aria-hidden": "true" }, ok ? "✓" : "✗"));
        card.append(h("span", { class: "sr-only" }, ok ? tr("You had this in the right spot.") : tr("You put this at #{0}.", pos + 1)));
        card.setAttribute("aria-label", showText(e[1]) + " · " + yearLabel(e[2]) + (ok ? " ✓" : " ✗"));
      });
      body.append(h("p", { class: "tw-answer-sum" }, tr("{0} of {1} in the right spot", chrono ? correct.length : rightCount, correct.length)));
      feedback(body, skipped ? false : good === pairs ? true : good > pairs / 2 ? null : false, skipped ? tr("Skipped. +0") : tr("{0}/{1} pairs in order → {2} pts", good, pairs, pts));
      total += pts; log.push(pts); track(total);
      recapNote({ slot: 1, kind: "timeline", i: r, theme: recapText(rd.theme), pts: pts, yours: order.map((ev, pos) => { const e = rd.events[ev]; return { text: recapText(e[1]), year: e[2], ok: chrono || correct[pos] === ev }; }), correct: correct.map(ev => { const e = rd.events[ev]; return { text: recapText(e[1]), year: e[2] }; }) });
      r++;
      body.querySelector(".drag-hint")?.remove(); body.querySelector(".prompt")?.remove(); body.classList.add("tw-done");
      // Results read top-down: reveal + feedback first, then the bar (its auto top margin no longer leaves a big gap on desktop).
      if (r < rounds.length) { bar.classList.add("after-result"); body.append(bar); nextBtn(bar, tr("Round 2 →"), play); } else { bar.remove(); catDone(body, total, log.join("/")); }
    }
  };
  function playRound(rd, kind) {
    const label = showText(rd.theme) || (kind === "mc" || kind === "text" ? pairLabel(rd.q) : pairLabel(rd.prompt)) || "";
    const sub = rd.solo
      ? tr("{0} · up to {1} pts", label, rd.max)
      : tr("Round {0} of 2 · {1} · up to {2} pts", r + 1, label, rd.max);
    const body = screen("📜 " + tr("Time Warp"), sub);
    const after = pts => {
      total += pts; log.push(pts); track(total); r++;
      if (r < rounds.length) nextBtn(actionBar(body), tr("Round 2 →"), play);
      else catDone(body, total, log.join("/"));
    };
    if (kind === "pair") pairQuestion(body, rd, rd.max, 8, after);
    else if (kind === "reveal") revealQuestion(body, rd, rd.max, rd.secs, after);
    else if (kind === "mc") mcQuestion(body, rd.q, rd.options, rd.a, rd.max, rd.secs, after);
    else textQuestion(body, rd.q, rd.answers || [], rd.max, rd.secs, after, null, (rd.answers && rd.answers[0]) || "", rd.explain, rd, { timeoutZero: true });
  }
  play();
}

// ---------- 3. Sports IQ ----------
// Sports IQ is timed like every other section: SPORTS_SECONDS per question, same Timer bar component.
// Time out = 0 points and the question ends, exactly like the World Rush multiple-choice timeout.
const SPORTS_SECONDS = 45;
// Partial credit: order questions score round(value × items in the correct position / n).
const PARTIAL_ORDER = true;
// Stat-chart / sports SVG: assets/<img>.svg (same pattern as Think Fast illusions); placeholder if missing.
// Art lookup goes through the icon map first (assets/icons.js maps sports-dN-qM → a shared
// sport-*.svg). Missing/broken art is removed cleanly — never a "coming soon" placeholder.
const artSrc = id => (id && window.ICONS && window.ICONS[id]) || (id && /^[a-z0-9-]+$/i.test(id) ? "assets/" + id + ".svg" : null);
function artBox(cls, id, alt, keepPlaceholder) {
  const box = h("div", { class: cls }), own = id && /^[a-z0-9-]+$/i.test(id) ? "assets/" + id + ".svg" : null, src = own || artSrc(id);
  if (!src) { box.hidden = true; return box; }
  const img = h("img", { src, alt, decoding: "async" });
  // Prefer the question's own art file; fall back to the generic icons.js mapping only if it 404s.
  img.addEventListener("error", () => { const fb = artSrc(id); if (fb && img.getAttribute("src") !== fb) { img.src = fb; return; } if (keepPlaceholder) { img.remove(); box.classList.add("art-missing"); box.append(h("p", { class: "art-missing-msg", role: "img", "aria-label": alt }, "Image unavailable — answer from the question text")); scheduleFit(); return; } box.remove(); scheduleFit(); }); img.addEventListener("load", scheduleFit);
  box.append(img); return box;
}
function sportsArt(id, alt) { return artBox("tf-svg sports-chart", id, alt || "Sports illustration"); }
// Q3 team-path: order nicknames first→last. Vertical chips, drag / ▲▼ / tap-to-swap / arrow keys.
function localizedText(value) {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const en = typeof value.en === "string" ? value.en.trim() : "";
    const es = typeof value.es === "string" ? value.es.trim() : "";
    return LANG === "es" ? (es || en) : (en || es);
  }
  return "";
}
// Strings pass through. {en, es} picks the active language (Spanish falls back to English).
// Nodes and arrays (flag questions) stay renderable.
function showText(value) {
  if (value == null || value === false) return "";
  if (typeof value === "string") return value;
  if (typeof Node !== "undefined" && value instanceof Node) return value;
  if (Array.isArray(value)) return value.map(showText);
  if (value && typeof value === "object") {
    const text = localizedText(value);
    if (text) return text;
  }
  return value;
}
function yearLabel(y) { return y < 0 ? tr("{0} BC", -y) : String(y); }
function questionHint(q, fallback) {
  const custom = localizedText(q && q.hint);
  if (custom) return typeof q.hint === "string" ? tr(custom) : custom;
  return tr(fallback);
}
function pairLabel(value) {
  if (value && typeof value === "object") return localizedText(value);
  return value == null ? "" : tr(String(value));
}
function pairRoundSeconds(q, fallback) {
  const n = Number(q && q.roundSeconds);
  if (Number.isFinite(n) && n > 0) return n;
  const f = Number(fallback);
  return Number.isFinite(f) && f > 0 ? f : 8;
}
function flipPack(raw) {
  const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.words) ? raw.words : []);
  const n = Number(raw && raw.timerSec);
  return { list, secs: Number.isFinite(n) && n > 0 ? n : 60 };
}
function orderQuestion(body, q, value, seconds, done) {
  const face = mvpFace(q);
  const items = (q.items || []).slice();
  const n = items.length;
  const nameAt = i => showText(items[order[i]]);
  if (spotHasPhoto(q)) body.append(sportsArt(q.img, face.celeb ? tr("Clue") : tr("Sports")));
  body.append(h("p", { class: spotPromptClass(q, true) }, showText(q.q)));
  const orderFallback = face.orderHint;
  body.append(h("p", { class: "drag-hint" }, questionHint(q, orderFallback)));
  let order = seededOrder(n, session.key + "|order|" + q.q);
  if (order.every((v, i) => v === i)) order = seededOrder(n, session.key + "|order|" + q.q + "|reshuffle");
  if (order.every((v, i) => v === i) && n > 1) { const o = order.slice(); [o[0], o[n - 1]] = [o[n - 1], o[0]]; order = o; }
  let locked = false, sel = null, finishOrderDrag = null;
  const live = h("div", { class: "sr-only", "aria-live": "polite", "aria-atomic": "true" });
  const customHint = localizedText(q && q.hint);
  const list = h("div", { class: "order-list" + (face.celeb ? " mvp-name" : ""), role: "list", "aria-label": customHint ? questionHint(q, orderFallback) : (face.celeb ? tr(face.orderAria) : face.orderAria) });
  const wrap = h("div", { class: "order-wrap" },
    h("div", { class: "order-ends" }, h("span", { class: "order-end" }, tr("FIRST")), h("span", { class: "order-end" }, tr("LAST"))),
    list);
  body.append(wrap, live);
  const announce = t => { live.className = "sr-only"; live.textContent = ""; void live.offsetWidth; live.textContent = t; };
  const sync = () => { order = [...list.children].map(c => +c.dataset.idx); };
  const move = (from, to) => {
    if (locked || to < 0 || to >= n || from === to) return;
    const o = order.slice(); const [x] = o.splice(from, 1); o.splice(to, 0, x); order = o; sel = to; render();
    announce(tr("{0} moved to position {1} of {2}", nameAt(to), to + 1, n));
  };
  const swap = (a, b) => {
    if (locked || a === b) return;
    const o = order.slice(); [o[a], o[b]] = [o[b], o[a]]; order = o; sel = b; render();
    announce(tr("Swapped {0} and {1}", nameAt(a), nameAt(b)));
  };
  function enableDrag(chip) {
    chip.addEventListener("pointerdown", e => {
      if (locked || e.target.closest(".order-move") || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      const r0 = chip.getBoundingClientRect(), dy = e.clientY - r0.top;
      const ghost = chip.cloneNode(true); ghost.classList.add("drag-ghost"); ghost.removeAttribute("tabindex");
      Object.assign(ghost.style, { width: r0.width + "px", height: r0.height + "px", left: r0.left + "px", top: r0.top + "px" });
      document.body.append(ghost); chip.classList.add("drag-placeholder"); document.body.classList.add("is-dragging");
      try { chip.setPointerCapture(e.pointerId); } catch {}
      let lastY = e.clientY, raf = 0, moved = false, done = false;
      const place = () => {
        const others = [...list.children].filter(c => c !== chip);
        let before = null;
        const gy = lastY - dy + r0.height / 2; // dragged chip's centre, not the finger
        for (const o of others) { const r = o.getBoundingClientRect(); if (gy < r.top + r.height / 2) { before = o; break; } }
        if (before ? chip.nextSibling !== before : list.lastChild !== chip) { list.insertBefore(chip, before); moved = true; }
      };
      const scroller = () => {
        const edge = 70, H = window.innerHeight; let v = 0;
        if (lastY < edge) v = -Math.ceil((edge - lastY) / 6); else if (lastY > H - edge) v = Math.ceil((lastY - (H - edge)) / 6);
        if (v) { window.scrollBy(0, v); place(); }
        raf = requestAnimationFrame(scroller);
      };
      raf = requestAnimationFrame(scroller);
      const mv = ev => { if (done) return; if (ev.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return; lastY = ev.clientY; ghost.style.top = (lastY - dy) + "px"; place(); };
      const up = ev => {
        if (done) return;
        const touchEnd = ev && (ev.type === "touchend" || ev.type === "touchcancel");
        if (ev && !touchEnd && ev.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return;
        done = true; finishOrderDrag = null;
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        window.removeEventListener("touchend", up); window.removeEventListener("touchcancel", up);
        ghost.remove(); chip.classList.remove("drag-placeholder"); document.body.classList.remove("is-dragging");
        sync();
        if (!moved) {
          // tap-to-swap: first tap selects, second tap swaps
          const i = +chip.dataset.pos;
          if (sel == null) { sel = i; chip.classList.add("order-sel"); announce(tr(face.swapNoun === "name" ? "{0} selected. Tap another name to swap." : "{0} selected. Tap another team to swap.", nameAt(i))); }
          else if (sel === i) { sel = null; chip.classList.remove("order-sel"); announce(tr("Selection cleared.")); }
          else { const a = sel; sel = null; swap(a, i); }
        } else { sel = +chip.dataset.pos; announce(tr("{0} moved to position {1} of {2}", nameAt(sel), sel + 1, n)); render(); }
      };
      finishOrderDrag = () => up(null);
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      window.addEventListener("touchend", up); window.addEventListener("touchcancel", up);
    });
  }
  const render = () => {
    list.innerHTML = "";
    order.forEach((idx, pos) => {
      const label = showText(items[idx]);
      const up = h("button", { class: "order-move", type: "button", "aria-label": tr("Move {0} up", label), disabled: locked || pos === 0, onclick: e => { e.stopPropagation(); move(pos, pos - 1); } }, "▲");
      const dn = h("button", { class: "order-move", type: "button", "aria-label": tr("Move {0} down", label), disabled: locked || pos === n - 1, onclick: e => { e.stopPropagation(); move(pos, pos + 1); } }, "▼");
      const chip = h("div", { class: "order-chip" + (sel === pos ? " order-sel" : ""), role: "listitem", tabindex: locked ? -1 : 0,
        "data-idx": idx, "data-pos": pos, "aria-label": label + ", position " + (pos + 1) + " of " + n },
        h("div", { class: "order-moves" }, up, dn),
        h("span", { class: "order-label" }, label));
      if (!locked) {
        enableDrag(chip);
        chip.addEventListener("keydown", e => {
          if (locked) return;
          if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); move(pos, pos - 1); }
          else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); move(pos, pos + 1); }
          else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (sel == null) { sel = pos; render(); announce(tr(face.swapNoun === "name" ? "{0} selected. Choose another name to swap." : "{0} selected. Choose another team to swap.", label)); }
            else if (sel === pos) { sel = null; render(); announce(tr("Selection cleared.")); }
            else { const a = sel; sel = null; swap(a, pos); }
          }
        });
      }
      list.append(chip);
    });
    scheduleFit();
  };
  const bar = actionBar(body);
  const btn = h("button", { class: "btn primary big", onclick: () => submit(false) }, tr("Lock in order"));
  bar.append(btn);
  const timer = seconds ? Timer(seconds, () => submit(false, true), body.parentNode.querySelector(".game-head")) : null;
  function submit(skipped, timedOut) {
    if (locked) return; locked = true; timer && timer.stop(); btn.remove(); bar.querySelector(".skip-btn")?.remove(); if (!bar.children.length) bar.remove(); // empty bar left a big gap above the reveal
    body.querySelector(".drag-hint")?.remove();
    if (finishOrderDrag) finishOrderDrag();
    sync();
    sel = null;
    let good = 0; let pairs = n;
    for (let i = 0; i < n; i++) if (order[i] === i) good++;
    const exact = order.every((v, i) => v === i);
    // dec9e: per-item flag "pairScoring": true grades like Time Warp (timelineScore): one point share per PAIR of items
    // that is in the right relative order, out of n·(n−1)/2 pairs. Only items that carry the flag use it.
    const pairMode = !!(q && q.pairScoring === true);
    let pairPts = null;
    if (pairMode) { const sc = timelineScore(items.map((_, k) => [null, null, k]), order, value); good = sc.good; pairs = sc.pairs; pairPts = sc.pts; }
    let pts = 0;
    if (!skipped && !timedOut) pts = pairMode ? pairPts : PARTIAL_ORDER && pairs ? Math.round(value * good / pairs) : (exact ? value : 0);
    // Reveal: mark chips, show correct order + explain
    [...list.children].forEach((chip, pos) => {
      chip.classList.remove("order-sel");
      chip.classList.add(order[pos] === pos ? "order-right" : "order-wrong");
      chip.querySelectorAll("button").forEach(b => { b.disabled = true; });
      chip.tabIndex = -1;
    });
    body.append(h("p", { class: "muted order-reveal" }, tr("Correct order: ") + items.map(showText).join(" → ")));
    if (q.explain) body.append(h("p", { class: "muted tf-explain" }, q.explain));
    recapNote({ slot: session.inProgress, kind: "order", prompt: recapText(q.q), typed: order.map(idx => recapText(items[idx])).join(" → "), correct: items.map(recapText).join(" → "), status: skipped ? "skipped" : timedOut ? "timeout" : exact ? "right" : pts > 0 ? "partial" : "wrong", pts: pts });
    const msg = skipped ? "Skipped. +0" : timedOut ? "Time's up. +0" : exact ? tr("Correct! +{0}", pts) : pairMode ? tr("{0}/{1} pairs in order → {2} pts", good, pairs, pts) : PARTIAL_ORDER ? tr("{0}/{1} in the right spot → +{2}", good, pairs, pts) : tr("Not quite. +0");
    feedback(body, exact && !skipped && !timedOut ? true : pts > 0 ? null : false, msg);
    done(pts);
  }
  render();
}

// Partial credit: match-records scores round(value × correct/n), e.g. 1/4 of 400 = 100.
const PARTIAL_MATCH = true;
// Pick-all-that-apply. Credit is out of the correct answers only. Unselected decoys earn nothing.
// A wrong tap cancels one hit. Selecting every option, or getting no hits, scores 0. Timeout scores 0.
function multiPickScore(selected, answers, n, value) {
  const want = new Set(Array.isArray(answers) ? answers : []);
  const got = new Set(Array.isArray(selected) ? selected : []);
  const correctCount = want.size;
  let hits = 0, wrongPicks = 0;
  got.forEach(i => {
    if (i < 0 || i >= n) return;
    if (want.has(i)) hits++;
    else wrongPicks++;
  });
  const selectAll = n > 0 && got.size === n;
  let pts = 0;
  if (!selectAll && hits > 0 && correctCount > 0) {
    const net = Math.max(0, hits - wrongPicks);
    pts = Math.round(value * (net / correctCount));
  }
  return {
    hits: hits,
    wrongPicks: wrongPicks,
    correctCount: correctCount,
    pts: pts,
    exact: correctCount > 0 && hits === correctCount && wrongPicks === 0 && !selectAll
  };
}
function multiPickMessage(scored, pts, timedOut) {
  if (timedOut) return tr("Time's up. +0");
  if (scored.exact) return tr("Correct! +{0}", pts);
  if (scored.wrongPicks === 1) return tr("{0}/{1} · 1 wrong → +{2}", scored.hits, scored.correctCount, pts);
  if (scored.wrongPicks > 1) return tr("{0}/{1} · {2} wrong → +{3}", scored.hits, scored.correctCount, scored.wrongPicks, pts);
  return tr("{0}/{1} → +{2}", scored.hits, scored.correctCount, pts);
}
if (typeof window !== "undefined") window.BCMulti = { score: multiPickScore, message: multiPickMessage };
function multiQuestion(body, q, value, seconds, done) {
  const options = (q.options || []).slice();
  const answers = (q.answers || []).slice();
  const n = options.length;
  const want = new Set(answers);
  // Decorative emoji / question-mark visuals are not pictures (Luke, Dec 24). Keep a real q.img photo.
  if (spotHasPhoto(q)) body.append(sportsArt(q.img, "Sports"));
  else if (q.visual && !decoVisual(q.visual)) body.append(q.visual instanceof Node ? q.visual : h("div", { class: "visual" }, q.visual));
  body.append(h("p", { class: spotPromptClass(q, true) }, showText(q.q)));
  body.append(h("p", { class: "drag-hint" }, questionHint(q, "Tap every correct answer, then tap Submit.")));
  let order = seededOrder(n, session.key + "|multi|" + qText(q.q));
  if (order.every((v, i) => v === i) && n > 1) order = seededOrder(n, session.key + "|multi|" + qText(q.q) + "|reshuffle");
  if (order.every((v, i) => v === i) && n > 1) { const o = order.slice(); [o[0], o[n - 1]] = [o[n - 1], o[0]]; order = o; }
  const picked = new Set();
  let locked = false;
  const opts = h("div", { class: "options multi-options", role: "group", "aria-label": showText(q.q) });
  const buttons = order.map(i => {
    const b = h("button", { class: "opt multi-opt", type: "button", "aria-pressed": "false" },
      h("span", { class: "multi-box", "aria-hidden": "true" }),
      h("span", { class: "multi-label" }, showText(options[i])));
    b.dataset.idx = String(i);
    b.onclick = () => {
      if (locked) return;
      if (picked.has(i)) picked.delete(i); else picked.add(i);
      const on = picked.has(i);
      b.classList.toggle("multi-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    };
    opts.append(b);
    return b;
  });
  body.append(opts);
  const bar = actionBar(body);
  const btn = h("button", { class: "btn primary big", type: "button", onclick: () => submit(false) }, tr("Submit"));
  bar.append(btn);
  const timer = seconds ? Timer(seconds, () => submit(false, true), body.parentNode.querySelector(".game-head")) : null;
  function mark(el, kind) {
    el.disabled = true;
    el.classList.remove("multi-on");
    el.classList.add(kind);
    let markEl = el.querySelector(":scope > .ans-ico");
    if (!markEl) { markEl = h("span", { class: "ans-ico", "aria-hidden": "true" }); el.prepend(markEl); }
    markEl.textContent = kind === "wrong" ? "✗" : kind === "multi-miss" ? "" : "✓";
    if (kind === "multi-miss") el.append(h("span", { class: "multi-miss-tag" }, tr("Missed")));
    const box = el.querySelector(".multi-box");
    if (box) box.textContent = kind === "wrong" ? "✗" : kind === "multi-miss" ? "" : kind === "right" ? "✓" : "";
  }
  function submit(skipped, timedOut) {
    if (locked) return;
    locked = true;
    timer && timer.stop();
    btn.remove();
    body.querySelector(".drag-hint")?.remove();
    const scored = multiPickScore([...picked], answers, n, value);
    let pts = 0;
    if (!skipped && !timedOut) pts = scored.pts;
    buttons.forEach(b => {
      const i = +b.dataset.idx;
      const should = want.has(i), did = picked.has(i);
      if (did && should) mark(b, "right");
      else if (did && !should) mark(b, "wrong");
      else if (!did && should) mark(b, "multi-miss");
      else { b.disabled = true; b.classList.add("multi-left"); }
    });
    const correct = answers.map(i => showText(options[i])).join(", ");
    body.append(h("p", { class: "muted order-reveal" }, tr("Correct: ") + correct));
    if (q.explain) body.append(h("p", { class: "muted tf-explain" }, showText(q.explain)));
    const msg = multiPickMessage(scored, pts, timedOut);
    feedback(body, scored.exact && !timedOut ? true : pts > 0 ? null : false, msg);
    recapNote({ slot: session.inProgress, kind: "multi", prompt: recapText(q.q), pts: pts, photo: spotHasPhoto(q) ? q.img : "", rows: options.map((text, idx) => {
      const should = want.has(idx), did = picked.has(idx);
      const status = did && should ? "right" : did && !should ? "wrong" : !did && should ? "missed" : "skipped";
      return { text: recapText(text), status: status };
    }).filter(row => row.status !== "skipped") });
    done(pts);
  }
}
// Q3 bracket: who-beat-who — single matchup (two nicknames). Spec allows a "small bracket"; samples are one fork.
function bracketQuestion(body, q, value, seconds, done) {
  const teams = (q.matchup || q.options || []).slice(0, 2);
  const answer = q.a;
  if (q.round) body.append(h("p", { class: "bracket-round" }, showText(q.round)));
  if (spotHasPhoto(q)) body.append(sportsArt(q.img, "Sports"));
  body.append(h("p", { class: spotPromptClass(q, true) }, showText(q.q)));
  let over = false, picked = null;
  const fork = h("div", { class: "bracket-fork", "aria-hidden": "true" },
    h("span", { class: "bracket-arm" }), h("span", { class: "bracket-stem" }), h("span", { class: "bracket-cup" }));
  const live = h("div", { class: "sr-only", "aria-live": "polite" });
  const opts = h("div", { class: "bracket-opts", role: "group", "aria-label": tr("Pick the winner") });
  // Seeded display shuffle (same pattern as mcQuestion) so a content a:0 is not always the first chip.
  // order[pos] = original index; picked/answer stay in ORIGINAL indices, so scoring is unchanged.
  const order = seededOrder(teams.length, session.key + "|bracket|" + qText(q.q));
  order.forEach((i, pos) => { const name = showText(teams[i]);
    const b = h("button", { class: "bracket-chip", type: "button", "aria-pressed": "false",
      onclick: () => { if (over || b.dataset.dragged) return; picked = i; [...opts.children].forEach((c, j) => { c.classList.toggle("bracket-sel", j === pos); c.setAttribute("aria-pressed", j === pos ? "true" : "false"); }); live.textContent = tr("{0} selected", name); lockBtn.disabled = false; } }, name);
    // Drag-to-slot (Nov 1): dragging a chip onto the bracket/cup (drop slot) picks it exactly like a tap.
    let dd = null;
    b.addEventListener("pointerdown", e => { if (over || (e.pointerType === "mouse" && e.button !== 0)) return; dd = { x: e.clientX, y: e.clientY, g: null, id: e.pointerId }; });
    b.addEventListener("pointermove", e => { if (!dd || dd.id !== e.pointerId) return;
      if (!dd.g && Math.hypot(e.clientX - dd.x, e.clientY - dd.y) > 8) { try { b.setPointerCapture(e.pointerId); } catch (_) {}
        dd.g = b.cloneNode(true); Object.assign(dd.g.style, { position: "fixed", pointerEvents: "none", zIndex: 999, opacity: ".9", width: b.offsetWidth + "px" }); document.body.append(dd.g); document.body.classList.add("is-dragging"); }
      if (dd.g) { e.preventDefault(); dd.g.style.left = (e.clientX - b.offsetWidth / 2) + "px"; dd.g.style.top = (e.clientY - b.offsetHeight / 2) + "px";
        // Generous invisible drop zone: full option-row width, from 80px above the bracket down to just above the chips.
        const r = fork.getBoundingClientRect(), o = opts.getBoundingClientRect(), L = Math.min(r.left, o.left) - 24, R = Math.max(r.right, o.right) + 24;
        const hit = e.clientX >= L && e.clientX <= R && e.clientY >= r.top - 80 && e.clientY <= Math.max(r.bottom + 24, o.top - 6); fork.classList.toggle("bracket-drop-hot", hit); dd.hit = hit; } });
    const dEnd = e => { if (!dd || dd.id !== e.pointerId) return; const d = dd; dd = null;
      if (d.g) { d.g.remove(); document.body.classList.remove("is-dragging"); fork.classList.remove("bracket-drop-hot"); if (d.hit && e.type === "pointerup") b.click();
        b.dataset.dragged = "1"; setTimeout(() => delete b.dataset.dragged, 0); } };
    b.addEventListener("pointerup", dEnd); b.addEventListener("pointercancel", dEnd);
    b.style.touchAction = "none";
    opts.append(b);
  });
  body.append(fork, opts, live);
  const bar = actionBar(body);
  const lockBtn = h("button", { class: "btn primary big", type: "button", disabled: true, onclick: () => submit(false) }, tr("Lock in"));
  bar.append(lockBtn);
  const timer = seconds ? Timer(seconds, () => submit(false, true), body.parentNode.querySelector(".game-head")) : null;
  function submit(skipped, timedOut) {
    if (over) return; over = true; timer && timer.stop(); lockBtn.remove(); bar.querySelector(".skip-btn")?.remove();
    const choice = skipped || timedOut ? -1 : picked;
    const ok = choice === answer;
    [...opts.children].forEach((b, pos) => {
      const i = order[pos]; b.disabled = true;
      if (i === answer) paintChoice(b, true);
      else if (i === choice) paintChoice(b, false);
    });
    const pts = ok ? value : 0;
    recapNote({ slot: session.inProgress, kind: "mc", prompt: recapText(q.q), picked: choice < 0 ? "" : recapText(teams[choice]), correct: recapText(teams[answer]), status: skipped ? "skipped" : timedOut ? "timeout" : ok ? "right" : "wrong", pts: pts });
    answerBanner(body, { ok, answer: plainAnswer(showText(teams[answer])), skipped, timedOut, reveal: !ok, pts: pts });
    if (q.explain) afterBanner(body, h("p", { class: "muted tf-explain" }, q.explain));
    done(pts);
  }
  scheduleFit();
}
// Q3 match-records: 4×4 tap-to-pair (primary) + drag bonus. Right column seed-shuffled; left stays author order.
function matchQuestion(body, q, value, seconds, done) {
  const face = mvpFace(q);
  const left = (q.left || []).slice();
  const right = (q.right || []).slice();
  const pairs = (q.pairs || []).slice(); // pairs[i] = right-index for left[i]
  const n = left.length;
  if (spotHasPhoto(q)) body.append(sportsArt(q.img, face.celeb ? tr("Clue") : tr("Sports")));
  body.append(h("p", { class: spotPromptClass(q, true) }, showText(q.q)));
  body.append(h("p", { class: "drag-hint" }, questionHint(q, face.matchHint)));
  const live = h("div", { class: "sr-only", "aria-live": "polite", "aria-atomic": "true" });
  // rightOrder[pos] = original right index at display position
  let rightOrder = seededOrder(n, session.key + "|match-r|" + q.q);
  if (rightOrder.every((v, i) => v === i) && n > 1) rightOrder = seededOrder(n, session.key + "|match-r|" + q.q + "|reshuffle");
  // pairing: leftIdx -> rightIdx (original), or null
  const link = Array(n).fill(null);
  let selLeft = null, selRight = null, locked = false; // either side can be picked first
  const COLORS = ["#00f0ff", "#ff2fd6", "#ffe600", "#39ff88", "#ff8a3d"];
  const board = h("div", { class: "match-board" });
  const leftCol = h("div", { class: "match-col match-left" + (face.celeb ? " mvp-name" : ""), role: "list", "aria-label": tr(face.matchLeft) });
  const rightCol = h("div", { class: "match-col match-right" + (face.celeb ? " mvp-name" : ""), role: "list", "aria-label": tr(face.matchRight) });
  board.append(leftCol, rightCol);
  body.append(board, live);
  const announce = t => { live.className = "sr-only"; live.textContent = ""; void live.offsetWidth; live.textContent = t; };
  const pairedRight = () => new Set(link.filter(x => x != null));
  const render = () => {
    leftCol.innerHTML = ""; rightCol.innerHTML = "";
    left.forEach((name, i) => {
      const paired = link[i] != null;
      const color = paired ? COLORS[i % COLORS.length] : "";
      const num = paired ? String(i + 1) : "";
      const b = h("button", { class: "match-chip" + (selLeft === i ? " match-sel" : "") + (paired ? " match-paired" : ""),
        type: "button", role: "listitem", "aria-pressed": selLeft === i || paired ? "true" : "false",
        "data-left": i, disabled: locked,
        style: paired ? `--match-c:${color}` : "",
        onclick: () => onLeft(i) },
        paired ? h("span", { class: "match-num", "aria-hidden": "true" }, num) : null,
        h("span", { class: "match-label" }, showText(name)));
      if (!locked) enableDragLeft(b, i);
      leftCol.append(b);
    });
    rightOrder.forEach((ri, pos) => {
      const owner = link.findIndex(x => x === ri);
      const paired = owner >= 0;
      const color = paired ? COLORS[owner % COLORS.length] : "";
      const b = h("button", { class: "match-chip" + (selRight === ri ? " match-sel" : "") + (paired ? " match-paired" : ""),
        type: "button", role: "listitem", "aria-pressed": selRight === ri || paired ? "true" : "false",
        "data-right": ri, disabled: locked,
        style: paired ? `--match-c:${color}` : "",
        onclick: () => onRight(ri) },
        paired ? h("span", { class: "match-num", "aria-hidden": "true" }, String(owner + 1)) : null,
        h("span", { class: "match-label" }, showText(right[ri])));
      rightCol.append(b);
    });
    lockBtn.disabled = locked || link.some(x => x == null);
    scheduleFit();
  };
  const clearPairForRight = ri => { const i = link.findIndex(x => x === ri); if (i >= 0) link[i] = null; };
  const pairUp = (i, ri) => { // link left i with right ri; only pairs that used i or ri are released
    clearPairForRight(ri);
    link[i] = ri;
    announce(tr("Paired {0} with {1}", showText(left[i]), showText(right[ri])));
    selLeft = null; selRight = null; render();
  };
  const onLeft = i => {
    if (locked) return;
    if (selRight != null) { pairUp(i, selRight); return; } // right side was picked first
    if (link[i] != null) { // unpair
      const ri = link[i]; link[i] = null; selLeft = null;
      announce(tr("Unpaired {0} from {1}", showText(left[i]), showText(right[ri]))); render(); return;
    }
    if (selLeft === i) { selLeft = null; announce(tr("Selection cleared.")); render(); return; }
    selLeft = i; announce(tr("{0} selected. Tap its match on the other side.", showText(left[i]))); render();
  };
  const onRight = ri => {
    if (locked) return;
    const owner = link.findIndex(x => x === ri);
    if (selLeft != null) { pairUp(selLeft, ri); return; } // left side was picked first
    if (owner >= 0) { // unpair
      link[owner] = null; selRight = null;
      announce(tr("Unpaired {0}", showText(left[owner]))); render(); return;
    }
    if (selRight === ri) { selRight = null; announce(tr("Selection cleared.")); render(); return; }
    selRight = ri; announce(tr("{0} selected. Tap its match on the other side.", showText(right[ri]))); render();
  };
  function enableDragLeft(chip, i) {
    chip.addEventListener("pointerdown", e => {
      if (locked || e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest && false) return;
      e.preventDefault();
      const r0 = chip.getBoundingClientRect(), dy = e.clientY - r0.top, dx = e.clientX - r0.left;
      const ghost = chip.cloneNode(true); ghost.classList.add("drag-ghost"); ghost.removeAttribute("tabindex");
      Object.assign(ghost.style, { width: r0.width + "px", height: r0.height + "px", left: r0.left + "px", top: r0.top + "px" });
      document.body.append(ghost); document.body.classList.add("is-dragging");
      try { chip.setPointerCapture(e.pointerId); } catch {}
      let lastX = e.clientX, lastY = e.clientY, moved = false;
      const mv = ev => { if (ev.pointerId !== e.pointerId) return; lastX = ev.clientX; lastY = ev.clientY; ghost.style.left = (lastX - dx) + "px"; ghost.style.top = (lastY - dy) + "px"; if (Math.hypot(lastX - e.clientX, lastY - e.clientY) > 6) moved = true; };
      const up = ev => {
        if (ev && ev.pointerId !== e.pointerId) return;
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        ghost.remove(); document.body.classList.remove("is-dragging");
        // Touch taps fire pointerup and then a click. The click would call onLeft again and clear the selection.
        // Drop that follow-up click only. Keyboard clicks (detail 0) and other chips are left alone.
        const swallow = e2 => {
          const hit = e2.target && e2.target.closest && e2.target.closest("[data-left]");
          if (!(hit && +hit.dataset.left === i && (e2.detail > 0 || e2.pointerType === "touch"))) return;
          document.removeEventListener("click", swallow, true);
          e2.preventDefault(); e2.stopImmediatePropagation();
        };
        document.addEventListener("click", swallow, true);
        setTimeout(() => document.removeEventListener("click", swallow, true), 500);
        if (moved) {
          const el = document.elementFromPoint(lastX, lastY);
          const tgt = el && el.closest && el.closest(".match-right .match-chip");
          if (tgt && tgt.dataset.right != null) { selLeft = i; onRight(+tgt.dataset.right); }
        } else onLeft(i);
      };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  }
  const bar = actionBar(body);
  const lockBtn = h("button", { class: "btn primary big", type: "button", disabled: true, onclick: () => submit(false) }, tr("Lock in pairs"));
  bar.append(lockBtn);
  const timer = seconds ? Timer(seconds, () => submit(false, true), body.parentNode.querySelector(".game-head")) : null;
  function submit(skipped, timedOut) {
    if (locked) return; locked = true; timer && timer.stop(); lockBtn.remove(); bar.querySelector(".skip-btn")?.remove();
    body.querySelector(".drag-hint")?.remove();
    selLeft = null; selRight = null;
    let good = 0;
    for (let i = 0; i < n; i++) if (link[i] === pairs[i]) good++;
    const exact = good === n;
    let pts = 0;
    if (!skipped && !timedOut) pts = PARTIAL_MATCH && n ? Math.round(value * good / n) : (exact ? value : 0);
    // reveal
    left.forEach((_, i) => {
      const chip = leftCol.querySelector(`[data-left="${i}"]`);
      if (!chip) return;
      chip.disabled = true;
      chip.classList.toggle("order-right", link[i] === pairs[i]);
      chip.classList.toggle("order-wrong", link[i] !== pairs[i]);
    });
    rightOrder.forEach(ri => {
      const chip = rightCol.querySelector(`[data-right="${ri}"]`);
      if (!chip) return;
      chip.disabled = true;
      const owner = pairs.indexOf(ri);
      const linked = link[owner];
      chip.classList.toggle("order-right", linked === ri);
      chip.classList.toggle("order-wrong", linked !== ri);
    });
    // show correct mapping
    const lines = left.map((name, i) => showText(name) + " → " + showText(right[pairs[i]]));
    body.append(h("p", { class: "muted order-reveal" }, tr("Correct: ") + lines.join("; ")));
    if (q.explain) body.append(h("p", { class: "muted tf-explain" }, q.explain));
    const msg = skipped ? "Skipped. +0" : timedOut ? "Time's up. +0" : exact ? tr("Correct! +{0}", pts) : PARTIAL_MATCH ? tr("{0}/{1} correct → +{2}", good, n, pts) : tr("Not quite. +0");
    feedback(body, exact && !skipped && !timedOut ? true : pts > 0 ? null : false, msg);
    recapNote({ slot: session.inProgress, kind: "match", prompt: recapText(q.q), pts: pts, photo: spotHasPhoto(q) ? q.img : "", rows: left.map((name, idx) => ({ left: recapText(name), picked: link[idx] == null ? "" : recapText(right[link[idx]]), correct: recapText(right[pairs[idx]]), ok: link[idx] === pairs[idx] })) });
    done(pts);
  }
  render();
}
// Pair, reveal, and slider. Usable from any category that plays a question object.
// Timeout scores only what was locked: tapped pair rounds, a correct reveal, or a locked slider. Otherwise 0.
// No Skip: these use the category timer, same as Sports and Brain Teaser.
function typeHead(body) { return body.parentNode && body.parentNode.querySelector(".game-head"); }
function typeDiff(q) {
  const name = { easy: "Easy", medium: "Medium", hard: "Hard" }[q && q.difficulty];
  return name ? h("p", { class: "q-diff" }, tr(name)) : null;
}
function typeExplain(body, q) { if (q && q.explain) body.append(h("p", { class: "muted tf-explain" }, showText(q.explain))); }
function playNewType(body, q, value, seconds, done, pairFallback) {
  if (!q || (q.type !== "pair" && q.type !== "reveal" && q.type !== "slider")) return false;
  if (q.type === "pair") pairQuestion(body, q, value, pairFallback != null ? pairFallback : 8, done);
  else if (q.type === "reveal") revealQuestion(body, q, value, seconds, done);
  else sliderQuestion(body, q, value, seconds, done);
  return true;
}
function pairQuestion(body, q, value, seconds, done) {
  const rounds = Array.isArray(q.rounds) ? q.rounds : [];
  const n = rounds.length;
  let i = 0, correct = 0, over = false, awaiting = false;
  const pairDiff = typeDiff(q); if (pairDiff) body.append(pairDiff);
  if (inSpotlight() && spotHasPhoto(q)) body.append(sportsArt(q.img, "Sports"));
  body.append(h("p", { class: spotPromptClass(q) }, pairLabel(q.prompt || "")));
  const meta = h("p", { class: "pair-meta" });
  const roundQ = h("p", { class: "pair-q" }); // optional per-round question (Dec 15 "Tribute to Liv and Dan"); hidden unless a round has "q"
  const cards = h("div", { class: "pair-cards" });
  const note = h("p", { class: "pair-note" });
  body.append(meta, roundQ, cards, note);
  const bar = actionBar(body);
  const roundSecs = pairRoundSeconds(q, seconds);
  let roundTimer = null;
  const banked = bankedPartial();
  function stopRoundTimer() {
    if (roundTimer) { roundTimer.stop(); roundTimer = null; }
    const head = typeHead(body);
    if (head) head.querySelectorAll(".timer").forEach(n => n.remove());
  }
  function armRoundTimer() {
    stopRoundTimer();
    if (roundSecs > 0) roundTimer = Timer(roundSecs, () => lockRound(null, true), typeHead(body));
  }
  const scoreNow = () => { if (session) { session.inProgress = session.inProgress == null ? 0 : session.inProgress; track(banked + window.Answers.pairScore(correct, n, value)); } };
  function render() {
    const r = rounds[i];
    awaiting = false;
    body.querySelectorAll(":scope > .ans-pop").forEach(el => el.remove());
    meta.textContent = tr("Round {0} of {1}", i + 1, n);
    const rq = r.q != null ? pairLabel(r.q) : "";
    roundQ.textContent = rq; roundQ.hidden = !rq;
    note.textContent = "";
    note.className = "pair-note";
    cards.replaceChildren();
    bar.replaceChildren();
    ["left", "right"].forEach(side => {
      const b = h("button", { type: "button", class: "opt pair-card", "data-side": side }, pairLabel(r[side]));
      b.onclick = () => lockRound(side, false);
      cards.append(b);
    });
    armRoundTimer();
  }
  function lockRound(side, timedOut) {
    if (over || awaiting) return;
    awaiting = true;
    stopRoundTimer();
    const r = rounds[i];
    const ok = !timedOut && side === r.correct;
    if (ok) correct++;
    [...cards.children].forEach(b => {
      b.disabled = true;
      if (b.dataset.side === r.correct) paintChoice(b, true);
      else if (!timedOut && b.dataset.side === side) paintChoice(b, false);
    });
    const answerText = pairLabel(r[r.correct]);
    note.textContent = pairLabel(r.note) || "";
    note.className = "pair-note" + (note.textContent ? (ok ? " good" : " bad") : "");
    const gained = window.Answers.pairScore(correct, n, value) - window.Answers.pairScore(Math.max(0, correct - (ok ? 1 : 0)), n, value);
    recapNote({ slot: session.inProgress, kind: "pair", i: i, prompt: pairLabel(r.q || q.prompt || ""), picked: timedOut ? "" : pairLabel(r[side]), correct: answerText, status: timedOut ? "timeout" : ok ? "right" : "wrong", pts: gained });
    answerBanner(body, { ok, answer: answerText, timedOut, reveal: !ok, pts: gained });
    scoreNow();
    const last = i >= n - 1;
    const b = h("button", { type: "button", class: "btn primary big" }, last ? tr("See score") : tr("Next round →"));
    b.onclick = () => { if (last) finish(false); else { i++; render(); } };
    bar.replaceChildren(b);
  }
  function finish(timedOut) {
    if (over) return;
    over = true;
    stopRoundTimer();
    body.querySelectorAll(":scope > .ans-pop").forEach(el => el.remove());
    [...cards.querySelectorAll("button")].forEach(b => { b.disabled = true; });
    bar.replaceChildren();
    const pts = window.Answers.pairScore(correct, n, value);
    const msg = (timedOut ? tr("Time's up. ") : "") + tr("{0} of {1} rounds. +{2}", correct, n, pts);
    feedback(body, pts === value ? true : pts > 0 ? null : false, msg);
    typeExplain(body, q);
    done(pts);
  }
  if (!n) { finish(false); return; }
  render();
}
// Same wrong-list the typed path passes (src.wrong || src.options). Reveal was dropping it.
function revealAnswerOpts(q) {
  const parts = window.Answers.splitAccept(q && q.accept);
  const given = [].concat(parts.given, (q && q.given) || [], (q && q.exactOnly) || []);
  return { aliases: parts.aliases, given: given, exactOnly: q && q.exactOnly, q: showText((q && (q.prompt || q.q)) || ""), person: q && q.person, wrong: q && (q.wrong || q.options) };
}
function revealQuestion(body, q, value, seconds, done) {
  const clues = Array.isArray(q.clues) ? q.clues.slice() : [];
  const opts = revealAnswerOpts(q);
  let shown = 1, drawn = 0, over = false;
  const banked = bankedPartial();
  const revealDiff = typeDiff(q); if (revealDiff) body.append(revealDiff);
  body.classList.add("reveal-play", "rv-live");
  const scroll = h("div", { class: "reveal-scroll" });
  if (inSpotlight() && spotHasPhoto(q)) scroll.append(sportsArt(q.img, "Clue"));
  scroll.append(h("p", { class: spotPromptClass(q) }, showText(q.prompt || "")));
  const list = h("div", { class: "reveal-clues" });
  scroll.append(list);
  body.append(scroll);
  const input = h("input", { class: "txt", placeholder: tr("Type your answer"), autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "go", "aria-label": tr("Type your answer") });
  const form = h("form", { class: "answer", onsubmit: e => { e.preventDefault(); submit(); } }, input, h("button", { class: "btn primary", type: "submit" }, tr("Lock in")));
  body.append(form);
  const next = h("button", { type: "button", class: "btn clue-btn", "aria-label": tr("Next clue") }, tr("Next clue"));
  next.onclick = () => advance();
  // Keep the input focused (and the keyboard up) while Next clue is tapped, so the screen does not jump.
  next.addEventListener("mousedown", e => e.preventDefault());
  const head = typeHead(body);
  const timer = seconds ? Timer(seconds, () => end(0, true), head) : null;
  if (head) {
    const row = h("div", { class: "timer-row" });
    const bar = head.querySelector(".timer");
    if (bar) bar.replaceWith(row);
    else head.append(row);
    if (bar) row.append(bar);
    row.append(next);
  } else {
    body.append(next);
  }
  // Pin the page to the visible area. With the keyboard up (iOS and current Android Chrome shrink only the visual
  // viewport) the page is fixed to that area, so the header, timer, clues, Next clue and Lock in always stay on screen,
  // and short areas switch to compact chips and a one-row answer bar.
  const root = document.documentElement;
  const COMPACT_BELOW = 600;
  const tiers = ["", "rv-t1", "rv-t2", "rv-t3", "rv-t4"];
  function fitClues() {
    if (over || !scroll.isConnected) return;
    for (const t of tiers) {
      scroll.className = "reveal-scroll" + (t ? " " + t : "");
      if (scroll.scrollHeight <= scroll.clientHeight + 1) break;
    }
  }
  function syncView() {
    if (over) return;
    if (!body.isConnected) { release(); return; }
    const v = window.visualViewport;
    const vh = Math.round(v ? v.height : innerHeight), top = Math.round(v ? v.offsetTop : 0);
    root.classList.add("rv-pin");
    root.style.setProperty("--app-h", vh + "px");
    root.style.setProperty("--rv-tf", top > 0 ? "translateY(" + top + "px)" : "none");
    document.body.classList.toggle("rv-compact", vh < COMPACT_BELOW);
    if (scrollX || scrollY) scrollTo(0, 0);
    fitClues();
  }
  function release() {
    if (rvRelease === release) rvRelease = null;
    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", syncView);
      window.visualViewport.removeEventListener("scroll", syncView);
    }
    removeEventListener("resize", syncView);
    removeEventListener("orientationchange", syncView);
    root.classList.remove("rv-pin");
    root.style.removeProperty("--app-h");
    root.style.removeProperty("--rv-tf");
    document.body.classList.remove("rv-compact");
  }
  rvRelease = release;
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncView);
    window.visualViewport.addEventListener("scroll", syncView);
  }
  addEventListener("resize", syncView);
  addEventListener("orientationchange", syncView);
  // Each new clue is appended (never rebuilt) and pops in (scale + fade, 200 ms; fade only under Reduce Motion).
  // Everything else stays where it is: the answer bar is pinned to the bottom and Next clue keeps its space.
  function draw(animate) {
    while (drawn < shown) {
      const n = drawn++;
      const el = h("p", { class: "reveal-clue" + (animate !== false ? " rv-new" : "") }, h("b", {}, tr("Clue {0} of {1}", n + 1, clues.length)), " ", showText(clues[n]));
      el.addEventListener("animationend", () => el.classList.remove("rv-new"), { once: true });
      list.append(el);
    }
    const last = shown >= clues.length;
    next.disabled = last;
    next.classList.toggle("rv-off", last);
    next.setAttribute("aria-hidden", last ? "true" : "false");
    fitClues();
    if (scroll.scrollHeight > scroll.clientHeight + 1) scroll.scrollTop = scroll.scrollHeight;
  }
  function advance() {
    if (over || shown >= clues.length) return;
    shown++;
    input.value = "";
    draw();
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }
  function submit() {
    if (over) return;
    if (!input.value.trim()) { input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); return; }
    const hit = typedSuggestion(input.value, [q.answer], opts);
    input.dataset.corrected = hit.ok && hit.corrected ? "1" : "";
    if (hit.suggest) {
      next.disabled = true;
      offerSpelling(body, hit.canonical || q.answer, () => {
        next.disabled = false;
        // Confirming a corrected spelling locks in that name. Points only if that name is the answer.
        if (hit.ok) end(shown, false);
        else if (shown < clues.length) advance();
        else end(0, false);
      }, () => {
        next.disabled = shown >= clues.length;
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      });
      return;
    }
    clearSpelling(body);
    if (hit.ok) return end(shown, false);
    if (shown < clues.length) return advance();
    end(0, false);
  }
  function end(stage, timedOut) {
    if (over) return;
    over = true;
    clearSpelling(body);
    timer && timer.stop();
    release();
    body.classList.remove("rv-live");
    // Dec 5: after the answer the clue area stops filling the screen (it shrinks and scrolls inside itself when
    // space is short), so the banner, explanation, category score and Next always fit on screen at 360-430 wide.
    body.classList.add("rv-over");
    scroll.className = "reveal-scroll";
    // dec7 QA: once the banner, explanation, score and Next are in, switch to tighter clue chips (up to rv-t3) so the clue
    // list fits without scrolling inside itself. Only when a tier fits; otherwise the clue area keeps scrolling as before.
    const fitOver = () => {
      if (!scroll.isConnected) return;
      for (const t of tiers.slice(0, 4)) {
        scroll.className = "reveal-scroll" + (t ? " " + t : "");
        if (scroll.scrollHeight <= scroll.clientHeight + 1) return;
      }
      scroll.className = "reveal-scroll";
    };
    try {
      const mo = new MutationObserver(() => fitOver());
      mo.observe(body, { childList: true });
      setTimeout(() => mo.disconnect(), 8000);
      requestAnimationFrame(fitOver);
    } catch (e) {}
    dropKeyboard(body); // before disabling: a disabled input never fires blur, so iOS kept the keyboard up
    input.disabled = true;
    form.querySelector("button")?.remove();
    next.remove();
    const pts = window.Answers.revealScore(stage, value, clues.length);
    if (session) { session.inProgress = session.inProgress == null ? 0 : session.inProgress; track(banked + pts); }
    const ans = titleCase(q.answer || "");
    const ok = !timedOut && stage > 0;
    if (!timedOut) paintTyped(input, ok);
    recapNote({ slot: session.inProgress, kind: "reveal", prompt: recapText(q.prompt || q.q || ""), typed: input.value || "", correct: ans, clues: ok ? stage : shown, status: timedOut ? "timeout" : ok ? "right" : "wrong", pts: pts, photo: spotHasPhoto(q) ? q.img : "" });
    answerBanner(body, { ok, answer: ans, timedOut, reveal: !ok, pts, clue: ok ? stage : 0, extra: ok && input.dataset.corrected ? tr("Correct spelling: {0}", ans) : "" });
    if (q.explain) afterBanner(body, h("p", { class: "muted tf-explain" }, showText(q.explain)));
    done(pts);
    fitOver();
  }
  draw();
  syncView();
  setTimeout(() => {
    if (over) return;
    try { input.focus({ preventScroll: true }); } catch (e) { try { input.focus(); } catch (err) {} }
    syncView();
  }, 50);
}
window.BCReveal = Object.freeze({ opts: revealAnswerOpts });
function sliderSnap(n, min, max, step) {
  const s = step > 0 ? step : 1;
  const clamped = Math.min(max, Math.max(min, n));
  const k = Math.round((clamped - min) / s);
  return Math.min(max, Math.max(min, +(min + k * s).toFixed(6)));
}
function sliderArt(q) {
  if (typeof q.marbles === "number" && window.marbleJar) {
    const jar = window.marbleJar(q.marbles);
    if (!jar) return null;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", jar.jar.view);
    svg.setAttribute("class", "jar-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", tr("A jar of marbles"));
    const glass = document.createElementNS("http://www.w3.org/2000/svg", "path");
    glass.setAttribute("d", jar.jar.d);
    glass.setAttribute("class", "jar-glass");
    svg.append(glass);
    const colors = ["#E8582A", "#1F2C7A", "#F2C230", "#2E9B57", "#C0262D"];
    jar.pts.forEach((p, i) => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", jar.r * 0.86);
      c.setAttribute("fill", colors[i % colors.length]);
      svg.append(c);
    });
    return svg;
  }
  if (typeof q.image === "string" && q.image.trim()) return h("img", { class: "slider-photo", src: q.image, alt: "" });
  return null;
}
function sliderQuestion(body, q, value, seconds, done) {
  const min = q.min, max = q.max, step = q.step > 0 ? q.step : 1;
  const tol = q.tolerance == null ? 0 : q.tolerance;
  const percent = q.scale === "percent";
  const perPct = q.per_pct == null ? 20 : q.per_pct;
  let valueNow = q.start != null && Number.isFinite(Number(q.start)) ? sliderSnap(Number(q.start), min, max, step) : window.Answers.sliderStart(min, max, step);
  let over = false;
  const banked = bankedPartial();
  const art = sliderArt(q);
  const sliderDiff = typeDiff(q); if (sliderDiff) body.append(sliderDiff);
  body.append(h("p", { class: inSpotlight() && !art && !spotHasPhoto(q) ? "prompt nopic-q" : "prompt" }, showText(q.prompt || "")));
  if (art) body.append(h("div", { class: "slider-art" }, art));
  const unit = q.unit ? h("span", { class: "slider-unit" }, tr(q.unit)) : null;
  const val = h("b", { class: "slider-val" }, String(valueNow));
  const range = h("input", { class: "slider-range", type: "range", min: String(min), max: String(max), step: String(step), value: String(valueNow), "data-answer": String(q.answer), "aria-label": showText(q.prompt) || tr("Your answer") });
  const typed = q.typed ? h("input", { class: "txt slider-type", type: "number", inputmode: "numeric", min: String(min), max: String(max), step: String(step), value: String(valueNow), "aria-label": tr("Type a number") }) : null;
  const show = n => {
    if (!Number.isFinite(n)) return;
    valueNow = sliderSnap(n, min, max, step);
    range.value = String(valueNow);
    val.textContent = String(valueNow);
    if (typed && document.activeElement !== typed) typed.value = String(valueNow);
  };
  range.oninput = () => show(+range.value);
  if (typed) typed.oninput = () => { if (typed.value === "" || typed.value === "-") return; show(+typed.value); };
  // Think Fast guesstimate (think-riddle.js closeness curve): full points within ±fullWithinPct, down to 0 at ±zeroAtPct.
  const band = q.bandScore && window.ThinkRiddle && typeof ThinkRiddle.guessScore === "function" ? q.bandScore : null;
  const hint = band
    ? tr("Full points within {0}% of the answer. The farther off you are, the fewer points, down to 0 at {1}% off.", band.fullWithinPct, band.zeroAtPct)
    : percent
    ? tr("Each 1% off costs {0} points.", perPct) + (tol > 0 ? " " + tr("Full points within {0}.", tol) : "")
    : tr("Each 1 off costs {0} points.", q.per_unit) + (tol > 0 ? " " + tr("Full points within {0}.", tol) : "");
  // Luke, Dec 10: no -10/-1/+1/+10 step buttons; players drag the bar (arrow keys still work on the native range).
  body.append(h("p", { class: "slider-readout" }, val, unit), range);
  if (typed) body.append(h("label", { class: "slider-type-row" }, tr("Or type a number"), typed));
  body.append(h("p", { class: "muted slider-hint" }, hint));
  const bar = actionBar(body);
  const lock = h("button", { type: "button", class: "btn primary big" }, tr("Lock in"));
  lock.onclick = () => finish(false);
  bar.append(lock);
  const timer = seconds ? Timer(seconds, () => finish(true), typeHead(body)) : null;
  function finish(timedOut) {
    if (over) return;
    over = true;
    timer && timer.stop();
    range.disabled = true;
    if (typed) typed.disabled = true;
    lock.remove();
    const guess = timedOut ? null : valueNow;
    const scoreOpts = { scale: q.scale, per_unit: q.per_unit, per_pct: q.per_pct, tolerance: q.tolerance };
    const pts = guess == null ? 0 : band ? ThinkRiddle.guessScore(guess, band, value) : window.Answers.sliderScore(guess, q.answer, value, scoreOpts);
    if (session) { session.inProgress = session.inProgress == null ? 0 : session.inProgress; track(banked + pts); }
    const off = guess == null ? null : Math.abs(guess - q.answer);
    const shown = answerAmount(String(q.answer), q.unit);
    const pct = guess == null || !q.answer ? null : off / Math.abs(q.answer) * 100;
    const numText = n => Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
    let msg;
    if (timedOut) msg = tr("Time's up. Answer: {0}. +0", shown);
    else if (off === 0) msg = tr("Exact. Answer: {0}. +{1}", shown, pts);
    else if (!percent && tol > 0 && off <= tol) msg = tr("Within range. Answer: {0}. +{1}", shown, pts);
    else if (percent && tol > 0 && pct <= tol) msg = tr("Within range. Answer: {0}. +{1}", shown, pts);
    else if (band) msg = tr("Off by {0}%. Answer: {1}. +{2}", numText(pct), shown, pts);
    else if (percent) msg = tr("Off by {0}%. +{1}", numText(pct), pts);
    else msg = tr("Off by {0}. Answer: {1}. +{2}", numText(off), shown, pts);
    feedback(body, pts === value ? true : pts > 0 ? null : false, msg);
    typeExplain(body, q);
    if (q.source) body.append(h("p", { class: "muted tf-source" }, tr("Source: {0}", q.source)));
    liftGuesstimateTail(body);
    recapNote({ slot: session.inProgress, kind: "guess", prompt: recapText(q.prompt || q.q || ""), typed: guess == null ? "" : String(guess), correct: shown, status: timedOut ? "timeout" : pts === value ? "right" : pts > 0 ? "partial" : "wrong", pts: pts });
    done(pts);
  }
}
// 375x667 only: the jelly-bean explain sits on the bottom edge, under the lock/action strip.
// Other phone widths and desktop already clear that line, so leave them alone.
function liftGuesstimateTail(body) {
  const line = body.querySelector(":scope > .tf-explain");
  if (!line) return;
  const place = () => {
    if (innerWidth !== 375 || innerHeight !== 667 || !line.isConnected) return;
    const r = line.getBoundingClientRect();
    if (r.height < 1 || r.bottom <= innerHeight - 12) return;
    const art = body.querySelector(":scope > .slider-art");
    const img = art && art.querySelector("img");
    if (img) {
      const over = Math.ceil(r.bottom - (innerHeight - 16));
      const ih = img.getBoundingClientRect().height;
      if (ih > 48) img.style.maxHeight = Math.max(48, ih - over) + "px";
    }
    body.classList.add("fit-scroll");
    line.style.scrollMarginBottom = "16px";
    requestAnimationFrame(() => { if (line.isConnected && line.getBoundingClientRect().bottom > innerHeight - 8) line.scrollIntoView({ block: "end" }); });
  };
  requestAnimationFrame(place);
}
function runSlotDemo() {
  const demo = window.SLOT_DEMO || {};
  const shot = (location.search.match(/[?&]shot=(world|warp|mc|order|orderhint|match|matchhint|secs|think|emoji|flip)\b/) || [])[1] || "world";
  session.practice = true;
  session.inProgress = shot === "warp" || shot === "mc" || shot === "secs" ? 1 : shot === "world" ? 0 : shot === "think" || shot === "emoji" ? 4 : shot === "flip" ? 3 : 2;
  session.partial = 0;
  session.partialCat = session.inProgress;
  session.scores = shot === "world" ? [] : shot === "warp" || shot === "mc" || shot === "secs" ? [0] : shot === "think" || shot === "emoji" ? [0, 0, 0, 0] : shot === "flip" ? [0, 0, 0] : [0, 0];
  const q = { order: demo.order, orderhint: demo.orderHint, match: demo.match, matchhint: demo.matchHint }[shot];
  if (shot === "world") session.set = Object.assign({}, session.set, { worldRush: demo.world });
  else if (shot === "warp") session.set = Object.assign({}, session.set, { history: demo.history });
  else if (shot === "mc") session.set = Object.assign({}, session.set, { history: demo.historyOther });
  else if (shot === "secs") session.set = Object.assign({}, session.set, { history: { r1: demo.timed, r2: demo.history.r2 } });
  else if (shot === "think") session.set = Object.assign({}, session.set, { thinkFast: [demo.thinkPair, { q: "Type belief.", answers: ["belief"] }] });
  else if (shot === "emoji") session.set = Object.assign({}, session.set, { thinkFast: (window.EMOJI_DEMO || [])[0] });
  else if (shot === "flip") session.set = Object.assign({}, session.set, { wordFlip: demo.flip });
  else session.set = Object.assign({}, session.set, { sports: [q, q, q] });
  if (shot === "warp" || shot === "mc" || shot === "secs") history();
  else if (shot === "world") worldRush();
  else if (shot === "think" || shot === "emoji") thinkFast();
  else if (shot === "flip") wordFlip();
  else sports();
}
function runTypeDemo() {
  const list = (window.TYPE_DEMO || []).slice();
  const shot = (location.search.match(/[?&]shot=(pair|reveal|slider)\b/) || [])[1];
  let i = 0;
  if (shot) { const j = list.findIndex(q => q.type === shot); if (j >= 0) i = j; }
  const ask = () => {
    if (!list.length) return;
    const q = list[i];
    session.demoAt = i;
    session.inProgress = 0;
    session.partial = 0;
    const value = q.points || 300;
    const body = screen("✦ " + tr("Type demo"), tr("Example {0} of {1} · {2} pts", i + 1, list.length, value));
    const next = pts => {
      session.scores.push(pts);
      session.inProgress = null;
      i++;
      if (i < list.length) nextBtn(actionBar(body), tr("Next example →"), ask);
      else {
        session.demoAt = list.length - 1;
        const doneBody = screen(tr("Type demo"), tr("Practice"));
        const total = session.scores.reduce((a, b) => a + b, 0);
        doneBody.append(h("p", { class: "prompt" }, tr("Demo complete")), h("p", { class: "slider-val" }, fmt(total)), h("p", { class: "muted" }, tr("This practice demo is not saved.")));
      }
    };
    if (!playNewType(body, q, value, 45, next)) next(0);
  };
  ask();
}

function sports() {
  const qs = session.set.sports, vals = [250, 350, 400], labels = ["Easy", tr("Medium"), "Hard"];
  let total = 0, i = 0; const log = [];
  // Preview-only: ?preview=YYYY-MM-DD&only=slot3&q=2 or q=3 opens that Spotlight question. Inert without ?preview=.
  if (typeof PREVIEW_KEY === "string" && PREVIEW_KEY && session && session.previewOnly === 3) {
    const qn = (location.search.match(/[?&]q=([23])\b/) || [])[1];
    if (qn) i = Number(qn) - 1;
  }
  const ask = () => {
    const q = qs[i] || {}, body = screen("🏆 " + tr("Spotlight"), tr("Question {0} of 3 · {1} · {2} pts", i + 1, tr(labels[i]), vals[i]));
    const face = mvpFace(q);
    const after = pts => { total += pts; track(total); log.push(pts); i++; if (i < 3) nextBtn(actionBar(body), tr("Next question →"), ask); else { // Nov 1: hold on the right/wrong feedback before the score + results popup take over (phone one-tap MC)
        const fb = body.querySelector(".fb"); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
        setTimeout(() => { if (body.isConnected) catDone(body, total, log.join("/")); }, 1500); } };
    const t = q.type || "text";
    if (playNewType(body, q, vals[i], SPORTS_SECONDS, after)) { /* pair, reveal, or slider */ }
    else if (t === "order") orderQuestion(body, q, vals[i], SPORTS_SECONDS, after);
    else if (t === "bracket") bracketQuestion(body, q, vals[i], SPORTS_SECONDS, after);
    else if (t === "match") matchQuestion(body, q, vals[i], SPORTS_SECONDS, after);
    else if (t === "multi") multiQuestion(body, q, vals[i], SPORTS_SECONDS, after);
    else if (t === "guess") guessQuestion(body, q, vals[i], SPORTS_SECONDS, after, { timeoutZero: true });
    else if (t === "mc") mcQuestion(body, q.q, q.options, q.a, vals[i], SPORTS_SECONDS, after, q.img ? sportsArt(q.img, face.celeb ? tr("Clue") : tr("Sports")) : q.visual);
    else if (q.kind === "common-teammate") {
      // Five player clues, one shared teammate. Typed answer, lenient checker with person-name (surname) matching.
      const ans = q.answers || [q.answer], src = Object.assign({}, q, { answers: ans, person: q.person !== false });
      const clues = h("ol", { class: "ct-clues", "aria-label": tr("Clues") }, ...(q.clues || []).map(c => h("li", {}, showText(c))));
      textQuestion(body, q.q, ans, vals[i], SPORTS_SECONDS, after, clues, ans[0], q.explain, src, { timeoutZero: true });
    }
    else if (face.celeb && Array.isArray(q.clues) && q.clues.length) {
      const ans = q.answers || (q.answer ? [q.answer] : []);
      const clues = h("ol", { class: "ct-clues mvp-name", "aria-label": tr("Clues") }, ...q.clues.map(c => h("li", {}, showText(c))));
      textQuestion(body, q.q, ans, vals[i], SPORTS_SECONDS, after, clues, ans[0] || "", q.explain, q, { timeoutZero: true });
    }
    else {
      const visKinds = { "stat-chart": "Stat chart", moment: "Memorable moment", "color-swatch": "Team colours", "jersey-number": "Jersey number" };
      const art = q.img ? sportsArt(q.img, face.celeb ? tr(face.artAlt) : (visKinds[q.kind] || "Sports art")) : q.visual;
      textQuestion(body, q.q, q.answers || [], vals[i], SPORTS_SECONDS, after, art, (q.answers || [])[0] || "", q.explain, q, { timeoutZero: true });
    }
  };
  ask();
}
function textQuestion(body, q, answers, value, seconds, done, visual, display, explain, src, tq) {
  const noPic = decoVisual(visual) || (inSpotlight() && !visual); if (noPic) visual = null;
  if (visual) body.append(visual instanceof Node && visual.classList && (visual.classList.contains("tf-svg") || visual.classList.contains("ct-clues") || visual.classList.contains("seq-strip")) ? visual : h("div", { class: "visual" }, visual));
  body.append(h("p", { class: "prompt" + (noPic ? " nopic-q" : "") }, showText(q)));
  let over = false;
  const input = h("input", { class: "txt", placeholder: tr("Type your answer"), autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
  if (tq && tq.numeric) input.setAttribute("inputmode", "numeric"); // number-sequence part 1 (Dec 11): number pad on phones
  const form = h("form", { class: "answer", onsubmit: e => { e.preventDefault(); if (input.value.trim()) submit(input.value); } }, input, h("button", { class: "btn primary", type: "submit" }, tr("Lock in")));
  body.append(form); setTimeout(() => input.focus(), 50);
  const skipBar = ensureSkipBar(body, () => submit(null, false, true));
  // tq.timeoutZero (Sports): running out of time scores 0 with "Time's up", like mcQuestion's choose(-1).
  // Brain Teaser still grades a correct answer left in the box. A miss on the clock is Time's up, not Wrong answer.
  const timeUp = () => tq && tq.timeoutZero ? submit(null, true) : submit(input.value, "clock");
  const timer = seconds ? Timer(seconds, timeUp, body.parentNode.querySelector(".game-head")) : null;
  function finishTyped(ok, corrected, clock) {
    over = true; timer && timer.stop(); input.disabled = true; form.querySelector("button")?.remove();
    skipBar.querySelector(".skip-btn")?.remove();
    clearSpelling(body);
    const shown = titleCase(display);
    const note = () => { if (explain) afterBanner(body, h("p", { class: "muted tf-explain" }, explain)); };
    if (clock && !ok) { recapNote({ slot: session.inProgress, kind: "text", prompt: recapText(q), typed: input.value || "", correct: shown, status: "timeout", pts: 0 }); answerBanner(body, { ok: false, answer: shown, timedOut: true, reveal: true, pts: 0 }); note(); done(0); return; }
    paintTyped(input, ok);
    answerBanner(body, { ok, answer: shown, reveal: !ok, pts: ok ? value : 0, extra: ok && corrected ? tr("Correct spelling: {0}", shown) : "" });
    note();
    recapNote({ slot: session.inProgress, kind: "text", prompt: recapText(q), typed: input.value || "", correct: shown, status: ok ? "right" : "wrong", pts: ok ? value : 0 });
    done(ok ? value : 0);
  }
  function submit(v, timedOut, skipped) {
    if (over) return;
    const shown = titleCase(display);
    const clock = timedOut === "clock";
    const note = () => { if (explain) afterBanner(body, h("p", { class: "muted tf-explain" }, explain)); };
    if (skipped) { over = true; timer && timer.stop(); input.disabled = true; form.querySelector("button")?.remove(); skipBar.querySelector(".skip-btn")?.remove(); clearSpelling(body); recapNote({ slot: session.inProgress, kind: "text", prompt: recapText(q), typed: "", correct: shown, status: "skipped", pts: 0 }); answerBanner(body, { ok: false, answer: shown, skipped: true, reveal: true, pts: 0 }); note(); done(0); return; }
    if (timedOut === true) { over = true; timer && timer.stop(); input.disabled = true; form.querySelector("button")?.remove(); skipBar.querySelector(".skip-btn")?.remove(); clearSpelling(body); recapNote({ slot: session.inProgress, kind: "text", prompt: recapText(q), typed: input.value || "", correct: shown, status: "timeout", pts: 0 }); answerBanner(body, { ok: false, answer: shown, timedOut: true, reveal: true, pts: 0 }); note(); done(0); return; }
    // Exact and listed spellings lock in immediately. A close spelling is offered first, and the timer keeps running.
    const ansOpts = { aliases: src && src.aliases, wrong: src && (src.wrong || src.options), noSurname: src && src.noSurname, textOnly: src && src.textOnly, person: src && src.person, given: src && src.given, exactOnly: src && src.exactOnly, q: src && typeof src.q === "string" ? src.q : "" };
    const hit = typedSuggestion(v || "", answers, ansOpts);
    const ok = !!hit.ok;
    if (clock) { finishTyped(ok && !hit.suggest, false, true); return; }
    if (hit.suggest) {
      offerSpelling(body, hit.canonical || display, () => finishTyped(!!hit.ok, true, false), () => { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } });
      return;
    }
    finishTyped(ok, false, false);
  }
}

// ---------- 4. Word Challenge ----------
function wordChallenge() { ({ flip: wordFlip, bridge: wordBridge, conn: connections, odd: oddOneOut, anag: anagramRush })[wordGameFor(session.day).id](); }

// Accent-insensitive only for this tile word: ARCOÍRIS and ARCOIRIS are the same answer.
// Dictionary anagrams still require the exact tiled letters, so this does not widen other games.
function flipFold(s) { return String(s).normalize("NFD").replace(/\p{M}/gu, "").toUpperCase(); }
function flipAccept(word, guess, dict) {
  const sorted = x => x.split("").sort().join("");
  return guess === word || flipFold(guess) === flipFold(word) || (sorted(guess) === sorted(word) && dict && dict.has(guess));
}
function wordFlip() {
  const packed = flipPack(session.set.wordFlip), list = packed.list, flipSecs = packed.secs, R = rng(session.day);
  const body = screen("📝 Unscramble", "6 words · " + flipSecs + " seconds");
  let i = 0, total = 0, over = false, busy = false, built = [];
  const lastGuess = [];
  // Any dictionary word using exactly the same letters also counts (e.g. LISTEN for SILENT). window.FLIP_EXTRA_WORDS (content.js) adds a few more, e.g. CLEATS for CASTLE.
  const dict = new Set(Object.values(window.ANAGRAM_SETS || {}).flatMap(s => s.valid || []).concat(window.FLIP_EXTRA_WORDS || []).map(w => w.toUpperCase()));
  const hintEl = h("div", { class: "hint" }), slots = h("div", { class: "slots" }), tiles = h("div", { class: "tiles" }), prog = h("div", { class: "prog" });
  const ctrls = h("div", { class: "row" }, h("button", { class: "btn", onclick: () => { if (busy) return; clearFlipVerdict(); built.pop(); draw(); } }, tr("↩ Undo")), h("button", { class: "btn", onclick: () => { if (busy) return; clearFlipVerdict(); built = []; draw(); } }, tr("Clear")), h("button", { class: "btn shuffle-btn", type: "button", "aria-label": tr("Shuffle"), onclick: () => { if (busy) return; clearFlipVerdict(); letters = shuffleFreeTiles(letters, built); draw(); } }, tr("Shuffle")));
  // Skip is mid-screen in its own row so Undo/Clear/Shuffle still fit at 375px (especially in Spanish).
  // A skip is not a miss and does not reveal the word. The word goes to the end of the queue and
  // can still be solved for its normal points. It is a miss only if it is still unanswered when
  // the clock runs out (end() treats a missing results entry as a miss).
  const skipRow = h("div", { class: "row flip-skip-row" }, skipBtn(() => skipWord()));
  const skipNote = h("p", { class: "skip-note" }, tr("Skipped words come back at the end if time remains."));
  const results = [];
  let queue = list.slice(0, 6).map((_, k) => k), cur = 0;
  body.append(prog, hintEl, slots, tiles, ctrls, skipRow, skipNote);
  let letters = [];
  const val = k => k < 4 ? 150 : 200;
  const clearFlipVerdict = () => { body.querySelectorAll(":scope > .ans-pop").forEach(n => n.remove()); slots.classList.remove("right", "wrong"); };
  const load = () => {
    clearFlipVerdict();
    i = queue[0]; const [w] = list[i];
    do letters = shuffle(w.split("").map((c, k) => ({ c, k })), R); while (letters.map(l => l.c).join("") === w);
    built = []; draw();
  };
  const draw = () => {
    const [w, style, hint] = list[i];
    prog.textContent = tr("Word {0}/6 · {1} pts · Score {2}/1,000 pts", i + 1, val(i), fmt(total)) + (queue.length < 6 ? tr(" · {0} left", queue.length) : "");
    hintEl.innerHTML = ""; hintEl.append(h("span", { class: "badge" }, tr(style)), " ", hint);
    slots.innerHTML = ""; w.split("").forEach((_, k) => slots.append(h("span", { class: "slot" + (built[k] != null ? " on" : "") }, built[k] != null ? letters[built[k]].c : "")));
    tiles.innerHTML = ""; letters.forEach((l, k) => tiles.append(h("button", { class: "tile", disabled: built.includes(k), onclick: () => { if (busy) return; clearFlipVerdict(); built.push(k); draw(); check(); } }, l.c)));
  };
  const check = () => {
    const w = list[i][0];
    if (built.length < w.length) return;
    const guess = built.map(k => letters[k].c).join("");
    lastGuess[i] = guess;
    busy = true; // block input during the win/shake animation
    // A miss can be retried, so the banner does not give the word away. The clock and the 350/400 ms holds stay as they were.
    if (flipAccept(w, guess, dict)) { total += val(i); track(total); results[i] = true; slots.classList.add("win", "right"); answerBanner(body, { ok: true, quiet: true, pts: val(i) }); setTimeout(() => { if (!body.isConnected) return; slots.classList.remove("win", "right"); busy = false; advance(); }, 350); }
    else { slots.classList.add("shake", "wrong"); answerBanner(body, { ok: false, reveal: false, quiet: true }); setTimeout(() => { slots.classList.remove("shake"); busy = false; if (over) return; built = []; draw(); }, 400); }
  };
  const advance = () => { if (over) return; queue.shift(); if (!queue.length) end(); else load(); };
  // One tap skips one word. The lock does not stop the clock or block the next word once it lifts.
  let skipLock = false;
  const skipWord = () => {
    if (over || busy || skipLock) return;
    skipLock = true;
    clearFlipVerdict();
    queue.push(queue.shift());
    load();
    setTimeout(() => { skipLock = false; }, 300);
  };
  const end = () => {
    if (over) return; over = true; timer.stop(); clearFlipVerdict(); skipRow.remove(); skipNote.remove(); ctrls.remove(); tiles.remove(); slots.remove(); hintEl.remove(); prog.remove();
    body.append(h("ul", { class: "review" }, list.map(([w], k) => h("li", { class: results[k] ? "ok" : "no" }, (results[k] ? "✓ " : "✗ ") + w))));
    list.forEach((row, k) => recapNote({ slot: 3, kind: "flip", i: k, prompt: row[2] || row[0], typed: lastGuess[k] || "", correct: row[0], status: results[k] ? "right" : lastGuess[k] ? "wrong" : "timeout", pts: results[k] ? val(k) : 0 }));
    catDone(body, total, "flip");
  };
  onKey = e => {
    if (over) return false;
    if (busy) return /^[a-z]$/i.test(e.key) || e.key === "Backspace" ? undefined : false;
    if (e.key === "Backspace") { clearFlipVerdict(); built.pop(); draw(); return; }
    const keyFold = flipFold(e.key); if (keyFold.length === 1 && keyFold >= "A" && keyFold <= "Z") { const k = letters.findIndex((l, idx) => flipFold(l.c) === keyFold && !built.includes(idx)); if (k >= 0) { clearFlipVerdict(); built.push(k); draw(); check(); } return; }
    return false;
  };
  body.append(h("p", { class: "kbd-tip" }, "⌨️ Type letters on your keyboard · Backspace to undo"));
  const timer = Timer(flipSecs, end, body.parentNode.querySelector(".game-head"));
  load();
}

// Listed answers only (slot 2, plus an optional slot 3). Case, punctuation and spaces fold
// through the same norm used everywhere else. A second listed answer may also be typed as
// that puzzle's own left+answer or answer+right compound ("rain check", "drop box").
function bridgeDict() {
  const words = Object.values(window.ANAGRAM_SETS || {}).flatMap(s => (s.valid || []).concat(s.common || []));
  [].concat(window.FLIP_EXTRA_WORDS || []).forEach(w => words.push(w));
  const C = window.CONTENT || {};
  (C.wordFlip || []).forEach(day => (day || []).forEach(row => words.push(row && row[0])));
  (C.wordBridge || []).forEach(day => (day || []).forEach(p => (p || []).forEach(w => words.push(w))));
  (C.connections || []).forEach(day => ((day && day.groups) || []).forEach(g => (g.words || []).forEach(w => words.push(w))));
  return new Set(words.map(w => String(w || "").toUpperCase()).filter(Boolean));
}
// Word Bridge: only missing/extra letters or an adjacent swap. A substitution often makes a different word (CHECK/CHEEK, LIGHT/NIGHT).
function bridgeClose(guess, answer) {
  const a = String(guess || ""), b = String(answer || "");
  if (!a || !b || a === b) return a === b;
  if (Math.min(a.length, b.length) <= 3) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length !== b.length) {
    const longer = a.length > b.length ? a : b, shorter = a.length > b.length ? b : a;
    for (let i = 0; i < longer.length; i++) if (longer.slice(0, i) + longer.slice(i + 1) === shorter) return true;
    return false;
  }
  const d = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i);
  return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
}
function bridgeExact(puzzle, raw) {
  const v = norm(raw).toUpperCase().replace(/ /g, "");
  if (!v || !puzzle) return false;
  const answers = puzzle.slice(2).filter(s => typeof s === "string" && s.trim()).map(s => norm(s).toUpperCase().replace(/ /g, ""));
  if (answers.includes(v)) return true;
  if (answers.length < 2) return false;
  const left = norm(puzzle[0]).toUpperCase().replace(/ /g, ""), right = norm(puzzle[1]).toUpperCase().replace(/ /g, "");
  return answers.some(a => v === left + a || v === a + right);
}
function bridgeHit(puzzle, raw) {
  if (bridgeExact(puzzle, raw)) return true;
  const v = norm(raw).toUpperCase().replace(/ /g, "");
  if (!v || !puzzle) return false;
  const listed = puzzle.slice(2).filter(s => typeof s === "string" && s.trim());
  const answers = listed.map(s => norm(s).toUpperCase().replace(/ /g, ""));
  const left = norm(puzzle[0]).toUpperCase().replace(/ /g, ""), right = norm(puzzle[1]).toUpperCase().replace(/ /g, "");
  // A different real word is not a typo of the missing word (CHECK stays CHECK, not CHEEK).
  if (v === left || v === right) return false;
  if (bridgeDict().has(v) && !answers.includes(v)) return false;
  return answers.some(a => bridgeClose(v, a));
}
// Close-spelling banner names the listed answer that actually matched, including an optional 4th answer.
function bridgeShown(puzzle, raw) {
  const listed = (puzzle || []).slice(2).filter(s => typeof s === "string" && s.trim());
  if (!listed.length) return "";
  const fold = s => norm(s).toUpperCase().replace(/ /g, "");
  const typed = fold(raw);
  const answers = listed.map(fold);
  const left = fold(puzzle[0]), right = fold(puzzle[1]);
  const hit = listed.find((s, idx) => {
    const a = answers[idx];
    if (typed === a) return true;
    if (answers.length > 1 && (typed === left + a || typed === a + right)) return true;
    return bridgeClose(typed, a);
  });
  return String(hit || listed[0]).toUpperCase();
}
function wordBridge() {
  const list = session.set.wordBridge;
  const body = screen("📝 " + tr("Word Bridge"), tr("6 puzzles · 75 seconds"));
  let i = 0, total = 0, over = false, busy = false; const res = [];
  const lastGuess = [];
  const val = k => k < 4 ? 150 : 200;
  const prog = h("div", { class: "prog" }), puzzle = h("div", { class: "bridge" });
  const input = h("input", { class: "txt", placeholder: tr("Missing word"), autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
  const form = h("form", { class: "answer", onsubmit: e => { e.preventDefault(); guess(); } }, input, h("div", { class: "answer-row" }, h("button", { class: "btn primary", type: "submit" }, tr("Submit")), skipBtn(() => skipB(), tr("Skip →"))));
  let queue = list.slice(0, 6).map((_, k) => k);
  body.append(prog, puzzle, form, h("p", { class: "skip-note" }, tr("Skipped puzzles come back at the end if time remains.")));
  // Skip sits beside Submit (one row, mid-screen) so it is never under the phone's bottom browser bar.
  const clearBridgeVerdict = () => { body.querySelectorAll(":scope > .ans-pop").forEach(n => n.remove()); clearTyped(input); };
  input.addEventListener("input", () => { if (input.classList.contains("wrong")) clearBridgeVerdict(); });
  const draw = () => { clearBridgeVerdict(); i = queue[0]; const [a, b] = list[i]; prog.textContent = tr("Puzzle {0}/6 · {1} pts · Score {2}/1,000 pts", i + 1, val(i), fmt(total)) + (queue.length < 6 ? tr(" · {0} left", queue.length) : ""); puzzle.innerHTML = ""; puzzle.append(h("span", {}, a), h("span", { class: "gap" }, tr("?")), h("span", {}, b)); input.value = ""; input.focus(); };
  const guess = () => {
    if (over || busy) return; // lock during the win animation: a double Enter must not score twice / skip a puzzle
    if (!norm(input.value).replace(/ /g, "")) return;
    lastGuess[i] = input.value;
    // A miss can be retried for points, so the banner does not reveal the missing word.
    if (bridgeHit(list[i], input.value)) { busy = true; total += val(i); track(total); res[i] = true; paintTyped(input, true); const shownWord = bridgeShown(list[i], input.value); answerBanner(body, { ok: true, quiet: true, pts: val(i), extra: bridgeExact(list[i], input.value) ? "" : tr("Correct spelling: {0}", shownWord) }); puzzle.classList.add("win"); setTimeout(() => { busy = false; if (!body.isConnected) return; puzzle.classList.remove("win"); adv(); }, 300); }
    else { paintTyped(input, false); answerBanner(body, { ok: false, reveal: false, quiet: true }); form.classList.add("shake"); setTimeout(() => form.classList.remove("shake"), 400); input.select(); }
  };
  const adv = () => { if (over) return; queue.shift(); if (!queue.length) end(); else draw(); };
  const skipB = () => { if (over || busy) return; res[i] = false; queue.push(queue.shift()); draw(); };
  const end = () => {
    if (over) return; over = true; timer.stop(); clearBridgeVerdict(); form.remove(); puzzle.remove(); prog.remove();
    body.append(h("ul", { class: "review" }, list.map((p, k) => { const [a, b] = p, w = p.slice(2).filter(s => typeof s === "string" && s.trim()).join("/"); return h("li", { class: res[k] ? "ok" : "no" }, `${res[k] ? "✓" : "✗"} ${a} ${w} · ${w} ${b}`); })));
    list.forEach((p, k) => { const w = p.slice(2).filter(s => typeof s === "string" && s.trim()).join(" / "); recapNote({ slot: 3, kind: "bridge", i: k, prompt: p[0] + " ___ " + p[1], typed: lastGuess[k] || "", correct: w, status: res[k] ? "right" : lastGuess[k] ? "wrong" : "timeout", pts: res[k] ? val(k) : 0 }); });
    catDone(body, total, "bridge");
  };
  const timer = Timer(WG_SECS.bridge, end, body.parentNode.querySelector(".game-head"));
  draw();
}

// One away: the submitted tiles are the size of a real group, and exactly one of them is not in that group.
// A 3-tile day is one away at 2 of 3. A 4-tile day is one away at 3 of 4. Two or more tiles off is not.
function clustersOneAway(groups, selected) {
  if (!Array.isArray(groups) || !Array.isArray(selected) || selected.length < 2) return false;
  return groups.some(g => {
    const words = g && g.words;
    if (!Array.isArray(words) || words.length !== selected.length) return false;
    return words.filter(w => selected.includes(w)).length === words.length - 1;
  });
}
function connections() {
  const set = session.set.connections;
  const groupSize = (set.groups[0] && set.groups[0].words && set.groups[0].words.length) || 3;
  const groupCount = set.groups.length;
  const body = screen("📝 " + tr("Clusters"), tr("Find {0} groups of {1} · 90 seconds", groupCount, groupSize));
  const tiles = set.groups.flatMap(g => g.words);
  const pinned = Array.isArray(set.order) && set.order.length === tiles.length && set.order.every(w => tiles.indexOf(w) >= 0) && new Set(set.order).size === tiles.length;
  let words = pinned ? set.order.slice() : shuffle(tiles, rng(session.day)), sel = [], found = [], mistakes = 0, total = 0, over = false;
  const solved = h("div", { class: "solved" }), grid = h("div", { class: (groupSize === 4 ? "grid4" : "grid3") + (set.groups.flatMap(g => g.words).length > 9 ? " many" : "") }), info = h("div", { class: "prog" });
  // Secondary controls: small outline pills in their own row under the grid (visibly unlike the word tiles);
  // Submit is the primary action in the bottom bar.
  const ctrls = h("div", { class: "pill-row" },
    h("button", { class: "pill-btn", type: "button", onclick: () => { words = shuffle(words); draw(); } }, h("span", { "aria-hidden": "true" }, "⇄"), " " + tr("Shuffle")),
    h("button", { class: "pill-btn", type: "button", onclick: () => { sel = []; draw(); } }, h("span", { "aria-hidden": "true" }, "✕"), tr(" Deselect")));
  // Clusters is one board, not a queue. Skip must not end the round, spend a try, or reveal a group.
  // Unfound groups stay solvable for their normal points until the clock runs out (or three wrong guesses).
  const skipNote = h("p", { class: "skip-note" }, tr("Unsolved groups stay on the board while time remains."));
  body.append(info, solved, grid, ctrls, skipNote);
  const subBar = actionBar(body);
  subBar.append(h("button", { class: "btn primary big", id: "csub", onclick: () => submit() }, tr("Submit")), skipBtn(() => { if (over) return; sel = []; draw(); }));
  // Incremental updates: solved groups are appended once (their animation plays once);
  // selecting a word only toggles that tile's class; the grid is rebuilt only when words change.
  const shown = new Set(); let gridKey = "";
  const draw = () => {
    info.innerHTML = ""; info.append(tr("Score {0}/1,000 pts · Mistakes left: ", fmt(total)), h("b", {}, "●".repeat(3 - mistakes) + "○".repeat(mistakes)));
    found.forEach(g => { if (shown.has(g.name)) return; shown.add(g.name); solved.append(h("div", { class: "group g" + set.groups.findIndex(x => x.name === g.name) + (g.pts === 0 ? " missed" : "") }, h("b", {}, g.name + " · " + g.pts), h("span", {}, g.words.join(", ")))); });
    const key = words.join("|");
    if (key !== gridKey) {
      gridKey = key; grid.innerHTML = "";
      words.forEach(w => grid.append(h("button", { class: "wtile", "data-w": w, onclick: () => { if (over) return; if (sel.includes(w)) sel = sel.filter(x => x !== w); else if (sel.length < groupSize) sel.push(w); draw(); } }, w)));
    }
    [...grid.children].forEach(b => b.classList.toggle("sel", sel.includes(b.dataset.w)));
    const cs = $("#csub"); if (cs) cs.disabled = sel.length !== groupSize;
  };
  const submit = () => {
    const g = set.groups.find(g => g.words.every(w => sel.includes(w)));
    if (g) { found.push(g); total += g.pts; track(total); words = words.filter(w => !g.words.includes(w)); sel = []; if (found.length === groupCount) return end(); }
    else { mistakes++; const one = clustersOneAway(set.groups, sel); grid.classList.add("shake"); setTimeout(() => grid.classList.remove("shake"), 400); if (one) feedbackTmp(tr("One away!")); sel = []; if (mistakes >= 3) return end(); }
    draw();
  };
  const feedbackTmp = t => {
    const f = feedback(document.body, null, t);
    f.setAttribute("role", "status");
    // Fixed, outside the game column, so the tiles, score, and try dots do not move.
    f.style.position = "fixed";
    f.style.left = "16px";
    f.style.right = "16px";
    f.style.bottom = "max(84px, calc(16px + env(safe-area-inset-bottom) + 68px))";
    f.style.zIndex = "30";
    f.style.margin = "0";
    f.style.pointerEvents = "none";
    setTimeout(() => { if (f.isConnected) f.remove(); }, 1200);
  };
  const end = () => {
    if (over) return; over = true; timer.stop(); grid.remove(); ctrls.remove(); subBar.remove(); skipNote.remove();
    found = found.concat(set.groups.filter(g => !found.includes(g)).map(g => Object.assign({}, g, { pts: 0 })));
    draw();
    recapNote({ slot: 3, kind: "clusters", i: 0, mistakes: mistakes, groups: set.groups.map(g => ({ name: g.name, words: g.words.slice(), found: found.some(x => x.name === g.name && x.pts > 0) })) });
    catDone(body, total, "conn");
  };
  const timer = Timer(90, end, body.parentNode.querySelector(".game-head"));
  draw();
}

function oddOneOut() {
  const list = session.set.oddOneOut;
  const body = screen("📝 " + tr("Imposter"), tr("8 puzzles · 60 seconds"));
  let i = 0, total = 0, over = false; const res = [];
  const picks = [];
  const val = k => k < 4 ? 100 : 150;
  const prog = h("div", { class: "prog" }), opts = h("div", { class: "options two" });
  const promptEl = h("p", { class: "prompt" }, tr("Which one doesn't belong?"));
  const skipNote = h("p", { class: "skip-note" }, tr("Skipped puzzles come back at the end if time remains."));
  body.append(prog, promptEl, opts, skipNote);
  const oddBar = actionBar(body); oddBar.append(skipBtn(() => skipOdd()));
  let queue = list.slice(0, 8).map((_, k) => k);
  let drawnAt = 0, revealing = false;
  const draw = () => {
    drawnAt = performance.now();
    revealing = false;
    i = queue[0];
    body.querySelectorAll(":scope > .ans-pop").forEach(n => n.remove());
    oddBar.querySelectorAll("button").forEach(b => { b.disabled = false; });
    prog.textContent = tr("Puzzle {0}/8 · {1} · {2} pts · Score {3}/1,000 pts", i + 1, tr(i < 4 ? tr("Medium") : tr("Hard")), val(i), fmt(total)) + (queue.length < 8 ? tr(" · {0} left", queue.length) : "");
    promptEl.textContent = showText(list[i].prompt) || tr("Which one doesn't belong?");
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // no carried-over highlight
    opts.innerHTML = "";
    const oddOrder = session.key === "2026-12-31" ? list[i].words.map((_, k) => k) : seededOrder(list[i].words.length, session.key + "|odd|" + list[i].words.join(","));
    oddOrder.forEach(k => { const w = list[i].words[k]; opts.append(h("button", { class: "opt", "data-i": String(k), onclick: () => pickIt(k) }, w)); });
  };
  // The 60s clock is not paused. The short hold only keeps the green/red boxes and the banner on screen.
  const showOdd = (picked, ok) => {
    revealing = true;
    const puzzle = list[i];
    oddBar.querySelectorAll("button").forEach(b => { b.disabled = true; });
    [...opts.children].forEach(b => {
      const idx = +b.dataset.i;
      if (idx === puzzle.odd) paintChoice(b, true);
      else if (idx === picked) paintChoice(b, false);
      else b.disabled = true;
    });
    answerBanner(body, { ok: !!ok, answer: puzzle.words[puzzle.odd], reveal: true, quiet: true, pts: ok ? val(i) : 0 });
    setTimeout(() => { if (!body.isConnected || over) return; adv(); }, 450);
  };
  const adv = () => { if (over) return; queue.shift(); if (!queue.length) end(); else draw(); };
  // Skip does not reveal the odd word and does not spend the puzzle. A later correct tap still scores.
  // res[i] stays false only if the puzzle is still unanswered when the clock runs out.
  const skipOdd = () => { if (over || revealing || performance.now() - drawnAt < 300) return; res[i] = false; queue.push(queue.shift()); draw(); };
  const pickIt = k => { if (over || revealing || performance.now() - drawnAt < 300) return; if (k < 0) return skipOdd(); const ok = k === list[i].odd; res[i] = ok; picks[i] = k; if (ok) { total += val(i); track(total); } showOdd(k, ok); };
  const end = () => {
    if (over) return; over = true; timer.stop(); body.querySelectorAll(":scope > .ans-pop").forEach(n => n.remove()); opts.remove(); oddBar.remove(); skipNote.remove(); prog.remove(); body.querySelector(".prompt").remove();
    body.append(h("ul", { class: "review" }, list.map((p, k) => h("li", { class: res[k] ? "ok" : "no" }, `${res[k] ? "✓" : res[k] === false ? "✗" : "–"} ${p.words.join(" · ")} — ${p.why}`))));
    list.forEach((p, k) => recapNote({ slot: 3, kind: "odd", i: k, prompt: (p.words || []).join(" · "), typed: picks[k] == null ? "" : p.words[picks[k]], correct: p.words[p.odd], status: res[k] ? "right" : picks[k] == null ? "timeout" : "wrong", pts: res[k] ? val(k) : 0 }));
    catDone(body, total, "odd");
  };
  const timer = Timer(60, end, body.parentNode.querySelector(".game-head"));
  draw();
}

function anagramRush() {
  const set = session.set.anagram;
  const valid = new Set(set.valid);
  const mode = window.Answers && Answers.anagramMode(session.key);
  const ptsOf = w => window.Answers.anagramPoints(w.length, mode);
  const commonRaw = window.Answers.anagramCommonRaw(set.common, mode);
  const shown = raw => window.Answers.anagramScore(raw, commonRaw, mode);
  const body = screen("📝 " + tr("Anagram Rush"), tr("6 letters · 60 seconds"));
  let letters = shuffle(set.letters.split(""), rng(session.day)), built = [], found = [], raw = 0, over = false;
  const scoreEl = h("div", { class: "raw" }), cur = h("div", { class: "slots" }), tiles = h("div", { class: "tiles" }), list = h("div", { class: "found" });
  const form = h("p", { class: "kbd-tip" }, tr("⌨️ Type letters · Enter to submit · Backspace to delete · Space to shuffle"));
  // Undo (Luke, Dec 16 9:42 PM, for Dec 17): removes the last letter of the current word and puts its tile back; disabled while the word is empty.
  const undoBtn = h("button", { class: "btn undo-btn", type: "button", onclick: () => { if (over || !built.length) return; built.pop(); draw(); } }, tr("↩ Undo"));
  const ctrls = h("div", { class: "row anag-ctrls" }, h("button", { class: "btn shuffle-btn", type: "button", "aria-label": tr("Shuffle"), onclick: () => { letters = shuffleFreeTiles(letters, built); draw(); } }, tr("🔀 Shuffle")), undoBtn, h("button", { class: "btn", onclick: () => { built = []; draw(); } }, tr("Clear")), h("button", { class: "btn primary", onclick: () => tryWord(built.map(k => letters[k]).join("")) }, tr("Submit word")));
  body.append(scoreEl, cur, tiles, ctrls, form, list);
  // Update in place (no innerHTML rebuild on each key/submit) so Enter never re-creates the screen or moves focus.
  const slotEls = Array.from({ length: 6 }, () => h("span", { class: "slot" }));
  cur.append(...slotEls);
  let tileEls = [];
  const buildTiles = () => { tiles.replaceChildren(...(tileEls = letters.map((l, k) => h("button", { class: "tile", onclick: () => { if (!built.includes(k)) { built.push(k); draw(); } } }, l)))); };
  const scoreB = h("b", {}, "0"), scoreRest = h("small", { class: "raw-sub" });
  scoreEl.append(tr("Score "), scoreB, tr("/1,000 pts"), scoreRest);
  let shownFound = 0;
  const draw = () => {
    scoreB.textContent = shown(raw); scoreRest.textContent = tr("{0} words · {1} raw", found.length, raw);
    slotEls.forEach((el, k) => { const on = built[k] != null; el.className = "slot" + (on ? " on" : ""); el.textContent = on ? letters[built[k]] : ""; });
    if (tileEls.length !== letters.length || tileEls.some((b, k) => b.textContent !== letters[k])) buildTiles();
    tileEls.forEach((b, k) => { b.disabled = built.includes(k); });
    undoBtn.disabled = built.length === 0;
    while (shownFound < found.length) { const w = found[found.length - 1 - shownFound]; list.prepend(h("span", { class: "chip" }, w.toUpperCase() + " +" + ptsOf(w))); shownFound++; }
  };
  // Fixed-height feedback line: text changes in place, no element insert/remove, no full-screen flash (layout never shifts).
  const fbSlot = h("div", { class: "an-fb", "aria-live": "polite" });
  let fbT = 0;
  const flash = (t, ok) => { fbSlot.textContent = t; fbSlot.className = "an-fb show " + (ok === true ? "good" : ok === false ? "bad" : "neutral"); clearTimeout(fbT); fbT = setTimeout(() => { fbSlot.className = "an-fb"; }, 900); };
  const tryWord = w => {
    if (over) return; w = w.toLowerCase().trim(); built = [];
    if (w.length < 3) { draw(); return; }
    if (found.includes(w)) flash(tr("Already found"), null);
    else if (valid.has(w)) { found.unshift(w); raw += ptsOf(w); track(shown(raw)); flash("+" + ptsOf(w), true); }
    else flash(tr("Not a word"), false);
    draw();
  };
  const end = () => {
    if (over) return; over = true; timer.stop(); clearTimeout(fbT); fbSlot.remove(); tiles.remove(); ctrls.remove(); form.remove(); cur.remove();
    const missed = set.common.filter(w => !found.includes(w));
    body.append(h("p", { class: "muted" }, tr("Missed words: ") + (missed.length ? missed.map(w => w.toUpperCase()).join(", ") : tr("none — wow!"))));
    // ONE number everywhere: the converted /1,000 score is what the header shows, what is banked and what the total sums.
    body.append(h("p", { class: "muted" }, tr(found.length === 1 ? "{0} word · {1} raw points" : "{0} words · {1} raw points", found.length, fmt(raw))));
    recapNote({ slot: 3, kind: "anagram", i: 0, found: found.map(w => w.toUpperCase()), missed: missed.map(w => w.toUpperCase()) });
    catDone(body, shown(raw), "anag raw " + raw);
  };
  onKey = e => {
    if (over) return false;
    if (e.key === "Enter") { tryWord(built.map(k => letters[k]).join("")); return; }
    if (e.key === "Backspace") { built.pop(); draw(); return; }
    if (e.key === " ") { letters = shuffleFreeTiles(letters, built); draw(); return; }
    if (/^[a-z]$/i.test(e.key)) { const k = letters.findIndex((l, idx) => l === e.key.toUpperCase() && !built.includes(idx)); if (k >= 0) { built.push(k); draw(); } else { cur.classList.add("shake"); setTimeout(() => cur.classList.remove("shake"), 300); } return; }
    return false;
  };
  ctrls.after(fbSlot);
  const timer = Timer(60, end, body.parentNode.querySelector(".game-head"));
  draw();
}

// ---------- 5. Think Fast ----------
// Think Fast puzzle schema (see SPEC.md §5). Illusion img ids map to assets/<img>.svg. Day = [thinking (400), fun (600)]; the pairing/rotation comes from content order.
//   typed (default, legacy): { q, answers, aliases?, wrong?, noSurname?, explain? }
//   guess:                   { type:"guess", q, answer:Number, unit?, explain? }            → numeric input, closeness scoring
//   mc / illusion:           { type:"mc", kind?:"illusion", img?:"illusion-…", q, options, a, explain? }
//   alias (Designer):        { type:"illusion", svg:"assets/illusion-….svg", q, options, a } → normalised to the mc shape
function normPuzzle(q) {
  if (q && q.type === "illusion") return { ...q, type: "mc", kind: "illusion", img: q.img || String(q.svg || "").replace(/^.*\//, "").replace(/\.svg$/i, "") };
  return q;
}
const TF_KIND = { math: tr("Math trap"), sequence: tr("Sequence"), logic: tr("Logic"), guesstimate: tr("Guesstimate"), illusion: tr("Optical illusion"), riddle: tr("Lateral riddle") };
// Illusion art: Designer's SVGs have fixed colours, so a plain <img> (uniform scale via object-fit) — placeholder if missing.
function puzzleArt(id) { return artBox("tf-svg", id, "Optical illusion — look closely, then answer", true); }
// A Think Fast photo (matchstick puzzles and the like). Illusion art still uses puzzleArt.
function puzzlePhoto(src) {
  const img = h("img", { class: "slider-photo", src: src, alt: "", decoding: "async" });
  img.style.maxHeight = "min(38vh, 230px)";
  img.style.width = "100%";
  img.style.height = "auto";
  img.style.objectFit = "contain";
  img.style.background = "#f3f0ea";
  img.style.borderRadius = "12px";
  img.addEventListener("load", scheduleFit);
  return img;
}
function guessQuestion(body, q, value, seconds, done, gq) {
  if (inSpotlight() && spotHasPhoto(q)) body.append(sportsArt(q.img, "Sports"));
  body.append(h("p", { class: spotPromptClass(q) }, showText(q.q)));
  let over = false;
  const yearMode = q.exactYear === true || typeof q.yearBand === "number";
  const yearBand = typeof q.yearBand === "number" && isFinite(q.yearBand) ? Math.max(0, q.yearBand) : 0;
  const calendarYear = yearMode || (q.unit && /^(years?|años?)$/i.test(String(q.unit).trim()));
  const input = h("input", { class: "txt", placeholder: yearMode ? tr("Year") : tr("Your best estimate"), inputmode: "decimal", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": tr("Your estimate") + (!calendarYear && q.unit ? tr(" in ") + tr(q.unit) : "") });
  const form = h("form", { class: "answer guess", onsubmit: e => { e.preventDefault(); if (input.value.trim()) submit(input.value); } },
    h("div", { class: "guess-field" }, input, q.unit && !calendarYear ? h("span", { class: "guess-unit" }, tr(q.unit)) : null),
    h("button", { class: "btn primary", type: "submit" }, tr("Lock in")));
  const noteTxt = yearMode
    ? (yearBand > 0 ? tr("Exact year ±{0} = full points · otherwise 0", yearBand) : tr("Exact year only = full points · otherwise 0"))
    : "Within 5% = full points · 0 at 50% off";
  const note = h("p", { class: "muted guess-note" }, noteTxt);
  body.append(form, note); setTimeout(() => input.focus(), 50);
  const skipBar = ensureSkipBar(body, () => submit(null, true, true));
  const timer = seconds ? Timer(seconds, () => gq && gq.timeoutZero ? submit(null, true) : submit(input.value, true), body.parentNode.querySelector(".game-head")) : null;
  const fmtN = n => yearMode ? String(Math.round(Number(n))) : Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  function submit(v, timedOut, skipped) {
    if (over) return;
    const n = skipped ? null : (v == null ? null : window.Answers.parseEstimate(v, q.unit || null));
    if (n === null && !timedOut && !skipped) { input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); note.textContent = yearMode ? "Enter a year, e.g. 1954" : "Enter a number, e.g. 1,200 or 1.2k"; return; }
    over = true; timer && timer.stop(); input.disabled = true; form.querySelector("button").remove(); note.remove();
    skipBar.querySelector(".skip-btn")?.remove();
    let pts = 0, off = "";
    if (n !== null) {
      if (yearMode) {
        pts = window.Answers.yearScore(n, q.answer, value, { yearBand });
        const diff = Math.abs(Math.round(n) - Math.round(q.answer));
        off = diff ? tr(diff === 1 ? " Off by {0} year." : " Off by {0} years.", diff) : "";
      } else {
        pts = window.Answers.closenessScore(n, q.answer, value);
        off = !q.answer ? "" : tr(" You were {0}% off.", Math.round(Math.abs(n - q.answer) / Math.abs(q.answer) * 100));
      }
    }
    const shown = answerAmount(fmtN(q.answer), q.unit);
    const explainNode = () => { if (q.explain) afterBanner(body, h("p", { class: "muted tf-explain" }, q.explain)); };
    const recapGuess = { slot: session.inProgress, kind: "guess", prompt: recapText(q.q), typed: n == null ? (input.value || "") : String(n), correct: shown, pts: skipped || (n === null || (timedOut && pts === 0)) ? 0 : pts, status: skipped ? "skipped" : (n === null || (timedOut && pts === 0)) ? "timeout" : pts === value ? "right" : pts > 0 ? "partial" : "wrong" };
    recapNote(recapGuess);
    if (skipped) { answerBanner(body, { ok: false, answer: shown, skipped: true, reveal: true, pts: 0 }); explainNode(); done(0); return; }
    if (n === null || (timedOut && pts === 0)) { answerBanner(body, { ok: false, answer: shown, timedOut: true, reveal: true, pts: 0 }); explainNode(); done(0); return; }
    if (pts === value) {
      paintTyped(input, true);
      answerBanner(body, { ok: true, pts, extra: off.trim() ? tr("The answer was: {0}", shown) + "." + off : "" });
      explainNode(); done(pts); return;
    }
    if (pts === 0) {
      paintTyped(input, false);
      answerBanner(body, { ok: false, answer: shown, reveal: true, pts: 0, extra: off.trim() });
      explainNode(); done(pts); return;
    }
    feedback(body, null, tr("Close!") + tr(" Answer: {0}.", shown) + off + " +" + pts + (q.explain ? " — " + q.explain : ""));
    done(pts);
  }
}
function emojiQuestion(body, q, value, seconds, done) {
  body.append(h("p", { class: "emoji-rebus" }, q.emoji || ""));
  const answers = [].concat(q.answers || [], q.answer ? [q.answer] : []).filter(a => a != null && String(a).trim());
  const parts = window.Answers.splitAccept(q.accept);
  const src = Object.assign({}, q, { aliases: [].concat(q.aliases || [], parts.aliases), given: [].concat(q.given || [], parts.given), exactOnly: q.exactOnly });
  textQuestion(body, pairLabel(q.prompt || q.q || "What word do these emojis spell?"), answers, value, seconds, done, null, answers[0] || "", q.explain, src, { timeoutZero: true });
}
function thinkFastPerception() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  // Preview-only: ?preview=YYYY-MM-DD&only=slot5&skip=part1 jumps straight to the Brain Teaser game (no part 1). Inert without ?preview=.
  if (plan && PREVIEW_KEY && /[?&]skip=part1\b/.test(location.search)) return runPerceptionGame(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runPerceptionGame(plan, earned));
  // Friday 2026-12-25: Path Recall alone, 1,000. Opens on the Path Recall directions card only.
  if (pathDirectionsDay(session && session.key)) return pathDirectionsCard(() => runPerceptionGame(null, 0));
  return runPerceptionGame(null, 0);
}
function dotsDirectionsDay(key) { return false; }
function dotsDirectionsCard(start) {
  const es = LANG === "es";
  const how = (window.EagleEye && EagleEye.firstHow) ? EagleEye.firstHow(session && session.key, es) : ["Follow the orange dots.", "Tap them when they stop."];
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Track the Dot · {0} pts", 1000));
  const card = h("div", { class: "mm-intro mm-directions howto-card", "data-directions": "dot" });
  card.append(h("p", { class: "intro1__tag" }, tr("How to play")));
  card.append(howtoList(how.map(line => es ? line : tr(line)).concat([tr("Up to 1,000 points.")])));
  body.append(card);
  nextBtn(actionBar(body), tr("Start →"), () => { tapShield(400); start(); });
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
function pathDirectionsDay(key) { return key === "2026-12-25" || key === "2027-01-01"; }
function pathDirectionsCard(start) {
  const es = LANG === "es";
  const how = (window.EagleEye && EagleEye.firstHow) ? EagleEye.firstHow(session && session.key, es) : ["Watch the squares light up, then tap them back in the same order.", "Round 1 starts with 1 square, and each round adds one, up to 14. A wrong tap ends it."];
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Path Recall · {0} pts", 1000));
  const card = h("div", { class: "mm-intro mm-directions howto-card", "data-directions": "path" });
  card.append(h("p", { class: "intro1__tag" }, tr("How to play")));
  card.append(howtoList(how.map(line => es ? line : tr(line)).concat([tr("Up to 1,000 points.")])));
  card.append(thinkExample("path"));
  body.append(card);
  nextBtn(actionBar(body), tr("Start →"), () => { tapShield(400); start(); });
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
// Brain Teaser (Path Recall, then Track the Dot) alone (1,000 on older days), or after part 1 on a riddle-style day
// (the day's own plan is worth gamePts, e.g. 750; part 1's points are banked first and the saved detail is "250/612").
function runPerceptionGame(plan, part1Earned) {
  const base = plan ? part1Earned : 0;
  slotBank = base;
  const seed = session.practice ? ("practice|" + Math.floor(Math.random() * 1e9)) : ("eagleeye|" + session.key);
  try {
    const run = EagleEye.run({
      seed: seed,
      day: session.key,
      tr: tr,
      skipHowto: introNoHowto,
      screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session && session.key)), sub),
      actionBar: actionBar,
      nextBtn: nextBtn,
      scheduleFit: scheduleFit,
      onRound: plan ? (pts => track(base + pts)) : track,
      onDone: (total, detail, body) => {
        recapNote({ slot: 4, kind: "summary", i: 0, game: thinkCatName(session.key), pts: total, detail: detail || "" });
        if (!plan) return catDone(body, total, detail);
        catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
        const card = body.querySelector(".cat-score");
        if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
      },
      onError: () => showSlot5Fallback()
    });
    if (run && typeof run.then === "function") run.catch(() => showSlot5Fallback());
  } catch (e) {
    showSlot5Fallback();
  }
}
function thinkFastCityStreet() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  // Preview-only: ?preview=YYYY-MM-DD&only=slot5&skip=part1 jumps straight to City Street (no part 1). Inert without ?preview=.
  if (plan && PREVIEW_KEY && /[?&]skip=part1\b/.test(location.search)) return runCityGame(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runCityGame(plan, earned));
  // Tuesday 2026-12-29: City Street alone, 1,000. Opens on the City Street directions card only.
  if (cityDirectionsDay(session && session.key)) return cityDirectionsCard(() => { introNoHowto = true; return runCityGame(null, 0); });
  return runCityGame(null, 0);
}
function cityDirectionsDay(key) { return key === "2026-12-29"; }
function cityDirectionsCard(start) {
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("City Street · {0} pts", 1000));
  const card = h("div", { class: "mm-intro mm-directions howto-card", "data-directions": "city" });
  card.append(h("p", { class: "intro1__tag" }, tr("How to play")));
  card.append(howtoList([
    tr("Two pictures stay on screen. Find the 8 differences between them."),
    tr("Double-tap each difference to mark it. A single tap does not count."),
    tr("You have 45 seconds. Each find is 100 points. Up to 1,000 points."),
    tr("A missed double-tap costs 40 points and 4 seconds. A hint pulses one spot and costs 80 points.")
  ]));
  card.append(thinkExample("city"));
  body.append(card);
  nextBtn(actionBar(body), tr("Start →"), () => { tapShield(400); start(); });
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
function runCityGame(plan, part1Earned) {
  const base = plan ? part1Earned : 0;
  slotBank = base;
  try {
  const run = CityStreet.run({
    seed: "citystreet|" + session.key,
    day: session.key,
    gamePts: plan ? plan.gamePts : undefined,
    tr: tr,
    skipHowto: introNoHowto,
    screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session && session.key)), sub),
    actionBar: actionBar,
    nextBtn: nextBtn,
    scheduleFit: scheduleFit,
    onRound: plan ? trackQuiet : track,
    onDone: (total, detail, body) => {
      recapCity(total, detail);
      if (!plan) return catDone(body, total, detail);
      catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
      const card = body.querySelector(".cat-score");
      if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
    }
  });
  if (run && typeof run.then === "function") run.catch(() => showSlot5Fallback());
  } catch (e) {
    showSlot5Fallback();
  }
}
function recapSummary(total, detail) {
  try { recapNote({ slot: 4, kind: "summary", i: 0, game: thinkCatName(session && session.key), pts: total, detail: detail || "" }); } catch (e) {}
}
function recapCity(total, detail) {
  try {
    const scene = window.CityStreet && CityStreet.sceneFor ? CityStreet.sceneFor(session.key) : null;
    const diffs = scene && scene.diffs || [];
    const miss = String(detail || "").split("|").find(p => p.indexOf("miss:") === 0);
    const missed = miss && miss.slice(5) !== "-" ? miss.slice(5).split(",").filter(Boolean) : [];
    const found = diffs.map(d => d.id).filter(id => missed.indexOf(id) < 0);
    const wrong = String(detail || "").match(/wrong:(\d+)/);
    const label = d => (LANG === "es" && scene && scene.diffEs && scene.diffEs[d.id]) || d.label;
    recapNote({
      slot: 4, kind: "city", i: 0, pts: total, detail: detail || "",
      found: found, missed: missed, wrongs: wrong ? Number(wrong[1]) : 0,
      foundLabels: diffs.filter(d => found.indexOf(d.id) >= 0).map(label),
      missedLabels: diffs.filter(d => missed.indexOf(d.id) >= 0).map(label)
    });
  } catch (e) {}
}
function thinkFastReaction() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  // Preview-only: ?preview=YYYY-MM-DD&only=slot5&skip=part1 jumps straight to Reaction Tap (no part 1). Inert without ?preview=.
  if (plan && PREVIEW_KEY && /[?&]skip=part1\b/.test(location.search)) return runReactionGame(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runReactionGame(plan, earned));
  // Dec 18 draft: Think Fast is only Reaction Tap (1,000). It opens on the Reaction Tap directions card, and Start goes
  // straight into the game, like the Dec 17 Memory Match directions card.
  if (reactionDirectionsDay(session && session.key)) return reactionDirectionsCard(() => runReactionGame(null, 0, true));
  return runReactionGame(null, 0);
}
// Days whose Think Fast is Reaction Tap alone and opens on its directions card.
function reactionDirectionsDay(key) { return key === "2026-12-18" || key === "2026-12-26" || key === "2027-01-02"; }
function reactionDirectionsCard(start) {
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Reaction Tap · {0} pts", 1000));
  const card = h("div", { class: "mm-intro mm-directions rt-directions howto-card", "data-directions": "tap" });
  card.append(h("p", { class: "intro1__tag" }, tr("How to play")));
  card.append(howtoList([
    tr("Blue circles pop up and shrink. Tap each blue circle before it vanishes."),
    tr("Red circles are decoys. Tapping a red circle costs points."),
    tr("There are 3 rounds, worth up to 1,000 points.")
  ]));
  card.append(thinkExample("tap"));
  body.append(card);
  nextBtn(actionBar(body), tr("Start →"), () => { tapShield(400); start(); });
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
// Reaction Tap alone (1,000), or after the riddle on a riddle day (gamePts, e.g. 750; the riddle's points are banked first).
function runReactionGame(plan, riddleEarned, skipHowto) {
  const seed = "reaction|" + session.key;
  const base = plan ? riddleEarned : 0;
  slotBank = base;
  let failed = false;
  const fail = () => { if (failed) return; failed = true; showSlot5Fallback(); };
  try {
  const run = ReactionTap.run({
    seed: seed,
    day: session.key,
    gamePts: plan ? plan.gamePts : undefined,
    tr: tr,
    skipHowto: introNoHowto || !!skipHowto,
    screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session && session.key)), sub),
    actionBar: actionBar,
    nextBtn: nextBtn,
    scheduleFit: scheduleFit,
    onRound: plan ? (pts => track(base + pts)) : track,
      onDone: (total, detail, body) => {
        recapSummary(total, detail);
        if (!plan) return catDone(body, total, detail);
        // Slot score = riddle + game; the saved detail is "250/612" (one tile per part), same as the Memory Match riddle day.
        catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
      const card = body.querySelector(".cat-score");
      if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
    },
    onError: fail
  });
  if (run && typeof run.then === "function") run.catch(fail);
  } catch (e) {
    fail();
  }
}
function thinkFastMemory() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  // Preview-only: ?preview=YYYY-MM-DD&only=slot5&skip=part1 jumps straight to Memory Match (no part 1). Inert without ?preview=.
  if (plan && PREVIEW_KEY && /[?&]skip=part1\b/.test(location.search)) return runMemoryGame(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runMemoryGame(plan, earned));
  // Dec 17 (Luke, Dec 16 9:44 PM): Think Fast is only Memory Match (1,000). It opens on the Memory Match
  // directions card, and Start goes straight into the game, like the Dec 16 Rule Breaker directions card.
  if (memoryDirectionsDay(session && session.key)) return memoryDirectionsCard(() => runMemoryGame(null, 0));
  return runMemoryGame(null, 0);
}
// Days whose Think Fast is Memory Match alone and opens on its directions card.
function previewDec24Memory(key) {
  if (key !== "2026-12-24") return false;
  const search = (typeof location !== "undefined" && location.search) || "";
  const path = (typeof location !== "undefined" && location.pathname) || "";
  return /[?&]preview=2026-12-24\b/.test(search) || /admin\.html$/i.test(path);
}
function memoryDirectionsDay(key) { return key === "2026-12-17" || key === "2026-12-24" || key === "2026-12-27" || key === "2026-12-31"; }
function memoryDirectionsCard(start) {
  const es = LANG === "es";
  const MM = window.MemoryMatch;
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Memory Match · {0} pts", 1000));
  const card = h("div", { class: "mm-intro mm-directions howto-card" });
  card.append(h("p", { class: "intro1__tag" }, tr("How to play")));
  if (MM && MM.PEEK_LINE) {
    const peekText = MM.peekLine ? MM.peekLine(session && session.key, es) : (es && MM.PEEK_LINE_ES ? MM.PEEK_LINE_ES : MM.PEEK_LINE);
    card.append(h("p", { class: "mm-peek-callout", role: "note" }, h("span", { class: "mm-peek-ic", "aria-hidden": "true" }, "👀"), " ",
      h("b", {}, es && MM.PEEK_HEAD_ES ? MM.PEEK_HEAD_ES : tr(MM.PEEK_HEAD)), " ", h("b", {}, es ? peekText : tr(peekText))));
  }
  card.append(howtoList(memoryHowtoLines(session && session.key)));
  card.append(thinkExample("memory"));
  body.append(card);
  nextBtn(actionBar(body), tr("Start →"), () => { tapShield(400); start(); });
  if (typeof scheduleFit === "function") setTimeout(scheduleFit, 300);
}
// Riddle half of a riddle day: one typed answer, same 45 s clock and Skip as the other Think Fast text questions.
// All or nothing (plan.riddlePts or 0). Its points are banked in the slot partial before the game starts.
function thinkFastRiddle(plan, then) {
  const r = plan.riddle;
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Riddle · {0} pts · one submission", plan.riddlePts));
  textQuestion(body, r.q, r.answers, plan.riddlePts, TBD.think, pts => {
    track(pts);
    nextBtn(actionBar(body), tr("Next: {0} →", tr(riddleGameName(session && session.key))), () => then(pts));
  }, null, r.answers[0], r.explain, { aliases: r.aliases, wrong: r.wrong, q: r.q, textOnly: true, person: false });
}
// Part 1 of a Think Fast two-part day. Types: "riddle" (default) or "guesstimate" (Dec 10); "sequence" and "illusion" are reserved for later days.
function part1Type(key) {
  try { return (window.ThinkRiddle && typeof ThinkRiddle.partType === "function" && ThinkRiddle.partType(key)) || "riddle"; } catch (e) { return "riddle"; }
}
function part1Name(key) { const t = part1Type(key); return t === "guesstimate" ? "Guesstimate" : t === "sequence" ? "Sequence" : "Riddle"; }
function thinkFastPart1(plan, then) {
  if (plan && plan.part === "guesstimate" && plan.guess) return thinkFastGuesstimate(plan, then);
  if (plan && plan.part === "sequence" && plan.sequence) return thinkFastSequence(plan, then);
  return thinkFastRiddle(plan, then);
}
// Number-sequence half (Dec 11): the numbers in a row of tiles with a "?" at the end, then the player types the next number.
// Exact number only, all or nothing (plan.riddlePts or 0), same 45 s clock, one submission and Skip as the riddle.
function thinkFastSequence(plan, then) {
  const q = plan.sequence;
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Sequence · {0} pts · one submission", plan.riddlePts));
  slotBank = 0;
  const strip = h("div", { class: "seq-strip", role: "img", "aria-label": q.seq.join(", ") + ", ?" },
    q.seq.map(n => h("span", { class: "seq-n" }, String(n))), h("span", { class: "seq-n seq-q" }, "?"));
  textQuestion(body, q.q, q.answers, plan.riddlePts, TBD.think, pts => {
    track(pts);
    nextBtn(actionBar(body), tr("Next: {0} →", tr(riddleGameName(session && session.key))), () => then(pts));
  }, strip, q.answers[0], q.explain, { aliases: q.aliases, wrong: q.wrong, q: q.q, person: false, numeric: true });
}
// Guesstimate half: slider + typed number, scored by closeness (partial credit), up to plan.riddlePts.
// The result shows the true number, the explanation and the source. Points are banked before the game starts.
function thinkFastGuesstimate(plan, then) {
  const g = plan.guess;
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Guesstimate · {0} pts · one submission", plan.riddlePts));
  slotBank = 0;
  sliderQuestion(body, { type: "slider", kind: "guesstimate", prompt: g.q, min: g.min, max: g.max, step: g.step, answer: g.answer,
    unit: g.unit, typed: g.typed, explain: g.explain, source: g.source,
    start: g.start,
    bandScore: { answer: g.answer, fullWithinPct: g.fullWithinPct, zeroAtPct: g.zeroAtPct } }, plan.riddlePts, TBD.think, pts => {
    track(pts);
    nextBtn(actionBar(body), tr("Next: {0} →", tr(riddleGameName(session && session.key))), () => then(pts));
  });
}
function riddleSplitText(riddle, game) { return tr(part1Name(session && session.key) + " {0} + " + riddleGameName(session && session.key) + " {1}", riddle, game); }
function runMemoryGame(plan, riddleEarned) {
  const base = plan ? riddleEarned : 0;
  slotBank = base;
  try {
    const run = MemoryMatch.run({
      seed: MemoryMatch.seedFor(session.key),
      day: session.key,
      gamePts: plan ? plan.gamePts : undefined,
      tr: tr,
      skipHowto: introNoHowto,
      screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session && session.key)), sub),
      actionBar: actionBar,
      nextBtn: nextBtn,
      scheduleFit: scheduleFit,
      // Quiet track: same saved partial as track(), without the header "+N" pop and score bump,
      // so nothing pulses during play (Luke, Nov 30).
      onRound: trackQuiet, // riddle days: the riddle's points are added by trackQuiet via slotBank
      onDone: (total, detail, body) => {
        recapSummary(total, detail);
        if (!plan) return catDone(body, total, detail);
        // Slot score = riddle + game. The detail "250/412" lets the share row draw one tile per part.
        catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
        const card = body.querySelector(".cat-score");
        if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
      }
    });
    if (run && typeof run.then === "function") run.catch(() => showSlot5Fallback());
  } catch (e) {
    showSlot5Fallback();
  }
}
let slotBank = 0; // points already banked in slot 5 before the game starts (the riddle); 0 otherwise
function trackQuiet(pts) {
  if (!session || session.inProgress == null) return;
  pts += slotBank;
  session.partial = pts; session.partialCat = session.inProgress; save(); liveTotal();
}
const SLOT5_SRC = {
  MemoryMatch: "memory-match.js?v=dec31b",
  EagleEye: "eagle-eye.js?v=jan02a",
  CityStreet: "city-street.js?v=dec29c",
  ReactionTap: "reaction-tap.js?v=jan02a"
};
function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error("load " + src));
    document.head.appendChild(s);
  });
}
function ensureSlot5Modules() {
  const missing = Object.keys(SLOT5_SRC).filter(k => !window[k]);
  if (!missing.length) return Promise.resolve(true);
  return missing.reduce((p, k) => p.then(() => {
    const src = SLOT5_SRC[k];
    const bust = (src.indexOf("?") >= 0 ? "&" : "?") + "r=" + Date.now();
    return loadScriptOnce(src + bust).catch(() => loadScriptOnce(src + bust + "b")).catch(() => false);
  }), Promise.resolve());
}
function slot5Wanted(key) {
  if (memoryMatchDay(key)) return "memory";
  if (key && window.CityStreet && typeof CityStreet.on === "function" && CityStreet.on(key)) return "city";
  if (key && window.ReactionTap && typeof ReactionTap.on === "function" && ReactionTap.on(key)) return "tap";
  if (key !== "2026-12-22" && key && window.EagleEye && typeof EagleEye.on === "function" && EagleEye.on(key)) return "eagle";
  if (key === "2026-11-26" || key === "2026-11-27" || key === "2026-11-28") return "eagle";
  if (key === "2026-11-29") return "tap";
  if (key === "2026-11-30") return "city";
  return null;
}
function showSlot5Fallback() {
  const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Couldn't load"));
  body.append(h("p", { class: "prompt ee-fallback" }, tr("This game didn't load. Check your connection and try again.")));
  const bar = actionBar(body);
  const btn = h("button", { class: "btn primary big", type: "button" }, tr("Try again"));
  btn.onclick = () => thinkFast();
  bar.append(btn);
}
function runSlot5(kind) {
  if (kind === "memory") return thinkFastMemory();
  if (kind === "city") return thinkFastCityStreet();
  if (kind === "tap") return thinkFastReaction();
  if (kind === "eagle") return thinkFastPerception();
}
function sliceDirectionsDay(key) { return key === "2026-12-28"; }
function thinkFastSliceIt() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  if (plan && PREVIEW_KEY && (/[?&]skip=part1\b/.test(location.search) || session.previewOnly === 5)) return runSliceGame(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runSliceGame(plan, earned));
  // Monday 2026-12-28: Slice It alone, 1,000. Opens on the Slice It directions card only.
  return runSliceGame(null, 0);
}
function runSliceGame(plan, riddleEarned) {
  const base = plan ? riddleEarned : 0;
  slotBank = base;
  try {
    const run = SliceIt.run({
      day: session.key,
      lang: LANG,
      gamePts: plan ? plan.gamePts : 1000,
      tr: tr,
      screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session.key)), sub),
      actionBar: actionBar,
      nextBtn: nextBtn,
      skipBtn: skipBtn,
      scheduleFit: scheduleFit,
      onRound: plan ? (pts => track(base + pts)) : track,
      onDone: (total, detail, body) => {
        recapSummary(total, detail);
        if (!plan) return catDone(body, total, detail);
        catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
        const card = body.querySelector(".cat-score");
        if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
      }
    });
    if (run && typeof run.then === "function") run.catch(() => showSlot5Fallback());
  } catch (e) {
    showSlot5Fallback();
  }
}
function thinkFastCrowdGuess() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  if (plan && PREVIEW_KEY && (/[?&]skip=part1\b/.test(location.search) || session.previewOnly === 5)) return runCrowdGuess(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runCrowdGuess(plan, earned));
  return runCrowdGuess(null, 0);
}
function runCrowdGuess(plan, riddleEarned) {
  const base = plan ? riddleEarned : 0;
  slotBank = base;
  try {
    const run = CrowdGuess.run({
      day: session.key,
      lang: LANG,
      gamePts: plan ? plan.gamePts : 750,
      tr: tr,
      screen: (_title, sub) => screen("🧠 " + tr(thinkCatName(session.key)), sub),
      actionBar: actionBar,
      nextBtn: nextBtn,
      scheduleFit: scheduleFit,
      onRound: plan ? (pts => track(base + pts)) : track,
      onDone: (total, detail, body) => {
        recapSummary(total, detail);
        if (!plan) return catDone(body, total, detail);
        catDone(body, ThinkRiddle.combine(session.key, base, total), ThinkRiddle.detail(session.key, base, total));
        const card = body.querySelector(".cat-score");
        if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, Math.max(0, Math.min(plan.gamePts, Math.round(total))))));
      }
    });
    if (run && typeof run.then === "function") run.catch(() => showSlot5Fallback());
  } catch (e) {
    showSlot5Fallback();
  }
}
function thinkFast() {
  const key = session && session.key;
  if (sliceItDay(key)) return thinkFastSliceIt();
  if (crowdGuessDay(key)) return thinkFastCrowdGuess();
  if (ruleBreakerDay(key) && !ruleBreakerAloneDay(key)) return thinkFastRuleBreakerPreview();
  if (ruleBreakerDay(key)) return thinkFastRuleBreaker();
  const ready = slot5Wanted(key);
  if (ready === "memory" && window.MemoryMatch) return thinkFastMemory();
  if (ready === "city" && window.CityStreet) return thinkFastCityStreet();
  if (ready === "tap" && window.ReactionTap) return thinkFastReaction();
  if (ready === "eagle" && window.EagleEye) return thinkFastPerception();
  if (ready || !window.EagleEye || !window.CityStreet || !window.ReactionTap || !window.MemoryMatch) {
    const body = screen("🧠 " + tr(thinkCatName(key)), tr("Loading…"));
    body.append(h("p", { class: "prompt" }, tr("Loading…")));
    return ensureSlot5Modules().then(() => {
      const again = slot5Wanted(key);
      if (again === "memory" && window.MemoryMatch) return thinkFastMemory();
      if (again === "city" && window.CityStreet) return thinkFastCityStreet();
      if (again === "tap" && window.ReactionTap) return thinkFastReaction();
      if (again === "eagle" && window.EagleEye) return thinkFastPerception();
      if (again) return showSlot5Fallback();
      return thinkFastPuzzles();
    });
  }
  return thinkFastPuzzles();
}
function thinkFastRuleBreaker() {
  // Dec 16 and Dec 30: no riddle. Rule Breaker alone, 1,000 points, opens on the directions card.
  return runRuleBreaker(null, 0);
}
// Rule Breaker alone is Think Fast on Dec 16 and Dec 30 (1,000 = 100 / 150 / 200 / 250 / 300, five rounds, 25 seconds each). No riddle.
function runRuleBreaker(rplan, riddleEarned) {
  const plan = RuleBreaker.plan(session.key, LANG);
  const base = rplan ? riddleEarned : 0;
  slotBank = base;
  const letters = ["A", "B", "C", "D"];
  const earned = [];
  let i = 0;
  // Directions card with a worked example, before round 1. Not scored. Think Fast opens here.
  const directionsCard = () => {
    const d = RuleBreaker.demo(LANG);
    const body = screen("🧠 " + tr(thinkCatName(session.key)), tr("Rule Breaker · {0} pts", plan.slot1));
    body.classList.add("rb-live", "rb-howto");
    const play = h("div", { class: "rb-play rb-demo rb-board" });
    play.append(h("p", { class: "rb-brand" }, tr("Rule Breaker")));
    play.append(h("p", { class: "intro1__tag" }, tr("How to play")));
    play.append(h("p", { class: "rb-dirs" }, tr("Each round shows 3 example pictures that follow a secret rule. Look at the 4 choices and tap the one picture that follows the same rule. Later rounds are worth more.")));
    play.append(h("p", { class: "rb-pts" }, plan.rounds.map((r, j) => tr("Round {0}", j + 1) + ": " + r.pts).join(" · ") + " = " + plan.slot1 + " · " + tr("⏱ {0} seconds per round", RuleBreaker.ROUND_SECS || 25)));
    play.append(h("p", { class: "rb-kicker" }, tr("Example: {0}", d.rule)));
    const examples = h("div", { class: "rb-examples", role: "group", "aria-label": tr("Examples") });
    d.examples.forEach((c, n) => {
      const fig = h("figure", { class: "rb-card" });
      fig.setAttribute("role", "img");
      fig.setAttribute("aria-label", tr("Picture {0}", n + 1) + ". " + RuleBreaker.describe(c, LANG));
      const pic = RuleBreaker.svg(c);
      if (pic) fig.append(pic);
      examples.append(fig);
    });
    play.append(examples);
    play.append(h("p", { class: "rb-kicker" }, tr("Choices")));
    const opts = h("div", { class: "rb-options", role: "group", "aria-label": tr("Choices") });
    d.options.forEach((c, n) => {
      const cell = h("div", { class: "rb-opt rb-demo-opt" + (n === d.answer ? " right" : ""), "data-choice": letters[n], role: "img",
        "aria-label": tr("Choice {0}", letters[n]) + (n === d.answer ? ". " + tr("Correct") : "") + ". " + RuleBreaker.describe(c, LANG) },
        h("span", { class: "rb-key", "aria-hidden": "true" }, letters[n] + (n === d.answer ? " ✓" : "")));
      const pic = RuleBreaker.svg(c);
      if (pic) cell.append(pic);
      opts.append(cell);
    });
    play.append(opts);
    play.append(h("p", { class: "rb-why" }, d.why));
    body.append(play);
    nextBtn(actionBar(body), tr("Start →"), () => roundScreen());
    setTimeout(scheduleFit, 300);
  };
  const roundScreen = () => {
    const round = plan.rounds[i];
    const tierEn = round.tier === "easy" ? "Easy" : round.tier === "medium" ? "Medium" : round.tier === "medium-hard" ? "Medium-hard" : "Hard";
    const body = screen("🧠 " + tr(thinkCatName(session.key)), tr("Round {0} of {1} · {2} · {3} pts", i + 1, plan.rounds.length, tr(tierEn), round.pts));
    body.classList.add("rb-live");
    const play = h("div", { class: "rb-play rb-board" });
    const hud = h("div", { class: "rb-hud" });
    const pips = h("div", { class: "rb-pips", "aria-hidden": "true" });
    plan.rounds.forEach((_, j) => pips.append(h("span", { class: "rb-pip" + (j < i ? " done" : j === i ? " now" : "") })));
    hud.append(h("span", { class: "rb-step" }, (i + 1) + " / " + plan.rounds.length), pips, h("span", { class: "rb-tier" }, tr(tierEn)), h("span", { class: "rb-points" }, "+" + round.pts + " pts"));
    play.append(hud);
    play.append(h("p", { class: "prompt rb-prompt" }, tr("These three follow a secret rule. Tap the one that does too.")));
    play.append(h("p", { class: "rb-kicker" }, tr("These 3 follow the rule")));
    const tray = h("div", { class: "rb-tray" });
    const examples = h("div", { class: "rb-examples", role: "group", "aria-label": tr("Examples") });
    round.examples.forEach((card, n) => {
      const fig = h("figure", { class: "rb-card" });
      fig.setAttribute("role", "img");
      fig.setAttribute("aria-label", tr("Picture {0}", n + 1) + ". " + RuleBreaker.describe(card, LANG));
      const pic = RuleBreaker.svg(card);
      if (pic) fig.append(pic);
      examples.append(fig);
    });
    tray.append(examples);
    play.append(tray);
    play.append(h("p", { class: "rb-kicker" }, tr("Pick the one that fits")));
    let over = false;
    // 25-second countdown per round (Luke, Dec 15). Starts when the round appears, i.e. after Start on the directions card.
    const timer = Timer(RuleBreaker.ROUND_SECS || 25, () => { if (!over) choose(-1, true); }, hud);
    const opts = h("div", { class: "rb-options", role: "group", "aria-label": tr("Choices") });
    const buttons = round.options.map((card, n) => {
      const btn = h("button", {
        type: "button", class: "rb-opt", "data-choice": letters[n],
        "aria-label": tr("Choice {0}", letters[n]) + ". " + RuleBreaker.describe(card, LANG),
        onclick: () => choose(n)
      }, h("span", { class: "rb-key", "aria-hidden": "true" }, letters[n]));
      const pic = RuleBreaker.svg(card);
      if (pic) btn.append(pic);
      opts.append(btn);
      return btn;
    });
    play.append(opts);
    play.append(h("p", { class: "kbd-tip rb-keys" }, tr("⌨️ A–D or 1–4 · Enter or Space")));
    body.append(play);
    onKey = e => {
      if (over) return false;
      const k = String(e.key || "").toLowerCase();
      const map = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
      // Unmapped keys (Enter, Space) must reach the focused button. Returning
      // anything else makes the global listener call preventDefault.
      if (map[k] == null) return false;
      choose(map[k]);
    };
    function choose(n, timedOut) {
      if (over || (!timedOut && (n < 0 || n > 3))) return;
      over = true;
      onKey = null;
      timer.stop();
      const ok = !timedOut && n === round.answer;
      buttons.forEach((b, j) => {
        b.disabled = true;
        if (j === round.answer) b.classList.add("right");
        else if (j === n && !timedOut) b.classList.add("wrong");
        b.setAttribute("aria-pressed", j === n && !timedOut ? "true" : "false");
      });
      const pts = ok ? round.pts : 0;
      earned[i] = pts;
      const soFar = earned.reduce((a, b) => a + b, 0);
      track(base + soFar);
      answerBanner(body, { ok: ok, timedOut: !!timedOut, answer: letters[round.answer], reveal: !ok, pts: ok ? pts : null, extra: round.explain });
      const last = i >= plan.rounds.length - 1;
      const advance = () => { if (last) finish(body, soFar); else { i++; roundScreen(); } };
      nextBtn(actionBar(body), last ? tr("See score") : tr("Next round →"), advance);
      // Timeout: show the correct answer briefly, then move on by itself.
      if (timedOut) setTimeout(() => { if (body.isConnected && body.classList.contains("rb-answered")) advance(); }, 2500);
      body.classList.add("rb-answered");
      const pinAnswer = () => {
        const btn = body.querySelector(".action-bar .btn");
        if (!btn) return;
        const view = window.visualViewport ? window.visualViewport.height : innerHeight;
        const over = btn.getBoundingClientRect().bottom - view;
        if (over > 1) body.scrollTop += over + 12;
      };
      pinAnswer();
      requestAnimationFrame(pinAnswer);
      setTimeout(pinAnswer, prefersReduce() ? 0 : 280);
    }
  };
  // Slot score = the five Rule Breaker rounds (1,000).
  const finish = (body, game) => {
    const g = Math.max(0, Math.min(plan.slot1, Math.round(game)));
    recapSummary(rplan ? g : RuleBreaker.score(session.key, earned, 0), earned.map((n, j) => (n || 0)).join("/"));
    if (!rplan) {
      catDone(body, RuleBreaker.score(session.key, earned, 0));
      const c0 = body.querySelector(".cat-score");
      if (c0) c0.after(h("p", { class: "muted rb-rounds" }, plan.rounds.map((r, j) => tr("Round {0}", j + 1) + ": " + (earned[j] || 0) + "/" + r.pts).join(" · ")));
      return;
    }
    catDone(body, ThinkRiddle.combine(session.key, base, g), ThinkRiddle.detail(session.key, base, g));
    const card = body.querySelector(".cat-score");
    if (card) card.after(h("p", { class: "muted tf-split" }, riddleSplitText(base, g)));
    // Per-round breakdown (five rounds), shown under the split.
    const split = body.querySelector(".tf-split") || card;
    if (split) split.after(h("p", { class: "muted rb-rounds" }, plan.rounds.map((r, j) => tr("Round {0}", j + 1) + ": " + (earned[j] || 0) + "/" + r.pts).join(" · ")));
  };
  directionsCard();
}
function thinkFastPuzzles() {
  const qs = session.set.thinkFast.map(normPuzzle), vals = [400, 600];
  let total = 0, i = 0; const log = [];
  const ask = () => {
    const q = qs[i], kind = TF_KIND[q.kind] ? " · " + TF_KIND[q.kind] : "";
    const body = screen("🧠 " + tr(thinkCatName(session && session.key)), tr("Puzzle {0} of 2{1} · {2} pts · one submission", i + 1, kind, vals[i]));
    const next = pts => { total += pts; track(total); log.push(pts); i++; if (i < 2) nextBtn(actionBar(body), tr("Final puzzle →"), ask); else { // Nov 1: hold on the right/wrong feedback before the score + results popup take over (phone one-tap MC)
        const fb = body.querySelector(".fb"); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
        setTimeout(() => { if (body.isConnected) catDone(body, total, log.join("/")); }, 1500); } };
    if (q.type === "emoji" || q.type === "emoji-rebus" || q.kind === "emoji-rebus") emojiQuestion(body, q, vals[i], TBD.think, next);
    else if (playNewType(body, q, vals[i], TBD.think, next, 20)) { /* pair uses 20s per round; reveal and slider keep the category timer */ }
    else if (q.type === "guess") guessQuestion(body, q, vals[i], TBD.think, next);
    else if (q.type === "mc") {
      if (typeof q.image === "string" && q.image.trim()) body.append(puzzlePhoto(q.image));
      const pin = q.kind === "illusion" ? q.options.findIndex(o => /equal|same|igual|mismo/i.test(o)) : -1; // "They're equal" stays last; others seeded-shuffled
      mcQuestion(body, q.q, q.options, q.a, vals[i], TBD.think, pts => { if (q.explain) body.append(h("p", { class: "muted tf-explain" }, showText(q.explain))); next(pts); },
        q.img || q.kind === "illusion" ? puzzleArt(q.img) : null, pin);
    } else textQuestion(body, q.q, q.answers, vals[i], TBD.think, next, q.img ? puzzleArt(q.img) : null, q.answers[0], q.explain, q);
  };
  ask();
}
// Wednesday preview: chessboard guesstimate (250), then four Rule Breaker rounds (750). Dec 16 does not use this path.
function thinkFastRuleBreakerPreview() {
  const plan = riddleDay(session && session.key) ? ThinkRiddle.plan(session.key, LANG) : null;
  if (plan && PREVIEW_KEY && /[?&]skip=part1\b/.test(location.search)) return runRuleBreaker(plan, 0);
  if (plan) return thinkFastPart1(plan, earned => runRuleBreaker(plan, earned));
  return runRuleBreaker(null, 0);
}

// ---------- results graphs ----------
// Graph 1 calls the field only when FIELD_COMPARE_ENABLED is true.
function fieldOn() { try { return window.FIELD_COMPARE_ENABLED === true; } catch (e) { return false; } }
// A new player's birth year is asked after the game (Dec 4), so the field start/finish wait for that answer.
// Under 13 sends nothing, same as before. Skipping the year behaves as it did when the old Start prompt was closed.
function agePending() { try { return !!(window.DailyBoard && session && !session.practice && !session.endDone && DailyBoard.readFlag() === ""); } catch (e) { return false; } }
function fieldNotePlay() { try { if (fieldOn() && window.FieldCompare && session && !agePending()) window.FieldCompare.onPlay(session); } catch (e) {} }
function fieldCatchUp() { try { if (fieldOn() && window.FieldCompare && session && !agePending()) { window.FieldCompare.onPlay(Object.assign({}, session, { scores: [] })); if (session.scores.length >= 5) { window.FieldCompare.onFinish(session); if (window.FieldCompare.warm) window.FieldCompare.warm(session, session.key); } } } catch (e) {} }
function fieldNoteFinish() { try { if (fieldOn() && window.FieldCompare && session) window.FieldCompare.onFinish(session); } catch (e) {} }
function clockDayKey() { return keyOf(zoneDay(now())); }
function fmtDayKey(key, style) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key || "")) return "";
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return "";
  const opt = style === "long" ? { month: "long", day: "numeric", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" };
  try { return dt.toLocaleDateString(I18N.locale, opt); } catch (e) { return key; }
}
function fmtTenths(n) {
  const H = window.BCHistory;
  const r = H ? H.roundTenths(n) : (n == null || !Number.isFinite(n) ? null : Math.round(n * 10) / 10);
  if (r == null) return "—";
  const digits = Math.abs(r - Math.round(r)) < 1e-6 ? 0 : 1;
  try { return r.toLocaleString(I18N.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }); } catch (e) { return String(r); }
}
function fmtGrouped(n) { const r = Math.round(n); try { return r.toLocaleString(I18N.locale); } catch (e) { return String(r); } }
function fmtPlain(n) { return String(Math.round(n)); }
function svgEl(tag, attrs, ...kids) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) e.setAttribute(k, String(v));
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}
function sessionScoresValid() {
  if (!session || !Array.isArray(session.scores)) return false;
  const H = window.BCHistory;
  return H ? H.isValidCompleted({ practice: false, scores: session.scores }) : false;
}
function loadPersonalHistory() {
  const H = window.BCHistory;
  if (!H) return null;
  try {
    const practice = !!(session && session.practice);
    const viewedDay = !practice && session && H.isDayKey(session.key) ? session.key : null;
    const memory = viewedDay ? { day: session.key, scores: session.scores, practice: false } : null;
    const found = H.completedGames(H.readLocalEntries(localStorage), viewedDay, memory);
    return { games: found.games, later: found.later, viewedDay, practice, clockDay: clockDayKey() };
  } catch (e) { return null; }
}
function g1Axes(mode) {
  const W = 360, Ht = 150, pad = { l: 8, r: 8, t: 8, b: mode === "total" ? 26 : 16 };
  const nodes = [
    svgEl("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: Ht - pad.b, stroke: "#d5d9e2" }),
    svgEl("line", { x1: pad.l, y1: Ht - pad.b, x2: W - pad.r, y2: Ht - pad.b, stroke: "#d5d9e2" })
  ];
  if (mode === "total") {
    [0, 1000, 2000, 3000, 4000, 5000].forEach((v, i, arr) => {
      const x = pad.l + (W - pad.l - pad.r) * (i / (arr.length - 1));
      nodes.push(svgEl("text", { x, y: Ht - 6, "text-anchor": i === 0 ? "start" : i === arr.length - 1 ? "end" : "middle", fill: "#8b93a7", "font-size": 10 }, String(v)));
    });
  } else {
    nodes.push(svgEl("text", { x: pad.l + 6, y: pad.t + 14, fill: "#8b93a7", "font-size": 11 }, fmtGrouped(1000)));
    nodes.push(svgEl("text", { x: pad.l + 6, y: Ht - pad.b - 6, fill: "#8b93a7", "font-size": 11 }, "0"));
  }
  const label = (mode === "total" ? tr("Score range") + ", " + tr("Number of completed games") : tr("Category") + ", " + tr("Score")) + ". " + tr("No scores are plotted while collection is off.");
  return svgEl("svg", { viewBox: "0 0 " + W + " " + Ht, class: "g1-axes", role: "img", "aria-label": label }, nodes);
}
function g1Privacy() { return h("p", { class: "g-foot" }, h("a", { class: "g1-privacy", href: "privacy.html?v=phase0b" }, tr("Privacy"))); }
function g1Date(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key || "")) return "";
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return "";
  const loc = I18N.locale || "en-US";
  try { return dt.toLocaleDateString(loc, { month: "long", day: "numeric", timeZone: "UTC" }); } catch (e) { return fmtDayKey(key, "long"); }
}
function g1Bin(score, width) {
  if (!Number.isFinite(Number(score))) return 0;
  return Math.min(9, Math.max(0, Math.floor(Number(score) / width)));
}
function g1Ticks(max) {
  const top = Math.max(1, max);
  if (top <= 4) { const a = []; for (let i = 0; i <= top; i++) a.push(i); return a; }
  const step = Math.max(1, Math.ceil(top / 4));
  const a = [];
  for (let v = 0; v <= top; v += step) a.push(v);
  if (a[a.length - 1] < top) a.push(top);
  return a;
}
function g1BarPath(x, y, w, h) {
  const base = y + h;
  if (h <= 0.5) return "";
  const r = Math.min(4, w / 2, h);
  return "M" + x.toFixed(1) + " " + base.toFixed(1) +
    " L" + x.toFixed(1) + " " + (y + r).toFixed(1) +
    " Q" + x.toFixed(1) + " " + y.toFixed(1) + " " + (x + r).toFixed(1) + " " + y.toFixed(1) +
    " L" + (x + w - r).toFixed(1) + " " + y.toFixed(1) +
    " Q" + (x + w).toFixed(1) + " " + y.toFixed(1) + " " + (x + w).toFixed(1) + " " + (y + r).toFixed(1) +
    " L" + (x + w).toFixed(1) + " " + base.toFixed(1) + " Z";
}
function g1Histogram(bins, ownBin, xMax, xTicks) {
  const W = 360, Ht = 176, pad = { l: 32, r: 8, t: 18, b: 22 };
  const iw = W - pad.l - pad.r, ih = Ht - pad.t - pad.b;
  const max = Math.max(1, ...bins);
  const yTicks = g1Ticks(max);
  const yTop = yTicks[yTicks.length - 1];
  const yAt = v => pad.t + ih - (Math.max(0, v) / yTop) * ih;
  const base = pad.t + ih;
  const nodes = [];
  yTicks.forEach(v => {
    const y = yAt(v);
    nodes.push(svgEl("line", { x1: pad.l, y1: y.toFixed(1), x2: W - pad.r, y2: y.toFixed(1), stroke: "#eceff3" }));
    nodes.push(svgEl("text", { x: pad.l - 4, y: (y + 3).toFixed(1), "text-anchor": "end", fill: "#98a0b0", "font-size": 10 }, String(v)));
  });
  nodes.push(svgEl("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: base, stroke: "#e1e4ec" }));
  nodes.push(svgEl("line", { x1: pad.l, y1: base, x2: W - pad.r, y2: base, stroke: "#d5d9e2" }));
  const slot = iw / bins.length;
  const bw = Math.max(8, slot * 0.62);
  bins.forEach((count, i) => {
    const cx = pad.l + slot * i + slot / 2;
    const x = cx - bw / 2;
    const hgt = (Math.max(0, count) / yTop) * ih;
    const y = base - hgt;
    const mine = i === ownBin;
    const d = g1BarPath(x, y, bw, hgt);
    if (d) nodes.push(svgEl("path", { class: "g1-bin", d: d, fill: mine ? "#E8774A" : "#5B7FE0", "data-you": mine ? "1" : "0", "data-count": String(count) }));
    else nodes.push(svgEl("path", { class: "g1-bin", d: "M" + x.toFixed(1) + " " + base + " L" + (x + bw).toFixed(1) + " " + base, fill: "none", stroke: mine ? "#E8774A" : "#5B7FE0", "stroke-width": "2", "data-you": mine ? "1" : "0", "data-count": "0" }));
    if (mine) nodes.push(svgEl("text", { x: cx.toFixed(1), y: Math.max(12, y - 5).toFixed(1), "text-anchor": "middle", fill: "#E8774A", "font-size": 11, "font-weight": "800" }, tr("You")));
  });
  xTicks.forEach(v => {
    const x = pad.l + (v / xMax) * iw;
    nodes.push(svgEl("text", { x: x.toFixed(1), y: Ht - 6, "text-anchor": v === 0 ? "start" : v === xMax ? "end" : "middle", fill: "#98a0b0", "font-size": 10 }, fmt(v)));
  });
  return svgEl("svg", { viewBox: "0 0 " + W + " " + Ht, class: "g1-axes", role: "img", "aria-label": tr("Number of completed games") }, nodes);
}
function g1Percent(above, others) {
  if (above == null || !Number.isFinite(Number(above)) || !Number.isFinite(Number(others)) || Number(others) <= 0) return null;
  return Math.round(100 * Number(above) / Number(others));
}
// Dec 5: rank 1 showed "Top 0%" and last of 4 showed "Top 100%". The label now comes from FieldCompare.standing:
// "#2 of 2" for small fields and last place, otherwise "Top X%" held to 1-99.
function g1Standing(above, others, you, avg, maxScore) {
  // One function (FieldCompare.standing + standingLabel) for Total Score and By Category, so a
  // below-average category score cannot read "Top 82%" while Total Score says "Below average".
  const s = window.FieldCompare && FieldCompare.standing ? FieldCompare.standing(above, others, you, avg, maxScore) : null;
  const lab = s && window.FieldCompare.standingLabel ? FieldCompare.standingLabel(s) : null;
  if (!lab) return { label: "—", pct: null };
  if (lab.kind === "top") return { label: tr(lab.key, lab.pct), pct: lab.pct, rank: lab.rank, n: lab.n };
  return { label: tr(lab.key), pct: null, rank: lab.rank, n: lab.n, kind: lab.kind || "vs" };
}
function g1OnSection() {
  const practice = !!(session && session.practice);
  const preview = /[?&]preview=\d{4}-\d{2}-\d{2}\b/.test(location.search);
  const skipped = practice || preview || window.BC_NO_BOOT === true;
  const pinned = !practice && session && window.BCHistory && window.BCHistory.isDayKey(session.key) ? session.key : "";
  const clock = clockDayKey();
  let mode = "total";
  let cat = 0;
  let snap = null;
  let lastSave = null;
  let retryN = 0;
  let retryTimer = null;
  const section = h("section", { class: "g1-card", id: "results-g1", "data-g1-state": skipped ? "practice" : "pending", "data-collection": skipped ? "skipped" : "on", "data-g1-day": pinned, "aria-labelledby": "g1-title" });
  const title = tr("Today's Competition");
  const dateLine = practice || preview ? tr("Practice run · not part of the daily field") : (pinned ? g1Date(pinned) : "");
  const totalBtn = h("button", { type: "button", "data-g1-view": "total", "aria-pressed": "true" }, tr("Total Score"));
  const catBtn = h("button", { type: "button", "data-g1-view": "category", "aria-pressed": "false" }, tr("By Category"));
  const status = h("p", { class: "g1-quiet" });
  const retryBtn = h("button", { type: "button", class: "btn g1-retry" }, tr("Retry comparison"));
  retryBtn.hidden = true;
  const strip = h("div", { class: "g1-strip" });
  const picker = h("select", { id: "g1-cat", class: "g1-cat-pick", "aria-label": tr("Category") });
  catsFor(session && session.key).forEach((c, i) => picker.append(h("option", { value: String(i) }, c.name)));
  const plot = h("div", { class: "g1-plot" });
  const legend = h("p", { class: "g1-legend" });
  const foot = h("div", { class: "g1-footrow" });
  const note = h("p", { class: "g-foot" });
  const paint = () => {
    totalBtn.setAttribute("aria-pressed", mode === "total" ? "true" : "false");
    catBtn.setAttribute("aria-pressed", mode === "category" ? "true" : "false");
    section.setAttribute("data-g1-mode", mode);
    section.setAttribute("data-g1-cat", mode === "category" ? String(cat) : "");
    picker.hidden = mode !== "category";
    const youScores = sessionScoresValid() ? session.scores.slice(0, 5) : null;
    const view = window.FieldCompare && FieldCompare.saveView ? FieldCompare.saveView(lastSave, snap) : { saved: false, retry: false };
    const saved = !skipped && view.saved;
    const ready = !skipped && snap && snap.state === "ready" && youScores;
    section.setAttribute("data-g1-save", saved ? "saved" : "");
    section.setAttribute("data-g1-state", skipped ? "practice" : ready ? "ready" : saved ? "saved" : snap ? "quiet" : "pending");
    section.setAttribute("data-g1-reason", ready ? "ok" : (snap && snap.reason ? snap.reason : ""));
    while (strip.firstChild) strip.removeChild(strip.firstChild);
    while (plot.firstChild) plot.removeChild(plot.firstChild);
    while (legend.firstChild) legend.removeChild(legend.firstChild);
    while (foot.firstChild) foot.removeChild(foot.firstChild);
    status.textContent = "";
    note.textContent = "";
    if (!ready) {
      retryBtn.hidden = true;
      if (!skipped) {
        const reason = snap && snap.reason;
        const waiting = !snap || (view.retry && (retryTimer || retryN < 4));
        // Dec 5: show Loading while automatic retries are still queued. "Saved" + Retry used to appear
        // for ~25s even though a reread was already scheduled. Retry only after those retries are done.
        if (waiting) status.textContent = window.FieldCompare && session ? tr("Loading…") : tr("No other results yet");
        else if (reason === "below_threshold") status.textContent = snap.restFinishes > 0 ? tr("Not enough players yet today") : tr("No other results yet");
        else if (view.retry) { status.textContent = saved ? tr("Saved") : tr("Comparison unavailable"); retryBtn.hidden = false; }
        else status.textContent = tr("No other results yet");
      }
      return;
    }
    retryBtn.hidden = true;
    const total = youScores.reduce((a, b) => a + b, 0);
    const you = mode === "total" ? total : youScores[cat];
    const avg = mode === "total" ? snap.restAverage : snap.restCategoryAverage[cat];
    // The server bins count other finished games only. Add this game to the
    // player's own bin so the orange bar has a height when nobody else is there.
    // Dec 5: when this player's finish has not landed, categoryAtOrAbove is null (ownMissing). Don't throw.
    const rawBins = mode === "total" ? snap.scoreBins : (snap.categoryBins && snap.categoryBins[cat]);
    let bins = Array.isArray(rawBins) ? rawBins.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const at = mode === "total" ? snap.othersAtOrAbove : (Array.isArray(snap.categoryAtOrAbove) ? snap.categoryAtOrAbove[cat] : null);
    const givenStrict = mode === "total" ? snap.othersAbove : (Array.isArray(snap.categoryAbove) ? snap.categoryAbove[cat] : null);
    const catCap = mode === "category" ? catCapFor(session && session.key, cat) : 1000;
    const maxScore = mode === "total" ? dayCap(session && session.key) : catCap;
    const above = window.FieldCompare && FieldCompare.strictAbove ? FieldCompare.strictAbove(at, you, maxScore, givenStrict) : at;
    let ownBin = mode === "total" ? g1Bin(total, 500) : g1Bin(youScores[cat], 100);
    if (mode === "category" && catCap !== 1000) {
      const n = Math.max(1, Math.round(catCap / 100));
      const folded = bins.slice(0, n);
      while (folded.length < n) folded.push(0);
      if (ownBin >= n) { folded[n - 1] += 1; ownBin = n - 1; }
      else if (ownBin >= 0) folded[ownBin] += 1;
      bins = folded;
    } else if (ownBin >= 0 && ownBin < bins.length) bins[ownBin] += 1;
    const stand = g1Standing(above, snap.restFinishes, you, avg, maxScore);
    const pct = stand.pct;
    const delta = Math.round(you - avg);
    section.setAttribute("data-you", String(Math.round(you)));
    section.setAttribute("data-rest", String(Math.round(avg)));
    section.setAttribute("data-percentile", pct == null ? "" : String(pct));
    section.setAttribute("data-standing", stand.label);
    section.setAttribute("data-delta", String(delta));
    section.setAttribute("data-bin", String(ownBin));
    strip.append(
      h("div", {}, h("span", {}, tr("Your score")), h("b", {}, fmt(you))),
      h("div", {}, h("span", {}, tr("Player average")), h("b", {}, fmt(avg))),
      h("div", {}, h("span", {}, tr("Percentile")), h("b", {}, stand.label))
    );
    const xTicks = mode === "total" ? [0, 1000, 2000, 3000, 4000, 5000] : (catCap === 1000 ? [0, 200, 400, 600, 800, 1000] : [0, 100, 200, 300, 400]);
    const xMax = mode === "total" ? 5000 : catCap;
    plot.append(
      h("div", { class: "g1-chart g1-hist" }, h("div", { class: "g1-ylab" }, tr("↑ Number of completed games")), h("div", {}, g1Histogram(bins, ownBin, xMax, xTicks), h("div", { class: "g-xlab" }, tr("Score range"))))
    );
    legend.append(
      h("span", {}, h("i", { class: "you", "aria-hidden": "true" }), tr("Your score range")),
      h("span", {}, h("i", { class: "rest", "aria-hidden": "true" }), tr("Other completed games"))
    );
    const sign = delta > 0 ? "+" : delta < 0 ? "−" : "+";
    const shown = Math.abs(delta);
    foot.append(
      h("b", {}, tr("Your score") + ": " + fmt(you)),
      h("span", { class: "g1-delta " + (delta < 0 ? "down" : "up") }, sign + fmt(shown) + " " + tr("vs average"))
    );
    note.textContent = tr("Blue bars are other completed games. The orange bar includes your game.");
  };
  totalBtn.addEventListener("click", () => { mode = "total"; paint(); });
  catBtn.addEventListener("click", () => { mode = "category"; paint(); });
  picker.addEventListener("change", () => { cat = Number(picker.value) || 0; paint(); });
  section.append(
    h("div", { class: "g1-head" }, h("div", {}, h("h2", { id: "g1-title" }, title), dateLine ? h("p", { class: "g-sub" }, dateLine) : null)),
    h("div", { class: "g1-toggle", role: "radiogroup", "aria-label": tr("Competition view") }, totalBtn, catBtn),
    picker, status, retryBtn, strip, plot, legend, foot, note, g1Privacy());
  paint();
  if (!skipped && window.FieldCompare && session) {
    let stop = null;
    const scheduleQuietRetry = () => {
      if (retryTimer || retryN >= 4 || !section.isConnected) return;
      const wait = [400, 1200, 3000, 6000][retryN] || 6000;
      retryN += 1;
      retryTimer = setTimeout(() => { retryTimer = null; if (section.isConnected) load(false); }, wait);
    };
    const apply = result => {
      if (!section.isConnected) { if (stop) stop(); if (retryTimer) clearTimeout(retryTimer); return; }
      snap = result && (result.state === "ready" || result.state === "quiet") ? result : { state: "quiet", reason: (result && result.reason) || "network" };
      paint();
      const view = FieldCompare.saveView ? FieldCompare.saveView(lastSave, snap) : { saved: false, retry: false };
      // Dec 5: any retryable answer re-runs the whole load (post the finish if it has not landed, then read),
      // not just the read, and not only after a successful save.
      if (view.retry) scheduleQuietRetry();
      else if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      paint();
    };
    const readDay = () => window.FieldCompare.dayFor(session).then(result => apply(result)).catch(() => apply(null));
    const load = fromWatch => {
      if (fromWatch && !section.isConnected) { if (stop) stop(); return; }
      // Start the finish post and the day read together (and reuse any in-flight work from warm()
      // on the completion overlay) so the card can fill without waiting for one then the other.
      const job = window.FieldCompare.backfillToday ? window.FieldCompare.backfillToday(session, clock) : Promise.resolve(null);
      Promise.resolve(job).then(saved => {
        if (!section.isConnected) { if (stop) stop(); return null; }
        if (saved && saved.ok) { if (!saved.skipped && !(lastSave && lastSave.ok)) retryN = 0; lastSave = saved; paint(); }
        else if (!lastSave) lastSave = saved;
        if (saved && saved.ok && snap && (snap.ownMissing || snap.state !== "ready")) return readDay();
      }).catch(() => apply(null));
      readDay();
    };
    retryBtn.addEventListener("click", () => {
      retryN = 0;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      status.textContent = tr("Loading…"); retryBtn.hidden = true;
      load(false);
    });
    if (window.FieldCompare.watch) stop = window.FieldCompare.watch(() => load(true));
    load(false);
  }
  return section;
}
function g1OffSection() {
  const practice = !!(session && session.practice);
  const pinned = !practice && session && window.BCHistory && window.BCHistory.isDayKey(session.key) ? session.key : "";
  const clock = clockDayKey();
  let mode = "total";
  const section = h("section", { class: "g1-card", id: "results-g1", "data-g1-state": "collection-off", "data-collection": "off", "data-g1-day": pinned, "aria-labelledby": "g1-title" });
  const title = !practice && pinned && pinned === clock ? tr("Today's competition") : tr("Daily competition");
  const dateLine = practice ? tr("Practice run · not part of the daily field") : (pinned ? tr("{0} · New York", fmtDayKey(pinned, "long")) : tr("New York"));
  const totalBtn = h("button", { type: "button", "data-g1-view": "total", "aria-pressed": "true" }, tr("Total score"));
  const catBtn = h("button", { type: "button", "data-g1-view": "category", "aria-pressed": "false" }, tr("By category"));
  const plot = h("div", { class: "g1-plot" });
  const status = h("p", { class: "g1-quiet" }, tr("No other results yet"));
  const paint = () => {
    totalBtn.setAttribute("aria-pressed", mode === "total" ? "true" : "false");
    catBtn.setAttribute("aria-pressed", mode === "category" ? "true" : "false");
    section.setAttribute("data-g1-mode", mode);
    while (plot.firstChild) plot.removeChild(plot.firstChild);
    const yName = mode === "total" ? tr("Number of completed games") : tr("Score");
    const xName = mode === "total" ? tr("Score range") : tr("Category");
    plot.append(h("div", { class: "g1-chart" }, h("div", { class: "g-ylab" }, yName), h("div", {}, g1Axes(mode), h("div", { class: "g-xlab" }, xName))), h("p", { class: "g1-empty" }, tr("No scores are plotted while collection is off.")));
    if (mode === "category") plot.append(h("ul", { class: "g1-cats" }, catsFor(session && session.key).map(c => h("li", {}, c.name))));
  };
  totalBtn.addEventListener("click", () => { mode = "total"; paint(); });
  catBtn.addEventListener("click", () => { mode = "category"; paint(); });
  const yours = h("p", { class: "g1-yours" });
  if (sessionScoresValid()) yours.append(h("span", {}, practice ? tr("This run") : tr("Your score")), h("b", {}, fmtPlain(session.scores.reduce((a, b) => a + b, 0))));
  section.append(
    h("div", { class: "g1-head" }, h("div", {}, h("h2", { id: "g1-title" }, title), h("p", { class: "g-sub" }, dateLine)), h("span", { class: "g1-badge" }, tr("Not live"))),
    h("div", { class: "g1-toggle", role: "radiogroup", "aria-label": tr("Competition view") }, totalBtn, catBtn),
    status,
    h("h3", {}, tr("Comparison unavailable")),
    h("p", { class: "g1-unavail" }, tr("Daily field collection is off. Daily Dose is not gathering other completed games, so there is no average, distribution, or percentile.")),
    plot, yours,
    h("p", { class: "g-foot" }, tr("Collection stays off. This view does not download scores or send results. Counts would be completed games, not verified players.")),
    g1Privacy());
  paint();
  return section;
}
function g1Section() {
  try {
    if (localStorage.getItem("bc-board-eligible") === "no") return h("div", { "data-g1-under": "1", hidden: "hidden" });
    return fieldOn() ? g1OnSection() : g1OffSection();
  }
  catch (e) { return g1OffSection(); }
}
function g2Chart(points, scale, highlightDay, priorMean, metric) {
  const W = 360, Ht = 200, pad = { l: 46, r: 16, t: 16, b: 32 };
  const iw = W - pad.l - pad.r, ih = Ht - pad.t - pad.b, n = points.length;
  const xAt = i => n <= 1 ? pad.l + iw / 2 : pad.l + iw * i / (n - 1);
  const yAt = v => pad.t + ih - (Math.max(0, Math.min(scale, v)) / scale) * ih;
  const nodes = [];
  (scale === 5000 ? [0, 2500, 5000] : [0, 500, 1000]).forEach(v => {
    const y = yAt(v);
    nodes.push(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: "#eceff3" }));
    nodes.push(svgEl("text", { x: pad.l - 8, y: y + 4, "text-anchor": "end", fill: "#98a0b0", "font-size": 11 }, String(v)));
  });
  if (priorMean != null && Number.isFinite(priorMean)) {
    const y = yAt(priorMean);
    nodes.push(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: "#8b93a7", "stroke-width": "1.5", "stroke-dasharray": "4 4", "data-prior-line": "1" }));
  }
  if (n >= 2) nodes.push(svgEl("path", { d: points.map((p, i) => (i ? "L" : "M") + xAt(i).toFixed(1) + " " + yAt(p.value).toFixed(1)).join(" "), fill: "none", stroke: "#1F2C7A", "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" }));
  const labelIdx = n <= 6 ? points.map((_, i) => i) : [0, 1, 2, 3, 4].map(k => Math.round(k * (n - 1) / 4));
  const seen = new Set();
  labelIdx.forEach(i => {
    if (seen.has(i) || !points[i]) return; seen.add(i);
    const bold = points[i].day === highlightDay;
    const viewedSlot = metric === 4 ? thinkCatName(highlightDay) : "";
    const pointSlot = metric === 4 ? thinkCatName(points[i].day) : "";
    const axis = fmtDayKey(points[i].day, "short") + (pointSlot && viewedSlot && pointSlot !== viewedSlot ? " · " + tr(pointSlot) : "");
    nodes.push(svgEl("text", { x: xAt(i), y: Ht - 8, "text-anchor": "middle", fill: bold ? "#14182e" : "#8b93a7", "font-size": 11, "font-weight": bold ? "700" : "500" }, axis));
  });
  points.forEach((p, i) => {
    const cx = xAt(i), cy = yAt(p.value), on = p.day === highlightDay;
    const slotTitle = metric === 4 ? fmtDayKey(p.day, "short") + " · " + tr(thinkCatName(p.day)) + " " + fmtPlain(p.value) : "";
    nodes.push(svgEl("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: on ? 5.5 : 4.5, fill: on ? "#E8582A" : "#fff", stroke: on ? "#E8582A" : "#1F2C7A", "stroke-width": "2" }, slotTitle ? svgEl("title", {}, slotTitle) : null));
    if (on) nodes.push(svgEl("text", { x: Math.min(cx, W - pad.r).toFixed(1), y: cy > pad.t + 18 ? cy - 10 : cy + 16, "text-anchor": i === n - 1 ? "end" : "middle", fill: "#14182e", "font-size": 12, "font-weight": "700" }, fmtPlain(p.value)));
  });
  return svgEl("svg", { viewBox: "0 0 " + W + " " + Ht, class: "g2-svg", "aria-hidden": "true", focusable: "false" }, nodes);
}
function g2Section() {
  const section = h("section", { class: "g2-card", id: "results-g2", "data-g2": "editorial", "aria-labelledby": "g2-title" });
  const hist = loadPersonalHistory();
  const select = h("select", { id: "g2-metric" });
  select.append(h("option", { value: "overall" }, tr("Overall")));
  catsFor(session && session.key).forEach((c, i) => select.append(h("option", { value: String(i) }, c.name)));
  const sub = h("p", { class: "g-sub" });
  const body = h("div", { class: "g2-body", "aria-live": "polite" });
  section.append(h("div", { class: "g2-head" }, h("div", {}, h("h2", { id: "g2-title" }, tr("Your history")), sub), h("label", { class: "g2-select" }, h("span", { class: "sr-only" }, tr("History metric")), select)), body);
  const paint = () => {
    const metric = select.value === "overall" ? "overall" : Number(select.value);
    let name = metric === "overall" ? tr("Overall") : (catsFor(session && session.key)[metric] ? catsFor(session && session.key)[metric].name : "");
    while (body.firstChild) body.removeChild(body.firstChild);
    if (!hist || !window.BCHistory) {
      section.setAttribute("data-g2-state", "unreadable");
      sub.textContent = "";
      body.append(h("p", { class: "g2-empty" }, tr("History couldn't be read on this page. Saved games were left as they are.")));
      return;
    }
    const H = window.BCHistory, scale = H.scaleFor(metric), summary = H.summarize(hist.games, metric, hist.viewedDay);
    const includes = !!(hist.viewedDay && summary.viewed);
    const hero = includes ? summary.viewed : (summary.points.length ? summary.points[summary.points.length - 1] : null);
    if (metric === 4) name = tr(thinkCatName(hero && hero.day || (session && session.key)));
    const isToday = !!(includes && hist.viewedDay === hist.clockDay);
    section.setAttribute("data-g2-state", summary.allCount ? "ready" : "empty");
    section.setAttribute("data-metric", metric === "overall" ? "overall" : String(metric));
    section.setAttribute("data-viewed-day", hist.viewedDay || "");
    section.setAttribute("data-includes-viewed", includes ? "1" : "0");
    section.setAttribute("data-all-count", String(summary.allCount));
    section.setAttribute("data-all-sum", String(summary.allSum));
    section.setAttribute("data-all-mean", summary.allMean == null ? "" : String(H.roundTenths(summary.allMean)));
    section.setAttribute("data-prior-count", String(summary.priorCount));
    section.setAttribute("data-prior-mean", summary.priorMean == null ? "" : String(H.roundTenths(summary.priorMean)));
    section.setAttribute("data-later", String(hist.later));
    section.setAttribute("data-practice", hist.practice ? "1" : "0");
    sub.textContent = hist.practice ? tr("Completed games saved on this device") : (isToday ? tr("Completed games, earlier → today") : tr("Completed games, earlier → {0}", fmtDayKey(hist.viewedDay, "short") || ""));
    const foot = tr("Finished games saved on this device. Practice and unfinished days are left out.");
    if (!summary.allCount) {
      body.append(h("p", { class: "g2-empty" }, tr("No completed games on this device yet.")), h("p", { class: "g-foot" }, hist.practice ? tr("Practice runs are not saved and are not part of this history.") : foot));
      return;
    }
    const short = fmtDayKey(hero.day, "short");
    const kicker = hist.practice ? tr("Latest saved · {0} · {1}", short, name) : isToday ? tr("Today · {0} · {1}", short, name) : includes ? tr("Completed · {0} · {1}", short, name) : tr("Latest saved · {0} · {1}", short, name);
    const dash = !hist.practice && summary.priorCount > 0 ? summary.priorMean : (hist.practice && summary.allCount >= 2 ? summary.allMean : null);
    const kids = [h("p", { class: "g2-kicker" }, kicker), h("p", { class: "g2-big" }, fmtPlain(hero.value)), h("p", { class: "g2-scale" }, tr("points · scale 0–{0}", fmtGrouped(scale)))];
    if (dash != null && !hist.practice) kids.push(h("p", { class: "g2-legend" }, h("i", { "aria-hidden": "true" }), isToday ? tr("Prior avg {0} · excl. today", fmtTenths(summary.priorMean)) : tr("Prior avg {0} · excl. {1}", fmtTenths(summary.priorMean), fmtDayKey(hist.viewedDay, "short"))));
    else if (dash != null) kids.push(h("p", { class: "g2-legend" }, h("i", { "aria-hidden": "true" }), tr("Dashed line = average {0} of these saved games.", fmtTenths(summary.allMean))));
    kids.push(h("div", { class: "g2-chart" }, h("div", { class: "g-ylab" }, tr("Score")), h("div", {}, g2Chart(summary.points, scale, includes ? hist.viewedDay : null, dash, metric), h("div", { class: "g-xlab" }, tr("Date")))));
    kids.push(h("table", { class: "sr-only" }, h("caption", {}, tr("Graph of your completed games")), h("thead", {}, h("tr", {}, h("th", {}, tr("Date")), h("th", {}, tr("Score")))), h("tbody", {}, summary.points.map(p => h("tr", { "data-slot5": metric === 4 ? thinkCatName(p.day) : "" }, h("td", {}, (fmtDayKey(p.day, "long") || p.day) + (metric === 4 ? " · " + tr(thinkCatName(p.day)) : "")), h("td", {}, fmtPlain(p.value)))))));
    const viewedLong = fmtDayKey(hist.viewedDay, "long");
    kids.push(h("p", { class: "g2-all-kicker" }, includes && isToday ? tr("All time · includes today") : includes ? tr("All time · includes {0}", viewedLong) : tr("All time · saved games")));
    kids.push(h("div", { class: "g2-stats" }, h("div", {}, h("span", {}, tr("Average")), h("b", {}, fmtTenths(summary.allMean))), h("div", {}, h("span", {}, tr("Total")), h("b", {}, fmtGrouped(summary.allSum))), h("div", {}, h("span", {}, tr("Games")), h("b", {}, fmtGrouped(summary.allCount)))));
    if (!hist.practice && includes && summary.priorCount > 0) kids.push(h("p", { class: "g-foot" }, tr("Dashed line = prior avg {0}, before {1} only. Average, total, and games include {1}.", fmtTenths(summary.priorMean), viewedLong)));
    else if (!hist.practice && includes) kids.push(h("p", { class: "g-foot" }, tr("No earlier completed games on this device. Average, total, and games include {0}.", viewedLong)));
    if (hist.practice) kids.push(h("p", { class: "g-foot" }, tr("Practice runs are not saved and are not part of this history.")));
    if (hist.later > 0) kids.push(h("p", { class: "g-foot" }, tr("Later completed games on this device stay with their own day and are not mixed in here.")));
    kids.push(h("p", { class: "g-foot" }, foot));
    body.append(...kids);
  };
  select.addEventListener("change", paint);
  paint();
  return section;
}
function myStats(nodes) {
  const body = h("div", { class: "my-stats-body" });
  (nodes || []).forEach(node => { if (node) body.append(node); });
  const details = h("details", { class: "my-stats" }, h("summary", {}, tr("My stats")), body);
  details.addEventListener("toggle", () => {
    if (!details.open) return;
    const graph = body.querySelector(".score-graph");
    if (graph && graph.classList.contains("anim")) {
      graph.classList.remove("in");
      requestAnimationFrame(() => requestAnimationFrame(() => graph.classList.add("in")));
    }
    body.querySelectorAll("svg").forEach(svg => { svg.style.width = "100%"; svg.getBoundingClientRect(); });
  });
  return details;
}
function bcGraphs() {
  try {
    const wrap = h("div", { class: "bc-graphs" });
    const rank = window.DailyBoard && DailyBoard.rankLine ? DailyBoard.rankLine() : null;
    const board = window.DailyBoard && DailyBoard.section ? DailyBoard.section() : null;
    wrap.append(g1Section(), rank, board, myStats([g2Section()]));
    return wrap;
  }
  catch (e) { return h("div", { class: "bc-graphs" }, h("p", { class: "g-fallback" }, tr("Results charts couldn't be read from this device. Saved games were left as they are."))); }
}

// ---------- results ----------
// Five tile levels on a 1,000-point scale: green 800+, yellow 550+, orange 300+, red above 0, black for 0.
const tileFor = s => s >= 800 ? "🟩" : s >= 550 ? "🟨" : s >= 300 ? "🟧" : s > 0 ? "🟥" : "⬛";
const blocks = (score, cap) => tileFor(scaledThousand(score, cap == null ? 1000 : cap));
const SITE_URL = "https://dailydosetrivia.com/";
const SHARE_URL = SITE_URL + "?utm_source=share&utm_medium=share";
// Per-question maximums for the categories that save a per-question list in session.details ("250/350/400").
// Null means this category has no per-question list, so its row is a single tile.
function questionMaxes(key, i, set) {
  try {
    if (i === 0) { const p = worldPlan(set && set.worldRush); return p.count ? Array.from({ length: p.count }, () => p.each).concat(p.third ? [100] : []) : null; }
    if (i === 1) { const r = historyPlan(set && set.history); return r.length > 1 ? r.map(x => x.max) : null; }
    if (i === 2) return [250, 350, 400];
    if (i === 4 && riddleDay(key)) return [ThinkRiddle.riddlePts(key), ThinkRiddle.gamePts(key)]; // riddle tile, game tile
  } catch (e) {}
  return null;
}
// One row of tiles for category i: one tile per question when the per-question points were saved and add up
// to the category score, otherwise one tile for the whole category.
function tileRow(i) {
  const score = session.scores[i], cap = catCapFor(session.key, i);
  const maxes = questionMaxes(session.key, i, session.set), det = (session.details || [])[i];
  if (maxes && typeof det === "string" && /^\d+(\/\d+)+$/.test(det)) {
    const pts = det.split("/").map(Number);
    if (pts.length === maxes.length && Math.abs(pts.reduce((a, b) => a + b, 0) - score) <= 2) return pts.map((p, k) => tileFor(p / maxes[k] * 1000)).join("");
  }
  return blocks(score, cap);
}
// "Riddle 250 + Memory Match 412" for a finished riddle day (saved detail "250/412"); "" for every other run.
function slot5SplitLine() {
  try {
    if (!session || !riddleDay(session.key)) return "";
    const det = (session.details || [])[4], m = typeof det === "string" ? det.match(/^(\d+)\/(\d+)$/) : null;
    if (!m || Math.abs(Number(m[1]) + Number(m[2]) - session.scores[4]) > 2) return "";
    return riddleSplitText(Number(m[1]), Number(m[2]));
  } catch (e) { return ""; }
}
let topPctNow = null, topPctKey = null; // "Better than X% today" for the share text; set when the board answers with 10+ real finishers
// Phase 0: "Better than X%" = real players ranked below you, out of the other real players (seeded filler rows never count).
// Needs 10+ real finishers, never shows for last place (Dec 5 rule), and never claims 0% or 100%.
function topPercentOf(got) {
  if (!got || got.realRank == null || got.realTotal == null) return null;
  const rank = Number(got.realRank), total = Number(got.realTotal);
  if (!(total >= 10) || !(rank >= 1) || rank >= total) return null;
  const pct = Math.floor((total - rank) / (total - 1) * 100);
  return pct >= 1 ? Math.min(99, pct) : null;
}
function loadTopPercent(done) {
  if (session && session.practice) return;
  try {
    if (!(window.DailyBoard && DailyBoard.rankNow)) return;
    DailyBoard.rankNow().then(got => { const p = topPercentOf(got); if (p != null) { topPctNow = p; topPctKey = session && session.key; if (done) done(); } }).catch(() => {});
  } catch (e) {}
}
// Friendly share: "Daily Dose #42 🔥7", one row of tiles per category, total (+ top percent), then the link.
function shareParts() {
  const tot = session.scores.reduce((a, b) => a + b, 0);
  let head = "Daily Dose";
  if (session.practice) head += " (" + tr("practice") + ")";
  else {
    head += " #" + gameNumber(dayOfKey(session.key));
    const st = store.get("dg-stats", { streak: 0 });
    if (st && st.streak >= 2) head += " 🔥" + st.streak;
  }
  const rows = session.scores.map((x, i) => CATS[i].icon + " " + tileRow(i));
  const line = fmt(tot) + "/" + dayTotalLabel(session.key) + (betterPctReady() ? " · " + tr("Better than {0}% today", topPctNow) : "");
  const link = challengeLink();
  const text = [head].concat(rows, [line], link ? [tr("Beat my score:")] : []).join("\n");
  const url = link || SHARE_URL;
  return { text: text, url: url, full: text + "\n" + url };
}
const shareText = () => shareParts().full;
const betterPctReady = () => !!(session && !session.practice && topPctNow != null && topPctKey === session.key);

// ---- Phase 0: no-account challenge links (?c=) (social.js; analytics handled by GoatCounter) ----
// Everything here is optional. If social.js is missing, blocked, offline or switched off, the classic screens render unchanged.
let shareCode = null, shareCodeKey = null;
const SOC = () => (window.BCChallenge && typeof window.BCChallenge.active === "function" ? window.BCChallenge : null);
// Practice, dated previews and tester runs never create links (mock previews excepted).
function socialQuiet(s) {
  try {
    if (s && s.practice) return true;
    if (typeof PREVIEW_KEY !== "undefined" && PREVIEW_KEY) return true;
    const mock = !!(SOC() && SOC().mockMode());
    if (!mock && window.DailyBoard && DailyBoard.isTester && DailyBoard.isTester(s || null)) return true;
  } catch (e) {}
  return false;
}
function challengeLink() {
  const C = SOC();
  return C && session && !session.practice && shareCode && shareCodeKey === session.key ? C.linkFor(shareCode) : "";
}
function myBoardName() {
  try {
    const B = window.DailyBoard;
    if (!B || (B.readFlag && B.readFlag() === "no")) return ""; // under 13: never attach a name
    return (B.readName && B.readName()) || "";
  } catch (e) { return ""; }
}
// This player's challenge code for the finished day. Created when they tap Challenge a friend (or Copy / Post to X / Send it back), cached per day.
function ensureMyCode() {
  try {
    const C = SOC();
    if (!C || !C.enabled() || !session || session.practice || socialQuiet(session) || !session.scores || session.scores.length !== 5) return Promise.resolve(null);
    if (shareCode && shareCodeKey === session.key) return Promise.resolve(shareCode);
    const key = session.key;
    return C.mine(key, session.scores, myBoardName()).then(code => {
      if (code && session && session.key === key) { shareCode = code; shareCodeKey = key; refreshShareUi(); }
      return code;
    }, () => null);
  } catch (e) { return Promise.resolve(null); }
}
function activeChallengeFor(s) {
  try { const C = SOC(), c = C && C.active(); return c && !c.dismissed && s && !s.practice && c.day === s.key && s.scores && s.scores.length === 5 ? c : null; } catch (e) { return null; }
}
function copyPlain(text) {
  return (async () => {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:0;top:0;opacity:0;font-size:16px";
      document.body.append(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      const ok = !!document.execCommand("copy"); ta.remove(); return ok;
    } catch (e) { return false; }
  })();
}
// Home: "Challenge from Luke / Beat 3,850 on Clash #56", right above Start the Clash.
function challengeBanner() {
  try {
    const C = SOC(), c = C && C.active();
    if (!c || c.dismissed) return "";
    const today = todayKey(), n = gameNumber(dayOfKey(c.day)), past = c.day !== today;
    const s = loadToday(), done = !!(s && s.scores && s.scores.length === 5);
    const parts = (past ? tr("{0} on Clash #{1}", "\u0000", n) : tr("Beat {0} on Clash #{1}", "\u0000", n)).split("\u0000");
    const note = past ? tr("That Clash is over. Play today's and send yours back.") : done ? tr("You already played today. Tap View results for the head-to-head.") : "";
    const box = h("div", { class: "ch-chal ch-card", "data-challenge-banner": "1", role: "note" },
      h("div", { class: "ch-top" }, h("span", { "aria-hidden": "true" }, "⚔️"), h("span", {}, c.name ? tr("Challenge from {0}", c.name) : tr("Challenge from a friend"))),
      h("div", { class: "ch-sub" }, parts[0], h("b", {}, fmt(c.score)), parts[1] || ""),
      note ? h("div", { class: "ch-note" }, note) : null,
      h("button", { type: "button", class: "ch-dismiss", "data-action": "challenge-dismiss", onclick: () => { try { C.dismiss(); } catch (e) {} box.remove(); } }, tr("Play without challenge")));
    return box;
  } catch (e) { return ""; }
}
function paintChallengeBanner() {
  try {
    if (session || !$("#countdown") || $("[data-challenge-banner]")) return;
    const cta = $(".cta"), b = challengeBanner();
    if (cta && b && cta.parentNode) cta.parentNode.insertBefore(b, cta);
  } catch (e) {}
}
function sendBackText(cmp) {
  const n = gameNumber(dayOfKey(session.key)), me = fmt(cmp.mine), them = fmt(cmp.theirs);
  if (cmp.winner === "me") return tr("Got you today — {0} to {1} on Clash #{2}. Your move", me, them, n);
  if (cmp.winner === "them") return tr("You got me — {0} to {1} on Clash #{2}. Rematch tomorrow?", them, me, n);
  return tr("Dead heat — {0} each on Clash #{1}. Tiebreaker tomorrow?", me, n);
}
function sendBackLink() { return challengeLink() || SHARE_URL; }
async function sendItBack(btn, cmp) {
  if (gcDaily()) gcEvent("share_click");
  try { await ensureMyCode(); } catch (e) {}
  const full = sendBackText(cmp) + "\n" + sendBackLink();
  if (typeof navigator.share === "function") {
    try { await navigator.share({ text: full }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  const orig = btn.dataset.label || btn.textContent; btn.dataset.label = orig;
  if (await copyPlain(full)) { btn.textContent = tr("Copied!"); setTimeout(() => { btn.textContent = orig; }, 2000); return; }
  const prev = $("[data-sendback-bubble]"); if (prev) selectNode(prev);
  btn.textContent = tr("Select and copy"); setTimeout(() => { btn.textContent = orig; }, 2500);
}
// Results with an active challenge for this day: the head-to-head card replaces the big score box.
function challengeResults() {
  try {
    const C = SOC(), c = activeChallengeFor(session);
    if (!C || !c) return null;
    const cmp = C.compare(session.scores, c);
    if (!cmp) return null;
    const nm = c.name || tr("your friend"), Nm = c.name || tr("Your friend");
    const cats = catsFor(session.key), n = gameNumber(dayOfKey(session.key));
    const title = cmp.winner === "me" ? tr("You beat {0} by {1} pts!", nm, fmt(cmp.margin)) : cmp.winner === "them" ? tr("{0} beat you by {1} pts", Nm, fmt(cmp.margin)) : tr("Dead heat with {0}!", nm);
    const sideCls = w => cmp.winner === "tie" ? "tie" : cmp.winner === w ? "win" : "lose";
    const card = h("div", { class: "ch-h2h ch-card", "data-challenge-card": "1", "data-winner": cmp.winner },
      h("div", { class: "ch-kicker" }, "⚔️ " + tr("Head-to-head · Clash #{0}", n)),
      h("div", { class: "ch-title" }, title),
      h("div", { class: "ch-vs" },
        h("div", { class: "ch-side " + sideCls("me") }, h("small", {}, tr("You")), h("b", { id: "finalnum", "data-score": String(cmp.mine) }, fmt(cmp.mine))),
        h("div", { class: "ch-mid", "aria-hidden": "true" }, "VS"),
        h("div", { class: "ch-side " + sideCls("them") }, h("small", {}, Nm), h("b", {}, fmt(cmp.theirs)))));
    const cell = (v, w, me) => h("span", { class: "ch-sc" + (w === "tie" ? " t" : (me ? w === "me" : w === "them") ? " w" : "") }, fmt(v));
    const table = h("div", { class: "ch-cats ch-card", "data-challenge-cats": "1" },
      h("div", { class: "ch-hd" }, h("span", {}, tr("Category")), h("span", {}, tr("You")), h("span", { class: "ch-them" }, Nm)),
      cmp.rows.map((r, i) => h("div", { class: "ch-rw" },
        h("span", { class: "ch-nm" }, h("span", { class: "ch-ic", "aria-hidden": "true" }, ic(cats[i] && cats[i].icon, cats[i] && cats[i].img)), (cats[i] && cats[i].name) || ""),
        cell(r.mine, r.win, true), cell(r.theirs, r.win, false))));
    const send = h("div", { class: "ch-send" }, h("button", { class: "btn", type: "button", "data-action": "send-it-back", onclick: e => sendItBack(e.currentTarget, cmp) }, "↩️ " + tr("Send it back")), recapButton("results"));
    const preview = h("div", { class: "ch-msg ch-card ch-sendback" },
      h("div", { class: "ch-kicker" }, h("span", {}, tr("Send it back preview")), h("span", {}, tr("Goes to {0}", Nm))),
      h("div", { class: "ch-bubble", "data-sendback-bubble": "1" }, h("div", {}, sendBackText(cmp)), h("div", {}, h("span", { class: "ch-lnk", "data-sendback-link": "1" }, sendBackLink().replace(/^https:\/\//, "")))));
    return { c: c, cmp: cmp, card: card, rest: [table, send, preview] };
  } catch (e) { return null; }
}
function betterBadge() { return betterPctReady() ? h("div", { class: "ch-better", "data-better": "1" }, tr("Better than {0}% today", topPctNow)) : null; }
const xIntentUrl = p => "https://x.com/intent/post?text=" + encodeURIComponent(p.text) + "&url=" + encodeURIComponent(p.url);
function refreshShareUi() {
  const p = shareParts();
  const pre = document.querySelector("pre.share");
  if (pre) pre.textContent = p.full;
  const x = document.querySelector("[data-action=share-x]");
  if (x) x.href = xIntentUrl(p);
  try {
    const fin = document.querySelector(".final");
    if (fin && !fin.querySelector("[data-better]")) { const b = betterBadge(); if (b) { const q = fin.querySelector(".quip"); if (q && q.parentNode === fin) fin.insertBefore(b, q.nextSibling); else fin.append(b); } }
    const sl = document.querySelector("[data-sendback-link]");
    if (sl) sl.textContent = sendBackLink().replace(/^https:\/\//, "");
  } catch (e) {}
}
// Copy with fallbacks: Clipboard API, then execCommand, then select the text on screen so it can be copied by hand.
async function copyShare(btn) {
  try { await ensureMyCode(); } catch (e) {}
  const p = shareParts();
  if (gcDaily() && !(btn && btn.dataset && btn.dataset.action === "share-results")) gcEvent("copy_click"); // the Share button's copy fallback isn't a Copy tap
  const orig = btn.dataset.label || btn.textContent;
  btn.dataset.label = orig;
  let ok = false;
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(p.full); ok = true; } } catch (e) {}
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = p.full; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:0;top:0;opacity:0;font-size:16px";
      document.body.append(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, p.full.length);
      ok = !!document.execCommand("copy"); ta.remove();
    } catch (e) { ok = false; }
  }
  if (!ok) { selectShareText(btn); return false; }
  btn.textContent = tr("Copied!");
  setTimeout(() => { btn.textContent = orig; }, 2000);
  return true;
}
function selectShareText(btn) {
  const pre = document.querySelector("pre.share");
  if (!pre) { const m = document.querySelector(".result-modal__card"); if (m) { m.querySelectorAll(".share-manual").forEach(n => n.remove()); const box = h("pre", { class: "share share-manual" }, shareText()); m.append(box); selectNode(box); } return; }
  pre.textContent = shareText();
  selectNode(pre);
  if (btn) { const orig = btn.dataset.label || btn.textContent; btn.dataset.label = orig; btn.textContent = tr("Select and copy"); setTimeout(() => { btn.textContent = orig; }, 2500); }
}
function selectNode(node) {
  try { const r = document.createRange(); r.selectNodeContents(node); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (e) {}
}
// Share sheet where the browser has one, otherwise copy. Never silent: if neither works the text is selected for the player.
async function postToX(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (gcDaily()) gcEvent("post_x_click");
  try { await ensureMyCode(); } catch (err) {}
  const url = xIntentUrl(shareParts());
  if (e && e.currentTarget) e.currentTarget.href = url;
  try { window.open(url, "_blank", "noopener"); } catch (err) { location.href = url; }
}
async function doShare(btn) {
  if (gcDaily()) gcEvent("share_click");
  try { await ensureMyCode(); } catch (e) {}
  const p = shareParts();
  const pre = document.querySelector("pre.share");
  if (pre) pre.textContent = p.full;
  if (typeof navigator.share === "function") {
    try { await navigator.share({ text: p.full }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  await copyShare(btn);
}
// ---- results moment: count-up, roast, tiered FX (Batch 2) ----
const COUNT_MS = 1200, BEAT_MS = 300, LINE_MS = 250;
let dgFx = null;
const FX_STORM_MAX = 1499, FX_RAIN_MAX = 2100, FX_BREEZE_MIN = 2101, FX_BREEZE_MAX = 3000;
const FX_SPARKLE_MIN = 3001, FX_SPARKLE_MAX = 3950, FX_CONFETTI_MIN = 3951, FX_CONFETTI_MAX = 4499, FX_FINALE_MIN = 4500;
// Rain/storm only at <= 2100, never with confetti. Storm (lightning) is 0-1499; steady rain 1500-2100.
function prefersReduce() {
  try { return !!(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
}
function scaledDayScore(tot, key) {
  const cap = dayCap(key || (session && session.key));
  const n = Number(tot);
  const v = Number.isFinite(n) ? n : 0;
  return cap === 5000 ? v : v / cap * 5000;
}
function scoreBandFromScaled(s) {
  if (s <= 0) return "zero";
  if (s <= FX_STORM_MAX) return "meltdown";
  if (s <= FX_RAIN_MAX) return "rough";
  if (s <= FX_BREEZE_MAX) return "mid";
  if (s <= FX_SPARKLE_MAX) return "solid";
  if (s <= FX_CONFETTI_MAX) return "great";
  if (s < 5000) return "legend";
  return "perfect";
}
function scoreBand(tot, key) { return scoreBandFromScaled(scaledDayScore(tot, key)); }
function fxKindFromScaled(s) {
  if (s <= FX_RAIN_MAX) return "rain";
  if (s >= FX_FINALE_MIN) return "finale";
  if (s >= FX_CONFETTI_MIN && s <= FX_CONFETTI_MAX) return "confetti";
  if (s >= FX_SPARKLE_MIN && s <= FX_SPARKLE_MAX) return "sparkle";
  if (s >= FX_BREEZE_MIN && s <= FX_BREEZE_MAX) return "breeze";
  return "none";
}
function runFxKind(tot, key) { return fxKindFromScaled(scaledDayScore(tot, key)); }
function fxSpecFromScaled(kind, s) {
  const mobile = (typeof innerWidth === "number" ? innerWidth : 390) < 900;
  if (kind === "rain") {
    const storm = s <= FX_STORM_MAX;
    return storm
      ? { drops: mobile ? 140 : 220, len: [28, 60], w: [2, 3], fall: [700, 1300], ms: 5500, cloud: true, tint: 0.35, lightning: 2, deflate: true }
      : { drops: mobile ? 70 : 110, len: [22, 44], w: [2, 2.5], fall: [900, 1600], ms: 4000, cloud: true, tint: 0.20, lightning: 0, deflate: true };
  }
  if (kind === "breeze") return { weeds: 3, streaks: mobile ? 6 : 8, ms: 5500 };
  if (kind === "sparkle") return { pieces: mobile ? 60 : 90, ms: 1600, bursts: 1, palette: "gold" };
  if (kind === "confetti") return { pieces: mobile ? 260 : 380, ms: 4200, bursts: 2, palette: "brand" };
  if (kind === "finale") return { pieces: mobile ? 500 : 700, ms: 6500, bursts: 4, palette: "gold", bolts: true, flash: true, gold: true };
  return null;
}
let fxTimers = new Set(), fxRafs = new Set();
function fxTimeout(fn, ms) { const id = setTimeout(() => { fxTimers.delete(id); fn(); }, ms); fxTimers.add(id); return id; }
function fxFrame(fn) { const id = requestAnimationFrame(t => { fxRafs.delete(id); fn(t); }); fxRafs.add(id); return id; }
function clearRunFx() {
  fxTimers.forEach(id => clearTimeout(id)); fxTimers = new Set();
  fxRafs.forEach(id => cancelAnimationFrame(id)); fxRafs = new Set();
  document.querySelectorAll(".rain-layer, .confetti-canvas, .fx-canvas, .fx-flash, .fx-weather").forEach(n => n.remove());
  document.body.classList.remove("fx-low-rain", "fx-finale", "fx-breeze");
  document.querySelectorAll(".fx-deflate").forEach(n => n.classList.remove("fx-deflate"));
  document.querySelectorAll(".fx-gold-score").forEach(n => n.classList.remove("fx-gold-score"));
  document.querySelectorAll(".fx-gold-card").forEach(n => n.classList.remove("fx-gold-card"));
}
function sizeFxCanvas(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.max(c.clientWidth || 0, innerWidth || 0, (document.documentElement && document.documentElement.clientWidth) || 0);
  const ch = Math.max(c.clientHeight || 0, innerHeight || 0);
  const W = Math.max(1, Math.round(cw * dpr)), H = Math.max(1, Math.round(ch * dpr));
  c.width = W; c.height = H;
  if (c.style) { c.style.width = cw + "px"; c.style.height = ch + "px"; }
  return { dpr, cw, ch, W, H, ctx: c.getContext && c.getContext("2d") };
}
function watchFxHost(host, c) {
  if (!host || !window.MutationObserver) return;
  new MutationObserver((_, o) => { if (!host.isConnected) { c.remove(); o.disconnect(); } }).observe(document.body, { childList: true });
}
function appendFxCanvas(cls) {
  const c = h("canvas", { class: "fx-canvas " + cls, "aria-hidden": "true" });
  document.body.append(c);
  return c;
}
function rand(a, b) { return a + Math.random() * (b - a); }
function pickOne(arr) { return arr[Math.random() * arr.length | 0]; }
function tabHidden() { return typeof document !== "undefined" && document.visibilityState === "hidden"; }

function stormFx(spec, host, card) {
  document.body.classList.add("fx-low-rain");
  if (spec.deflate) card && card.classList.add("fx-deflate");
  const c = appendFxCanvas("rain-layer");
  watchFxHost(host, c);
  const reduce = prefersReduce();
  fxFrame(() => {
    const { dpr, W, H, ctx } = sizeFxCanvas(c);
    if (!ctx) return;
    const N = spec.drops;
    const cols = ["#CFE3FF", "#1F2C7A"];
    const ang = 14 * Math.PI / 180, dx = Math.sin(ang), dy = Math.cos(ang);
    const drops = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: Math.random() * H, len: rand(spec.len[0], spec.len[1]) * dpr,
      w: rand(spec.w[0], spec.w[1]) * dpr, spd: (H / (rand(spec.fall[0], spec.fall[1]) / 16.6)),
      c: pickOne(cols), a: rand(0.55, 0.9)
    }));
    const clouds = Array.from({ length: 4 }, (_, i) => ({
      x: W * (0.15 + i * 0.22), y: H * rand(0.02, 0.1), r: W * rand(0.18, 0.28),
      vx: rand(0.08, 0.18) * dpr * (i % 2 ? 1 : -1)
    }));
    const drawClouds = (alpha) => {
      clouds.forEach(cl => {
        const g = ctx.createRadialGradient(cl.x, cl.y, cl.r * 0.15, cl.x, cl.y, cl.r);
        g.addColorStop(0, "rgba(18,11,46," + (0.75 * alpha) + ")");
        g.addColorStop(1, "rgba(18,11,46,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2); ctx.fill();
      });
    };
    const drawDrops = (moving) => {
      drops.forEach(d => {
        ctx.strokeStyle = d.c; ctx.globalAlpha = d.a; ctx.lineWidth = d.w; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + dx * d.len, d.y + dy * d.len); ctx.stroke();
        ctx.globalAlpha = 1;
        if (moving) {
          d.x += dx * d.spd; d.y += dy * d.spd;
          if (d.y > H + d.len) { d.y = -d.len; d.x = Math.random() * W; }
        }
      });
    };
    const drawTint = (a) => { if (a <= 0) return; ctx.fillStyle = "rgba(18,11,46," + a + ")"; ctx.fillRect(0, 0, W, H); };
    const drawBolt = (a) => { if (a <= 0) return; ctx.fillStyle = "rgba(255,255,255," + a + ")"; ctx.fillRect(0, 0, W, H); };
    const tintAt = (k, life) => {
      const base = spec.tint;
      if (k < 1000) return base * (k / 1000);
      if (k > life - 1200) return base * Math.max(0, (life - k) / 1200);
      return base;
    };
    const flashAt = (k) => {
      if (!spec.lightning) return 0;
      let a = 0;
      [1400, 3100].forEach(t0 => { const d = k - t0; if (d >= 0 && d <= 120) { const p = d / 120; a = Math.max(a, 0.3 * (p < 0.5 ? p * 2 : (1 - p) * 2)); } });
      return a;
    };
    if (reduce) {
      const handful = drops.slice(0, Math.min(12, drops.length));
      ctx.clearRect(0, 0, W, H); drawTint(spec.tint); drawClouds(1);
      handful.forEach(d => { d.y = rand(H * 0.08, H * 0.55); });
      drops.length = 0; handful.forEach(d => drops.push(d));
      drawDrops(false);
      c.style.transition = "opacity 1.2s linear";
      fxTimeout(() => { c.style.opacity = 0; }, 40);
      fxTimeout(() => { c.remove(); document.body.classList.remove("fx-low-rain"); card && card.classList.remove("fx-deflate"); }, 1300);
      return;
    }
    const t0 = performance.now(), LIFE = spec.ms;
    const step = t => {
      if (!c.isConnected) return;
      if (tabHidden()) { fxFrame(step); return; }
      const k = t - t0;
      ctx.clearRect(0, 0, W, H);
      const ta = tintAt(k, LIFE);
      drawTint(ta); clouds.forEach(cl => { cl.x += cl.vx; if (cl.x < -cl.r) cl.x = W + cl.r; if (cl.x > W + cl.r) cl.x = -cl.r; });
      drawClouds(k < 1000 ? k / 1000 : (k > LIFE - 1200 ? Math.max(0, (LIFE - k) / 1200) : 1));
      drawDrops(true);
      drawBolt(flashAt(k));
      if (k < LIFE) fxFrame(step);
      else { c.remove(); document.body.classList.remove("fx-low-rain"); card && card.classList.remove("fx-deflate"); }
    };
    fxFrame(step);
  });
}

function confettiPalette(kind) {
  if (kind === "gold") return ["#F2C230", "#FFE9A3", "#FFF6E8", "#FFFFFF", "#E8C547", "#E8582A"];
  return ["#E8582A", "#F2C230", "#FFF6E8", "#1F2C7A", "#FFFFFF", "#CFE3FF"];
}
function spawnConfettiBurst(W, H, dpr, n, mode, cols, bolts) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const c = pickOne(cols), r = rand(6, 14) * dpr, shape = bolts && i % 7 === 0 ? "bolt" : (i % 3 === 0 ? "circle" : "rect");
    let x, y, vx, vy;
    if (mode === "left") { x = 0; y = H * rand(0.15, 0.7); vx = rand(4, 14) * dpr; vy = rand(-10, -3) * dpr; }
    else if (mode === "right") { x = W; y = H * rand(0.15, 0.7); vx = -rand(4, 14) * dpr; vy = rand(-10, -3) * dpr; }
    else if (mode === "top") { x = Math.random() * W; y = -rand(0, H * 0.2); vx = rand(-2, 2) * dpr; vy = rand(2, 6) * dpr; }
    else { x = W * rand(0.3, 0.7); y = H * 0.15; vx = rand(-8, 8) * dpr; vy = rand(-12, -2) * dpr; } // center pop (sparkle / finale)
    out.push({ x, y, vx, vy, r, a: Math.random() * 6, va: rand(-0.4, 0.4), c, shape });
  }
  return out;
}
function paintPiece(ctx, p, alpha) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = alpha; ctx.fillStyle = p.c;
  if (p.shape === "circle") { ctx.beginPath(); ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2); ctx.fill(); }
  else if (p.shape === "bolt") {
    ctx.beginPath();
    ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.25, -p.r * 0.15); ctx.lineTo(0, -p.r * 0.15);
    ctx.lineTo(p.r * 0.45, p.r); ctx.lineTo(-p.r * 0.1, p.r * 0.1); ctx.lineTo(p.r * 0.1, p.r * 0.1);
    ctx.closePath(); ctx.fill();
  } else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
  ctx.restore();
}
function confettiFx(kind, spec, host, card) {
  if (spec.gold && card) card.classList.add("fx-gold-card");
  if (kind === "finale") document.body.classList.add("fx-finale");
  const cls = kind === "sparkle" ? "confetti-canvas fx-sparkle" : (kind === "finale" ? "confetti-canvas fx-finale-layer" : "confetti-canvas");
  const c = appendFxCanvas(cls);
  watchFxHost(host, c);
  const reduce = prefersReduce();
  fxFrame(() => {
    const { dpr, W, H, ctx } = sizeFxCanvas(c);
    if (!ctx) return;
    const cols = confettiPalette(spec.palette);
    const bursts = spec.bursts || 1;
    let ps = [];
    const seed = (mode, n) => { spawnConfettiBurst(W, H, dpr, n, mode, cols, spec.bolts).forEach(p => ps.push(p)); };
    if (reduce) {
      ps = spawnConfettiBurst(W, H, dpr, Math.min(spec.pieces, 40), "top", cols, spec.bolts);
      ps.forEach(p => { p.x = Math.random() * W; p.y = Math.random() * H; p.vx = 0; p.vy = 0; });
      if (spec.flash) {
        const g = ctx.createRadialGradient(W / 2, H * 0.28, 8 * dpr, W / 2, H * 0.28, Math.max(W, H) * 0.7);
        g.addColorStop(0, "rgba(242,194,48,0.45)"); g.addColorStop(1, "rgba(242,194,48,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      ps.forEach(p => paintPiece(ctx, p, 0.9));
      c.style.transition = "opacity 1.2s linear";
      fxTimeout(() => { c.style.opacity = 0; }, 40);
      fxTimeout(() => { c.remove(); document.body.classList.remove("fx-finale"); card && card.classList.remove("fx-gold-card"); }, 1300);
      return;
    }
    const t0 = performance.now(), LIFE = spec.ms;
    const per = Math.max(1, Math.round(spec.pieces / bursts));
    // Burst schedule: sparkle = one center pop; confetti = sides at 0s, top at 0.7s; finale = sides, top, center, sides again.
    const sched = kind === "sparkle" ? [[0, "center", per]]
      : kind === "confetti" ? [[0, "left", per / 2], [0, "right", per / 2], [700, "top", per]]
      : [[0, "left", per / 2], [0, "right", per / 2], [500, "top", per], [1100, "center", per], [1800, "left", per / 4], [1800, "right", per / 4]];
    const started = sched.map(() => false);
    const step = t => {
      if (!c.isConnected) return;
      if (tabHidden()) { fxFrame(step); return; }
      const k = t - t0;
      sched.forEach((s, i) => { if (!started[i] && k >= s[0]) { seed(s[1], Math.round(s[2])); started[i] = true; } });
      ctx.clearRect(0, 0, W, H);
      if (spec.flash && k < 250) {
        const a = k < 80 ? k / 80 : (250 - k) / 170;
        const g = ctx.createRadialGradient(W / 2, H * 0.28, 10 * dpr, W / 2, H * 0.28, Math.max(W, H) * 0.75);
        g.addColorStop(0, "rgba(242,194,48," + (0.55 * a) + ")"); g.addColorStop(1, "rgba(242,194,48,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      const fade = Math.max(0, Math.min(1, 1.15 - 1.15 * k / LIFE));
      ps.forEach(p => { p.vy += 0.22 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; paintPiece(ctx, p, fade); });
      if (k < LIFE) fxFrame(step);
      else { c.remove(); document.body.classList.remove("fx-finale"); card && card.classList.remove("fx-gold-card"); }
    };
    fxFrame(step);
  });
}


function makeTumbleweedSprite(r, seed) {
  const pad = Math.ceil(r * 0.22) + 4;
  const s = Math.ceil(r * 2 + pad * 2);
  const oc = document.createElement("canvas");
  oc.width = s; oc.height = s;
  const g = oc.getContext("2d");
  if (!g) return oc;
  const cx = s / 2, cy = s / 2;
  let st = (seed % 2147483646) + 1;
  const rnd = () => { st = st * 16807 % 2147483647; return (st - 1) / 2147483646; };
  const palette = [[92, 54, 28], [120, 74, 36], [160, 112, 58], [196, 154, 96], [74, 44, 22], [176, 130, 70], [138, 90, 42]];
  const col = (a) => {
    const c = palette[(rnd() * palette.length) | 0];
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  };
  for (let i = 0; i < 6; i++) {
    g.save();
    g.translate(cx, cy);
    g.rotate(rnd() * Math.PI);
    g.strokeStyle = col(0.5);
    g.lineWidth = Math.max(1.2, r * 0.035);
    g.beginPath();
    g.ellipse(0, 0, r * (0.55 + rnd() * 0.35), r * (0.45 + rnd() * 0.35), rnd(), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  const twigs = r < 40 * (r / r) ? 28 : 36;
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const inner = r * (0.04 + rnd() * 0.2);
    const outer = r * (0.72 + rnd() * 0.34);
    const mid = (inner + outer) * 0.5;
    const side = (rnd() - 0.5) * r * 0.55;
    g.strokeStyle = col(0.72 + rnd() * 0.28);
    g.lineWidth = Math.max(1.15, r * (0.025 + rnd() * 0.04));
    g.lineCap = "round";
    const x0 = cx + Math.cos(ang) * inner, y0 = cy + Math.sin(ang) * inner;
    const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
    const xm = cx + Math.cos(ang) * mid + nx * side;
    const ym = cy + Math.sin(ang) * mid + ny * side;
    const a2 = ang + (rnd() - 0.5) * 0.5;
    const x1 = cx + Math.cos(a2) * outer, y1 = cy + Math.sin(a2) * outer;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(xm, ym, x1, y1);
    g.stroke();
    if (rnd() > 0.42) {
      const ang3 = a2 + (rnd() - 0.5) * 0.95;
      const len = outer * (0.14 + rnd() * 0.24);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x1 + Math.cos(ang3) * len, y1 + Math.sin(ang3) * len);
      g.stroke();
    }
  }
  return oc;
}

function breezeFx(spec, host, card) {
  document.body.classList.add("fx-breeze");
  const c = appendFxCanvas("breeze-layer");
  watchFxHost(host, c);
  const reduce = prefersReduce();
  fxFrame(() => {
    const { dpr, W, H, ctx } = sizeFxCanvas(c);
    if (!ctx) return;
    const LIFE = spec.ms || 5500;
    const nWeeds = spec.weeds || 3;
    // CSS-pixel radii so the big weed stays 100+ px at both 375 and 390 wide.
    const plans = [
      { rCss: 70, yFrac: 0.74, dir: 1, travel: 5200, delay: 0, bounce: 16, seed: 17 },
      { rCss: 48, yFrac: 0.18, dir: 1, travel: 4300, delay: 180, bounce: 11, seed: 29 },
      { rCss: 36, yFrac: 0.50, dir: -1, travel: 4700, delay: 320, bounce: 9, seed: 41 }
    ].slice(0, nWeeds);
    const weeds = plans.map(pl => {
      const r = pl.rCss * dpr;
      const startX = pl.dir > 0 ? -r - 8 * dpr : W + r + 8 * dpr;
      const dist = W + 2 * r + 16 * dpr;
      return {
        sprite: makeTumbleweedSprite(r, pl.seed),
        r: r,
        startX: startX,
        vx: pl.dir * dist / pl.travel,
        baseY: H * pl.yFrac,
        bounce: pl.bounce * dpr,
        delay: pl.delay,
        rot0: rand(0, Math.PI * 2)
      };
    });
    const streaks = Array.from({ length: spec.streaks || 6 }, () => ({
      x: Math.random() * W, y: H * rand(0.12, 0.82), len: rand(28, 70) * dpr,
      vx: rand(0.22, 0.5) * dpr, a: rand(0.10, 0.20)
    }));
    const drawStreak = (s, alpha) => {
      ctx.strokeStyle = "rgba(255,246,232," + (s.a * alpha) + ")";
      ctx.lineWidth = 1.2 * dpr; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.len, s.y); ctx.stroke();
    };
    const drawWeed = (tw, x, y, rot, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(18, 11, 46, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x, y + tw.r * 0.92, tw.r * 0.72, tw.r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(x, y);
      ctx.rotate(rot);
      const spr = tw.sprite, sw = spr.width, sh = spr.height;
      ctx.drawImage(spr, -sw / 2, -sh / 2);
      ctx.restore();
    };
    const fade = (k) => {
      if (k < 700) return k / 700;
      if (k > LIFE - 1100) return Math.max(0, (LIFE - k) / 1100);
      return 1;
    };
    if (reduce) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,246,232,0.08)";
      ctx.fillRect(0, 0, W, H);
      streaks.forEach(s => drawStreak(s, 1));
      // Two static weeds, no rolling or drifting.
      const shown = [weeds[0], weeds[1] || weeds[0]];
      const spots = [{ x: W * 0.28, y: H * 0.22 }, { x: W * 0.72, y: H * 0.78 }];
      shown.forEach((tw, i) => drawWeed(tw, spots[i].x, spots[i].y, tw.rot0, 1));
      c.style.transition = "opacity 1.2s linear";
      fxTimeout(() => { c.style.opacity = 0; }, 400);
      fxTimeout(() => { c.remove(); document.body.classList.remove("fx-breeze"); }, 1700);
      return;
    }
    const t0 = performance.now();
    const step = t => {
      if (!c.isConnected) return;
      if (tabHidden()) { fxFrame(step); return; }
      const k = t - t0, a = fade(k);
      ctx.clearRect(0, 0, W, H);
      streaks.forEach(s => {
        s.x += s.vx; if (s.x > W + s.len) s.x = -s.len;
        drawStreak(s, a);
      });
      weeds.forEach(tw => {
        const elapsed = k - tw.delay;
        if (elapsed < 0) return;
        const x = tw.startX + tw.vx * elapsed;
        const rot = tw.rot0 + (x - tw.startX) / tw.r;
        const y = tw.baseY - Math.abs(Math.sin(rot)) * tw.bounce;
        drawWeed(tw, x, y, rot, a);
      });
      if (k < LIFE) fxFrame(step);
      else { c.remove(); document.body.classList.remove("fx-breeze"); }
    };
    fxFrame(step);
  });
}

function startFx(kind, scaled, host, card, specOverride) {
  const node = card || host;
  if (node && node.setAttribute) { node.setAttribute("data-fx", kind); node.setAttribute("data-fx-tier", scoreBandFromScaled(scaled)); }
  if (kind === "none") return;
  const spec = specOverride || fxSpecFromScaled(kind, scaled);
  if (kind === "rain") stormFx(spec, host, card);
  else if (kind === "breeze") breezeFx(spec, host, card);
  else confettiFx(kind, spec, host, card);
  if (kind === "rain" && spec.lightning && !prefersReduce() && typeof navigator !== "undefined" && navigator.vibrate) {
    try { navigator.vibrate([30, 60, 30]); } catch (e) {}
  }
}
function endFx(tot, host, card) {
  const s = scaledDayScore(tot);
  startFx(fxKindFromScaled(s), s, host, card);
}
// Per-section feedback (after categories 1-4; the 5th hands off to the final results moment).
// Only the two ends of the range get an effect: a terrible section gets a light rain, a good one
// gets small gold sparkles, and anything in between gets nothing. Tumbleweeds, storm, confetti and
// the finale belong to the final results screen only. Both thresholds are fractions of the
// section's own max points, so they scale with the 250/375/1,000-style slot caps.
const SECTION_FX_RAIN_BELOW = 0.30;   // score < 30% of the section max -> light rain
const SECTION_FX_SPARKLE_AT = 0.80;   // score >= 80% of the section max -> small gold sparkles
function categoryFxKind(score, cap) {
  const frac = scaledThousand(score, cap) / 1000;
  if (frac < SECTION_FX_RAIN_BELOW) return "rain";
  if (frac >= SECTION_FX_SPARKLE_AT) return "sparkle";
  return "none";
}
function categoryFxSpec(kind) {
  const mobile = (typeof innerWidth === "number" ? innerWidth : 390) < 900;
  // Light rain: no lightning, no card deflate, soft tint. Sparkle: one small gold pop.
  if (kind === "rain") return { drops: mobile ? 55 : 90, len: [20, 38], w: [1.6, 2.2], fall: [1000, 1700], ms: 3200, cloud: true, tint: 0.10, lightning: 0, deflate: false };
  if (kind === "sparkle") return { pieces: mobile ? 36 : 54, ms: 1400, bursts: 1, palette: "gold" };
  return null;
}
function categoryFx(score, cap, card) {
  const kind = categoryFxKind(score, cap);
  const s = scaledThousand(score, cap) / 1000 * 5000;
  startFx(kind, s, card || document.body, card, categoryFxSpec(kind));
}

// Top 5 finishes: days the player placed 1–5 on the overall daily leaderboard.
// Stored on this device like streak and games played, but one flag per New York day
// (dg-top5) so the same day never counts twice. Only days on or after 2026-11-26 count.
//
// Rank comes from DailyBoard.rankNow(), the same overall board read as "Rank #N of M today"
// (server me.rank when the saved entry is found, otherwise the matching row). Ties keep
// that rank number, so more than one player can be rank 5 and each counts.
//
// The flag for the current New York day is set or cleared whenever results load, and again
// when the board refreshes, until that day ends. A later finisher can move someone from
// 5th to 6th; the next results load clears the flag. If the rank is unknown (no nickname
// and no skip, tester, board down, or not on the board yet), the stored flag is left as it is.
// After midnight New York the flag freezes: results only load today's board, so a past day
// is not rewritten. Opening results on 2026-11-26 records that day when the rank is available.
// This never writes dg-stats or a saved dg-YYYY-MM-DD result.
const TOP5_FROM = "2026-11-26";
const TOP5_KEY = "dg-top5";
let top5Seq = 0;
let top5Watch = false;
function top5Map() {
  const raw = store.get(TOP5_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  Object.keys(raw).forEach(k => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k >= TOP5_FROM) out[k] = raw[k] === true;
  });
  return out;
}
function top5Count() {
  const days = top5Map();
  let n = 0;
  Object.keys(days).forEach(k => { if (days[k] === true) n++; });
  return n;
}
function noteTop5(day, rank) {
  if (!session || session.practice) return;
  if (typeof day !== "string" || day !== todayKey() || day < TOP5_FROM) return;
  if (!Number.isFinite(rank)) return;
  const on = rank >= 1 && rank <= 5;
  const prev = top5Map();
  if (prev[day] === on) return;
  const next = {};
  Object.keys(prev).forEach(k => { next[k] = prev[k] === true; });
  next[day] = on;
  store.set(TOP5_KEY, next);
}
function paintTop5() {
  document.querySelectorAll("#app [data-top5-count]").forEach(el => { el.textContent = String(top5Count()); });
}
async function syncTop5() {
  const seq = ++top5Seq;
  if (!session || session.practice || session.key !== todayKey() || todayKey() < TOP5_FROM) { paintTop5(); return; }
  let got = null;
  try { if (window.DailyBoard && DailyBoard.rankNow) got = await DailyBoard.rankNow(); } catch (e) { got = null; }
  if (seq !== top5Seq) return;
  if (!document.querySelector("#app [data-top5]")) return;
  if (!session || session.practice || session.key !== todayKey()) { paintTop5(); return; }
  // Filler board rows never push a real player out of the top 5: use the real-player rank when the server sends it.
  if (got && got.day === todayKey()) {
    const r = Number.isFinite(got.realRank) ? got.realRank : got.rank;
    if (Number.isFinite(r)) noteTop5(got.day, r);
  }
  paintTop5();
}
function watchTop5() {
  if (top5Watch) return;
  top5Watch = true;
  const run = () => { if (document.querySelector("#app [data-top5]")) syncTop5(); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") run(); });
  document.addEventListener("bc-board-refresh", run);
  window.addEventListener("focus", run);
  window.addEventListener("pageshow", run);
}
function statBoxes() {
  const stats = store.get("dg-stats", { played: 0, best: 0, streak: 0, last: null });
  return h("div", { class: "stats stats-top5", "data-stat-row": "1" },
    h("div", {}, h("b", {}, stats.played), h("small", {}, tr("Played"))),
    h("div", {}, h("b", {}, fmt(stats.best)), h("small", {}, tr("Best"))),
    h("div", {}, h("b", {}, streakNow(stats, dayIndex()).n), h("small", {}, tr("Streak"))),
    h("div", { "data-top5": "1" }, h("b", { "data-top5-count": "1" }, top5Count()), h("small", {}, tr("Top 5 finishes"))));
}
function countStats() {
  if (session.practice || session.counted) return;
  session.counted = true; save();
  const tot = session.scores.reduce((a, b) => a + b, 0);
  const st = store.get("dg-stats", { played: 0, best: 0, streak: 0, last: null });
  // Streak credits the day the run STARTED (session.key), even if it finishes after the reset.
  const gap = st.last ? dayOfKey(session.key) - dayOfKey(st.last) : null;
  st.streak = gap === 1 ? st.streak + 1 : gap === 0 ? st.streak : 1; st.last = session.key; st.played++; st.best = Math.max(st.best, tot);
  store.set("dg-stats", st);
  noteStreakEvent(st, gap === 1);
}

// ---------- Streak flame, milestones and the Next Clash countdown (Batch 3) ----------
// Reads dg-stats only (the same {played,best,streak,last} that countStats() and the share text use). Never
// writes a saved day (dg-YYYY-MM-DD) or anything the leaderboard reads. Milestone flags live in dg-streak-ms.
const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];
const STREAK_MS_LINES = {
  3: "Three days running. That's a habit forming.",
  7: "One full week. Don't stop now.",
  14: "Two weeks strong. Your flame is hot.",
  30: "30 days. Legend status loading.",
  50: "50 days. Your brain runs on this.",
  100: "100 days. Welcome to the Hall of Flame."
};
// Flame look steps up at each milestone: 0 (1-2 days), 1 (3+), 2 (7+), 3 (14+), 4 (30+), 5 (50+), 6 (100+).
function streakTier(n) { return n >= 100 ? 6 : n >= 50 ? 5 : n >= 30 ? 4 : n >= 14 ? 3 : n >= 7 ? 2 : n >= 3 ? 1 : 0; }
// The streak a player should SEE on a given NY day index. It is alive if they played today or yesterday
// (yesterday's streak can still be saved today); older than that it has gone out.
function streakNow(st, today) {
  if (!st || !st.last || !(st.streak > 0)) return { n: 0, today: false };
  const gap = today - dayOfKey(st.last);
  if (gap <= 0) return { n: st.streak, today: true };
  if (gap === 1) return { n: st.streak, today: false };
  return { n: 0, today: false };
}
const streakMsId = (st, m) => keyOf(dayOfKey(st.last) - st.streak + 1) + ":" + m; // streak start day + milestone
const streakLabel = n => n === 1 ? tr("1-day streak") : tr("{0}-day streak", n);
function fmtCountdown(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return [t / 3600, t % 3600 / 60, t % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
}
// In memory for this page only: what the run that just finished did to the streak.
let streakEvent = null;
function noteStreakEvent(st, up) {
  let milestone = 0;
  if (up && STREAK_MILESTONES.includes(st.streak)) {
    const seen = store.get("dg-streak-ms", []), id = streakMsId(st, st.streak);
    if (!Array.isArray(seen) || !seen.includes(id)) { milestone = st.streak; store.set("dg-streak-ms", (Array.isArray(seen) ? seen : []).concat(id).slice(-60)); }
  }
  streakEvent = { key: session.key, n: st.streak, milestone, pending: !!milestone };
}
const FLAME_SVG = '<svg viewBox="0 -9 32 49" focusable="false" aria-hidden="true">'
  + '<path class="fl-crown" d="M9 -1 L10 -8 L13.5 -4 L16 -9 L18.5 -4 L22 -8 L23 -1 Z"/>'
  + '<path class="fl-tongue" d="M5.5 22 C3 26 3.5 31 7 34 C6.5 30 8 27 5.5 22Z M26.5 22 C29 26 28.5 31 25 34 C25.5 30 24 27 26.5 22Z"/>'
  + '<path class="fl-out" d="M16 1 C17 8 25 11 25 21 C25 30 21 38 16 38 C10 38 6 31 6 24 C6 18 10 15 11 9 C13 12 14 14 14 14 C15 9 15 5 16 1Z"/>'
  + '<path class="fl-core" d="M16 38 C12 38 10.5 33 11.5 29 C12.5 25 15 24 16 20 C17.5 23 20.5 27 20.5 31 C20.5 35 18.5 38 16 38Z"/></svg>';
function flameEl(tier, size) {
  const el = h("span", { class: "flame flame--t" + tier + (size ? " flame--" + size : ""), "aria-hidden": "true" });
  el.innerHTML = FLAME_SVG;
  return el;
}
// Home: compact chip above the Start / View results button.
function streakChip() {
  const info = streakNow(store.get("dg-stats", null), dayIndex());
  if (info.n < 1) return null;
  const chip = h("div", { class: "streak-chip" + (info.today ? "" : " is-idle"), "data-streak": String(info.n), "data-tier": String(streakTier(info.n)), "data-today": info.today ? "1" : "0" },
    flameEl(streakTier(info.n)), h("span", { class: "streak-chip__n" }, streakLabel(info.n)));
  if (!info.today) chip.title = tr("Play today to keep your streak");
  return chip;
}
function nextClashText() { return tr("Next Clash in ") + fmtCountdown(msToReset()); }
// One shared once-a-second ticker (a self-rescheduling timeout, not a polling interval) for every [data-next-clash] on screen. It recomputes from the clock (never counts
// down by itself) so it stays right across DST, a sleeping phone, or a tab left open past midnight.
let nextClashTimer = null, nextClashDay = null;
function tickNextClash() {
  clearTimeout(nextClashTimer); nextClashTimer = null;
  const els = document.querySelectorAll("[data-next-clash]");
  if (!els.length) return;
  const fresh = nextClashDay != null && dayIndex() !== nextClashDay;
  els.forEach(el => { el.textContent = fresh ? tr("A new Clash is live!") : nextClashText(); el.classList.toggle("is-live", fresh); });
  if (fresh) reloadIfNewDayIdle();
  nextClashTimer = setTimeout(tickNextClash, 1000 - (now() % 1000) + 15); // lands just after each second
}
function startNextClash() { nextClashDay = dayIndex(); tickNextClash(); }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && nextClashTimer) tickNextClash(); });
// Popup + results page: flame, streak count, optional milestone moment, countdown.
// where = "popup" | "results". The milestone plays once (event.pending), after the score moment.
function streakBlock(where) {
  const preview = !!(streakEvent && streakEvent.preview);
  if (!preview && (!session || session.practice)) return null;
  const info = preview ? { n: streakEvent.n, today: true } : streakNow(store.get("dg-stats", null), dayIndex());
  if (info.n < 1) return null;
  const ev = streakEvent && streakEvent.key === session.key && streakEvent.pending ? streakEvent : null;
  const ms = ev && ev.milestone === info.n ? ev.milestone : 0;
  if (ms) ev.pending = false;
  const tier = streakTier(info.n);
  const flame = h("span", { class: "streak-block__flame" });
  if (ms) {
    flame.append(h("span", { class: "flame-old" }, flameEl(streakTier(info.n - 1), "lg")));
    flame.append(h("span", { class: "sparks", "aria-hidden": "true" }, [0, 45, 90, 135, 180, 225, 270, 315].map(a => h("i", { style: "--a:" + a + "deg" }))));
  }
  flame.append(h("span", { class: "flame-new" }, flameEl(tier, "lg")));
  const delay = ms ? (window.BC_NO_BOOT ? 0 : COUNT_MS + BEAT_MS + LINE_MS + 250) : 0;
  return h("div", { class: "streak-block streak-block--" + where + (ms ? " has-ms" : ""), "data-streak": String(info.n), "data-tier": String(tier), "data-milestone": ms ? String(ms) : "0", style: ms ? "--ms-delay:" + delay + "ms" : null },
    h("div", { class: "streak-block__row" }, flame, h("span", { class: "streak-block__n" }, streakLabel(info.n))),
    ms ? h("p", { class: "streak-block__ms" }, tr(STREAK_MS_LINES[ms])) : null,
    h("p", { class: "next-clash", "data-next-clash": "1" }, nextClashText()));
}
// Pop-up shown the moment the 5th category finishes. Styling: .result-modal* / .confetti-canvas in style.css.
// Roast bank by score band (aligned with FX). Random per player, no repeat in the last 7 picks.
const ROAST_BANK = {
  zero: [
    "Zero. Impressive in its own way.",
    "A perfect zero. Was the phone upside down?",
    "Nothing! Tomorrow can only go up.",
    "Zero points and a clean conscience.",
    "Your brain called in sick and so did your thumbs.",
    "That is the lowest possible score. Nowhere to go but up, which is the plan.",
    "A flawless run of not scoring. We respect the commitment."
  ],
  meltdown: [
    "A bold experiment in not knowing things.",
    "Your brain left the chat. We left a light on.",
    "That was less a score, more a weather report.",
    "The good news: tomorrow's Clash is a fresh start.",
    "You did say you were here for the vibes.",
    "We checked. The questions were in English. And Spanish.",
    "Even the loading screen scored higher.",
    "Brain.exe has stopped responding.",
    "Don't worry, the rain is only for you.",
    "Plot twist: you are the underdog now.",
    "Somewhere, a trivia host just felt a chill.",
    "Your guesses were confident. Your answers were creative.",
    "That run deserves a moment of silence. And a snack.",
    "At least you showed up. That is 90% of a streak.",
    "Tough crowd. Tougher questions. Fresh storm tomorrow.",
    "Think of it as research for tomorrow.",
    "Even Einstein had off days. Fine, maybe not this off.",
    "Your brain said 'guess' and you listened. Respect.",
    "The globe was right there. It was so right there.",
    "A rough one. The sun comes out at midnight ET.",
    "Your score is being held for ransom by geography.",
    "Low score, high resilience. Come back and prove it.",
    "That is the kind of run you screenshot and never mention again.",
    "We'd roast you harder, but the rain is already doing it.",
    "Clouds gather. Brain cells regroup.",
    "Not your day. Statistically, it has to be somebody's.",
    "The weather is bad. The comeback is scheduled."
  ],
  rough: [
    "Not your best Clash, but nobody's checking. (The leaderboard is.)",
    "Some answers were right. We saw them. Briefly.",
    "A solid effort at being a little bit wrong.",
    "You're not lost, you're taking the scenic route through the questions.",
    "Close enough counts in horseshoes, not in trivia.",
    "Your brain showed up in sweatpants.",
    "Half asleep, fully committed.",
    "That is a 'we'll get them tomorrow' kind of score.",
    "The map pins were more of a suggestion, huh.",
    "Respectable chaos.",
    "You win some, you learn some.",
    "Brain cells: present. Coordination: pending.",
    "If effort were points, you'd be killing it.",
    "A little drizzle never hurt anyone.",
    "Your future self is already studying for this.",
    "Not a disaster. Just a very damp day.",
    "Today's lesson: confidence is not an answer.",
    "You were in the game the whole time. Mostly.",
    "There is potential in there. We can hear it knocking.",
    "Your brain is warming up. It'll be ready by tomorrow.",
    "A few bright spots in the fog. Check the breakdown.",
    "Tough questions today. (Yes, we are telling everyone that.)",
    "Time Warp took you to the wrong century. Happens.",
    "Not bad for someone who may have been multitasking.",
    "You've got the 'show up' part down. Now the 'be right' part.",
    "The sports round didn't know what hit it. Neither did you.",
    "Rain delay. Play resumes at midnight Eastern."
  ],
  mid: [
    "Perfectly respectable. The beige couch of scores.",
    "Middle of the pack, and proud of it.",
    "Not bad, not great, very you.",
    "You'd win at a pub quiz. A quiet one.",
    "Your brain showed up and did a decent job.",
    "The B+ of brain days.",
    "Just enough to feel smart, not enough to be insufferable.",
    "Strong in places. Mysterious in others.",
    "A balanced diet of right and wrong answers.",
    "The reliable middle child of the leaderboard.",
    "Good run. The great run is hiding in the next category.",
    "You know things. Not all the things. Some things.",
    "That is a score you can mention at dinner.",
    "Warm-up complete. Main event tomorrow.",
    "Respectable. Unmemorable. Come back and change that.",
    "Honest work.",
    "You carried the first half. The second half carried you.",
    "A few more right answers and we'd have to be nice to you.",
    "Neither confetti nor rain. Just a calm, well-lit room.",
    "Too good for rain, not good enough for confetti. Forecast: partly sunny.",
    "Your trivia style: steady, with occasional chaos.",
    "Solid. The leaderboard noticed.",
    "You're one lucky guess from a great day.",
    "Slightly above fine. Absolutely.",
    "That is a score with a lot of upside.",
    "Mid today, main character tomorrow.",
    "Not flashy. Not broken. Ship it."
  ],
  solid: [
    "Strong showing. Don't let it go to your head.",
    "Big brain energy, almost. Close enough to feel it.",
    "You're good. Annoyingly close to great.",
    "That is the sound of a brain doing its job.",
    "Smart. Smug-adjacent. We allow it.",
    "You've earned a mildly smug smile.",
    "Nice. The leaderboard felt that.",
    "Three-quarters genius, one-quarter lucky. Perfect ratio.",
    "Your friends are going to hear about this.",
    "Quietly impressive.",
    "A few more points and you'd be insufferable. Keep going.",
    "Sharp. Like a very well-organized pencil.",
    "You make this look suspiciously easy.",
    "Great run. The confetti is still warming up.",
    "A flex-worthy score. Light flex.",
    "You know your stuff, and it knows you back.",
    "Top-shelf trivia. Mid-shelf modesty.",
    "Strong in nearly every round. Rude, honestly.",
    "You'd make a great teammate on trivia night.",
    "Brain cells: busy. Results: tasty.",
    "That is the kind of run people screenshot.",
    "Don't look now, but you're good at this.",
    "A strong day. Tomorrow's Clash is nervous.",
    "Almost confetti. Almost. Next time.",
    "If trivia were a sport, you'd have a small endorsement deal.",
    "Walking encyclopedia, minus the dust.",
    "Solid work. A few points from the party."
  ],
  great: [
    "Big brain energy. Mildly annoying, honestly.",
    "Impressive. The other brains are taking notes.",
    "Did you study? You can tell us. We won't tell.",
    "Certified smarty-pants.",
    "That score has its own gravitational pull.",
    "The leaderboard just sat up straight.",
    "Your brain is showing off and we're here for it.",
    "Elite. Sharp. A little smug. Perfect.",
    "Somewhere, a trivia host is nervous.",
    "Confetti's on us. You earned every piece.",
    "That wasn't a Clash, that was a victory lap.",
    "Your brain deserves a trophy and a sandwich.",
    "Pub quiz teams would fight to have you.",
    "Did you just win trivia? Yes. Yes you did.",
    "Absolute weapon.",
    "A scoreboard-shaking performance.",
    "Genius-level. We checked twice.",
    "Cue the confetti cannons.",
    "Clean, confident, and slightly unfair.",
    "This is the version of you that goes in the group chat.",
    "Your brain just flexed. We all saw it.",
    "A day to remember. Or at least screenshot.",
    "Rare air up here. Enjoy the view.",
    "Brilliant. Now do it again tomorrow.",
    "You're making the rest of us look bad. We love it.",
    "Four-figure brain, five-star run.",
    "The globe, the timeline, the playbook. You handled them all."
  ],
  legend: [
    "Legend status unlocked.",
    "Is there anything you don't know?",
    "The questions never stood a chance.",
    "Hall of Fame material.",
    "That is not a score, that is a flex with a number.",
    "Absolutely unreal. Screenshot this.",
    "Genius isn't a strong enough word. Neither is 'sorcerer'.",
    "The leaderboard is bowing.",
    "You didn't play the Clash. You solved it.",
    "We're going to need to see your notes.",
    "A masterclass in being right.",
    "Bow before the brain.",
    "Even the confetti is impressed.",
    "Retire undefeated. Or come back tomorrow, we won't stop you.",
    "Your streak just got a hype man.",
    "The globe, the timeline, the sports. All yours.",
    "Plot twist: you are the main character.",
    "Tell no one. Actually, tell everyone.",
    "Trivia royalty. Long may you reign.",
    "That is what 'locked in' looks like.",
    "Your brain should be on a poster.",
    "So good it's a little suspicious. We love it.",
    "A few points from perfect and somehow still terrifying.",
    "Brain: 1. Daily Dose: 0.",
    "You made a hard day look like practice."
  ],
  perfect: [
    "Flawless. Are you cheating, or just insufferable?",
    "Perfect score. We're calling your mom to brag.",
    "5,000. Go outside, you've earned it.",
    "Zero mistakes. Zero notes. Zero chill.",
    "A perfect Clash. Frame it.",
    "Perfection. Screenshot it before it fades.",
    "You just beat the game. See you tomorrow, champion.",
    "Every point, every round. Absolutely unhinged."
  ],
};
const ROAST_TEMPLATES = [
  "Your {best} was elite. Your {worst}? A creative interpretation.",
  "{best} carried you. {worst} dragged you. Balanced, really.",
  "You crushed {best}. {worst} is still crying in the corner.",
  "{worst} humbled you today. {best} says you'll be fine.",
  "If this were only {best}, you'd be on the podium.",
  "{score} points and a {streak}-day streak. That is a habit now.",
  "Day {streak}: {best} remembers you. {worst} does not.",
  "Better than {pct}% today. The rest say hi."
];
function roastContext(tot) {
  const scores = (session && session.scores) || [];
  let bestI = 0, worstI = 0;
  scores.forEach((x, i) => { if (x > (scores[bestI] || 0)) bestI = i; if (x < (scores[worstI] || Infinity)) worstI = i; });
  const cats = (session && typeof catsFor === "function") ? catsFor(session.key) : CATS;
  const st = store.get("dg-stats", { streak: 0 }) || { streak: 0 };
  return {
    best: cats[bestI] && cats[bestI].name, worst: cats[worstI] && cats[worstI].name,
    unique: scores.length >= 2 && bestI !== worstI,
    score: fmt(tot), streak: st.streak || 0,
    pct: (session && !session.practice && topPctNow != null) ? topPctNow : null
  };
}
function fillTemplate(s, ctx) {
  return s.replace(/\{best\}/g, ctx.best || "").replace(/\{worst\}/g, ctx.worst || "").replace(/\{score\}/g, ctx.score || "").replace(/\{streak\}/g, String(ctx.streak)).replace(/\{pct\}/g, String(ctx.pct));
}
function templateReady(s, ctx) {
  if (s.indexOf("{pct}") >= 0 && ctx.pct == null) return false;
  if (s.indexOf("{streak}") >= 0 && (!(ctx.streak >= 2) || (session && session.practice))) return false;
  if ((s.indexOf("{best}") >= 0 || s.indexOf("{worst}") >= 0) && !ctx.unique) return false;
  return true;
}
function snarkLine(tot) {
  const band = scoreBand(tot);
  const lines = (ROAST_BANK[band] || ROAST_BANK.mid);
  const ctx = roastContext(tot);
  const ny = window.BCNewYear && BCNewYear.on && BCNewYear.pool ? BCNewYear.pool(band, ctx, !!(session && session.practice)) : null; // New Year theme lines, already localized
  const xm = ny || (window.BCXmas && BCXmas.on && BCXmas.pool ? BCXmas.pool(band, ctx, !!(session && session.practice)) : null); // holiday theme lines, already localized
  const pool = xm || lines.map((text, i) => ({ id: band + ":" + i, en: text }));
  if (!xm && band !== "zero" && band !== "perfect") {
    ROAST_TEMPLATES.forEach((text, i) => { if (templateReady(text, ctx)) pool.push({ id: "tpl:" + i, en: text, tpl: true }); });
  }
  let recent = [];
  try { recent = store.get("dg-roast-picks", []) || []; } catch (e) { recent = []; }
  if (!Array.isArray(recent)) recent = [];
  const fresh = pool.filter(p => recent.indexOf(p.id) < 0);
  const use = fresh.length ? fresh : pool;
  let pick = null;
  try { if (use.length) pick = use[Math.floor(Math.random() * use.length)]; } catch (e) { pick = null; }
  if (!pick) pick = { id: band + ":day", en: lines[(((session && session.day) || 0) % lines.length + lines.length) % lines.length] };
  try { if (!(streakEvent && streakEvent.preview)) store.set("dg-roast-picks", recent.concat(pick.id).slice(-7)); } catch (e) {}
  return pick.tpl ? fillTemplate(tr(pick.en), ctx) : tr(pick.en);
}
function yesterdayDelta(tot) {
  if (!session || session.practice || !session.key) return null;
  try {
    const y = keyOf(dayOfKey(session.key) - 1);
    const prev = store.get("dg-" + y);
    if (!prev || !Array.isArray(prev.scores) || !prev.scores.length) return null;
    const d = Math.round(tot - prev.scores.reduce((a, b) => a + b, 0));
    if (d === 0) return tr("Same as yesterday");
    if (d > 0) return tr("+{0} vs yesterday", fmt(d));
    return tr("{0} vs yesterday", fmt(d));
  } catch (e) { return null; }
}
function weatherWord(kind) {
  if (kind === "rain") return tr("Stormy day");
  if (kind === "breeze") return tr("Breeze and tumbleweeds");
  return null;
}
function playResultsMoment(scoreEl, quipEl, tot, host, card) {
  const kind = (dgFx && dgFx.kind) || runFxKind(tot);
  const band = scoreBand(tot);
  const instantFx = !!(dgFx && dgFx.immediate);
  dgFx = null;
  if (card && card.setAttribute) { card.setAttribute("data-fx", kind); card.setAttribute("data-fx-tier", band); }
  if (host && host !== card && host.setAttribute) host.setAttribute("data-fx", kind);
  if (kind === "finale" && scoreEl && scoreEl.classList) scoreEl.classList.add("fx-gold-score");
  const reveal = () => {
    if (quipEl) {
      quipEl.style.opacity = "";
      quipEl.style.visibility = "";
      if (quipEl.removeAttribute) quipEl.removeAttribute("aria-hidden");
      quipEl.classList.add("quip-in");
    }
    if (prefersReduce() && card) {
      const w = weatherWord(kind);
      if (w && !card.querySelector(".fx-weather")) {
        const p = h("p", { class: "fx-weather" }, w);
        card.append(p);
      }
    }
    if (band === "mid" && quipEl && quipEl.parentNode) {
      const d = yesterdayDelta(tot);
      if (d) quipEl.parentNode.insertBefore(h("p", { class: "quip-delta" }, d), quipEl.nextSibling);
    }
  };
  const goFx = () => endFx(tot, host, card);
  if (instantFx || window.BC_NO_BOOT) { if (scoreEl) countUp(scoreEl, tot, 0); reveal(); goFx(); return; }
  if (prefersReduce()) { if (scoreEl) countUp(scoreEl, tot, 0); reveal(); goFx(); return; }
  if (quipEl) { quipEl.style.opacity = "0"; if (quipEl.setAttribute) quipEl.setAttribute("aria-hidden", "true"); }
  countUp(scoreEl, tot, COUNT_MS, () => { fxTimeout(reveal, BEAT_MS); fxTimeout(goFx, BEAT_MS + LINE_MS); });
}

// Category-level quips (per 1,000-point category): roast low, praise high. Stable per day + category.
const CAT_QUIP = {
  top: ["Showing off now, are we?", tr("Clean sweep. Rude, honestly."), "That category never stood a chance."],
  good: ["Nicely done. Keep that energy.", tr("Solid. Your brain is warmed up."), "Respectable work. Carry on."],
  mid: ["Middle of the pack. Very… balanced.", tr("Half right, half vibes."), "Could be worse. Could be better."],
  low: ["Oof. Shake it off.", tr("That one bit back."), "Let's pretend that didn't happen."],
  zero: ["A goose egg. Bold.", tr("Zero. Next category, quickly."), "Nothing? The next one's yours."]
};
function catQuip(score, cat) {
  const s = scaledThousand(score, catCapFor(session && session.key, cat));
  const band = s >= 900 ? "top" : s >= 650 ? "good" : s >= 350 ? "mid" : s > 0 ? "low" : "zero";
  const l = CAT_QUIP[band], k = (session ? session.day : 0) * 7 + (cat || 0);
  if (window.BCNewYear && BCNewYear.on && BCNewYear.catQuip) return BCNewYear.catQuip(band, k); // New Year theme lines, only while that theme is on
  if (window.BCXmas && BCXmas.on && BCXmas.catQuip) return BCXmas.catQuip(band, k); // holiday theme (xmas.js): Christmas lines, only while the theme is on
  return tr(l[((k % l.length) + l.length) % l.length]);
}
function resultsPopup() {
  if ($(".result-modal")) return;
  countStats();
  const tot = session.scores.reduce((a, b) => a + b, 0);
  const num = h("b", { class: "result-modal__score", "data-score": String(tot) }, fmt(tot));
  const close = () => { m.remove(); document.removeEventListener("keydown", esc); closeResultsPopup = () => { $(".result-modal")?.remove(); }; };
  closeResultsPopup = close;
  const esc = e => { if (e.key === "Escape") close(); };
  const shareBtn = h("button", { class: "btn primary big result-modal__share", "data-action": "share-results", onclick: () => doShare(shareBtn) }, tr("📤 Share result"));
  const streak = streakBlock("popup");
  const m = h("div", { class: "result-modal", role: "dialog", "aria-modal": "true", "aria-label": tr("Clash complete") },
    h("div", { class: "result-modal__card" },
      h("small", { class: "result-modal__kicker" }, session.practice && !(streakEvent && streakEvent.preview) ? tr("Practice complete") : tr("Clash complete!")),
      num, h("small", { class: "result-modal__of" }, "/ " + dayTotalLabel(session.key)),
      h("p", { class: "result-modal__quip" }, snarkLine(tot)),
      h("div", { class: "result-modal__blocks" }, session.scores.map((x, i) => h("span", {}, blocks(x, catCapFor(session.key, i))))),
      streak,
      shareBtn,
      recapButton("results"),
      h("button", { class: "btn result-modal__full", "data-action": "see-results", onclick: () => { close(); results(); } }, tr("See results"))));
  document.addEventListener("keydown", esc);
  document.body.append(m);
  if (streak) startNextClash();
  loadTopPercent();
  clearRunFx();
  playResultsMoment(num, m.querySelector(".result-modal__quip"), tot, m, m.querySelector(".result-modal__card"));
}
function results() {
  if (gateEnd(results)) return;
  try { if (window.DailyBoard && !session.practice) { fieldCatchUp(); DailyBoard.retryFinish(session); } } catch (e) {}
  const tot = session.scores.reduce((a, b) => a + b, 0);
  clearScreenTimers(); onKey = null;
  $(".result-modal")?.remove();
  countStats();
  document.body.classList.remove("in-game");
  app.classList.remove("enter");
  app.innerHTML = ""; window.scrollTo(0, 0);
  loadTopPercent(refreshShareUi);
  const share = shareParts();
  const streak = streakBlock("results");
  const chal = challengeResults();
  app.append(
    h("div", { class: "hero small" }, h("div", { class: "logo" }, "DAILY", h("span", {}, "DOSE")), h("p", { class: "tag" }, session.practice && !(streakEvent && streakEvent.preview) ? tr("Practice run complete") : tr("Today's Clash complete"))),
    chal ? chal.card : h("div", { class: "final" }, h("small", {}, tr("Final score")), h("b", { id: "finalnum", "data-score": String(tot) }, fmt(tot)), h("small", {}, "/ " + dayTotalLabel(session.key)), h("p", { class: "quip" }, snarkLine(tot)), betterBadge(), streak),
    chal && streak ? streak : "",
    slot5SplitLine() ? h("p", { class: "muted center tf-split", "data-slot5-split": "1" }, tr("Think Fast") + ": " + slot5SplitLine()) : "",
    // Share sits right under the score, above the leaderboard and graphs. With an active challenge the head-to-head
    // table and Send it back take its place.
    ...(chal ? chal.rest : [
      h("div", { class: "row share-row", "data-share-row": "1" },
        h("button", { class: "btn primary ch-challenge", type: "button", "data-action": "share-results", onclick: e => doShare(e.currentTarget) }, tr("Challenge a friend")),
        h("a", { class: "btn ch-sec", "data-action": "share-x", href: xIntentUrl(share), target: "_blank", rel: "noopener", onclick: e => postToX(e) }, tr("Post to X")),
        h("button", { class: "btn ch-sec", type: "button", "data-action": "share-copy", onclick: e => copyShare(e.currentTarget) }, tr("Copy"))),
      recapButton("results") || "",
      h("div", { class: "share-card ch-msg ch-card" },
        h("div", { class: "ch-kicker" }, h("span", {}, tr("Message preview")), h("span", {}, tr("What your friend gets"))),
        h("pre", { class: "share ch-bubble" }, share.full))]),
    ((!session.practice && window.DailyBoard && DailyBoard.nameBar) ? DailyBoard.nameBar({ placement: "results", refresh: results, session: session }) : "") || "", // "" not null: append(null) renders the text "null" (practice runs, and nameBar itself returns null when there is no name bar to show)
    bcGraphs(),
    h("div", { class: "row center" },
      h("button", { class: "btn", onclick: home }, tr("Home"))));
  app.append(statBoxes());
  watchTop5();
  syncTop5();
  clearRunFx();
  if (streak) startNextClash();
  playResultsMoment($("#finalnum"), chal ? null : app.querySelector(".final .quip"), tot, null, chal ? chal.card : $(".final"));
}

document.addEventListener("click", e => { if (e.target.closest(".brand")) { if (!session || session.inProgress == null || confirm(tr("Leave this game? Progress in the current category is lost."))) home(); } });
try {
  if (window.AnswerReview) AnswerReview.bind({
    tr: tr,
    cats: key => catsFor(key).map(c => c.name),
    set: key => getDailySet(key),
    showMap: (mapEl, target, guess) => {
      const api = window.d3 && window.d3.geoOrthographic && window.topojson && window.WORLD_ATLAS_110M ? globeMap(mapEl, function () {}) : svgMap(mapEl, function () {});
      if (api && api.reveal) api.reveal(target, guess || null);
    }
  });
} catch (e) {}

// ---------- fit-one-screen ----------
// Game screens are a full-height flex column (CSS). Older Safari without svh/dvh gets --vh from visualViewport.
const vv = window.visualViewport;
if (!(window.CSS && CSS.supports && (CSS.supports("height", "100svh") || CSS.supports("height", "100dvh")))) {
  document.documentElement.classList.add("vh-js");
  const setVh = () => document.documentElement.style.setProperty("--vh", ((vv ? vv.height : innerHeight) / 100) + "px");
  setVh(); (vv || window).addEventListener("resize", setVh); addEventListener("orientationchange", setVh);
}
// Last resort if a screen is still taller than the viewport: shrink (CSS zoom) the content blocks — never the globe,
// whose canvas flexes to the remaining space instead — so the page never scrolls and the action button stays visible.
let fitQueued = false;
function scheduleFit() { if (!fitQueued) { fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitScreen(); }); } }
function fitScreen() {
  const body = $(".game-body");
  if (!body || !document.body.classList.contains("in-game") || document.body.classList.contains("is-dragging")) return;
  // MVP clue screen manages its own layout (compact clue chips + visual viewport). The generic zoom / scrollIntoView pass
  // is what zoomed the clues and scrolled the header and timer away when the keyboard opened or a clue was added.
  if (body.classList.contains("rv-live")) { body.querySelectorAll("[data-fitz]").forEach(k => { k.style.zoom = ""; delete k.dataset.fitz; }); return; }
  // How to play cards keep the larger type. If the card is taller than the screen, scroll it and keep Start visible.
  if (body.querySelector(".howto-card, .mm-directions, .si-directions, .rb-howto") || body.classList.contains("cg-howto") || body.classList.contains("si-howto")) {
    body.querySelectorAll("[data-fitz]").forEach(k => { k.style.zoom = ""; delete k.dataset.fitz; });
    body.classList.add("fit-scroll");
    return;
  }
  // 375x667 order results only. Time Warp ordering keeps the fit pass, same as main, so all five cards stay tappable.
  if (innerWidth === 375 && innerHeight === 667 && body.querySelector(":scope > .order-reveal")) {
    body.querySelectorAll("[data-fitz]").forEach(k => { k.style.zoom = ""; delete k.dataset.fitz; });
    body.classList.remove("fit-scroll");
    body.classList.add("page-scroll");
    return;
  }
  // nov2a: keyboard open (typed answer focused, or visual viewport much shorter than the layout viewport) -> never refit/shrink;
  // keep the current zoom and let the card scroll instead, so the prompt stays readable.
  const ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && body.contains(ae);
  if (typing || (vv && vv.height < innerHeight * 0.8)) {
    body.classList.add("fit-scroll");
    // shrink the diagram/art (never the prompt) so Lock in stays above the keyboard
    const act = body.querySelector("form.answer .btn"), art = body.querySelector(":scope > .tf-svg, :scope > .sports-art, :scope > figure, :scope > img");
    if (act && art) {
      const ex = Math.ceil(act.getBoundingClientRect().bottom - (vv ? vv.height + vv.offsetTop : innerHeight) + 4);
      if (ex > 0) { const ah = art.getBoundingClientRect().height; art.style.maxHeight = art.style.height = Math.max(40, ah - ex) + "px"; art.dataset.kbfit = ""; }
    }
    if (act && typing) requestAnimationFrame(() => { const r = act.getBoundingClientRect(); if (r.bottom > (vv ? vv.height : innerHeight)) { act.scrollIntoView({ block: "end" }); const pr = body.querySelector(".prompt"), bt = body.getBoundingClientRect().top; if (pr && pr.getBoundingClientRect().top < bt) body.scrollTop -= Math.min(bt - pr.getBoundingClientRect().top + 2, Math.max(0, (vv ? vv.height : innerHeight) - act.getBoundingClientRect().bottom)); } });
    return;
  }
  body.querySelectorAll("[data-kbfit]").forEach(a => { a.style.maxHeight = a.style.height = ""; delete a.dataset.kbfit; });
  const twDone = body.classList.contains("tw-done");
  const kids = [...body.children].filter(k => !k.classList.contains("lmap") && !k.classList.contains("rt-arena") && !k.classList.contains("cs-play") && !k.classList.contains("tf-svg") && !k.classList.contains("action-bar") && !k.classList.contains("order-wrap") && !k.classList.contains("match-board") && !k.classList.contains("bracket-opts") && !k.classList.contains("review") && !k.classList.contains("pair-cards") && !k.classList.contains("slider-range") && !k.classList.contains("slider-type-row") && !k.classList.contains("reveal-clues") && !k.matches(".btn.big") && !k.matches("form.answer") && !k.querySelector(".lmap") && !(twDone && k.classList.contains("cat-score")));
  kids.forEach(k => { k.style.zoom = ""; delete k.dataset.fitz; });
  body.classList.toggle("fit-scroll", innerWidth >= 1000); // wide desktop: scroll the card rather than zoom text to unreadable
  // nov2a: prompt text must stay >= 16px after zoom; if that still overflows, the card scrolls (fit-scroll) instead.
  // Time Warp results may shrink the timeline so the score card clears the pinned Next button.
  const pr = body.querySelector(".prompt"), pfs = pr ? parseFloat(getComputedStyle(pr).fontSize) || 16 : 16;
  const zFloor = twDone ? 0.55 : Math.max(innerWidth >= 1000 ? 0.85 : 0.45, Math.min(1, 16.2 / pfs));
  for (let i = 0; i < 6; i++) {
    const over = document.scrollingElement.scrollHeight - innerHeight, bodyOver = body.scrollHeight - body.clientHeight;
    // body is overflow:hidden, so also check that the last action button really ends inside the viewport (sub-pixel rounding)
    const act = [...document.querySelectorAll("#app .action-bar .btn, #app .game-body > .btn.big")].pop();
    const btnOver = act ? Math.ceil(act.getBoundingClientRect().bottom - (vv ? vv.height : innerHeight)) : 0;
    let cover = 0;
    if (twDone) {
      const card = body.querySelector(".cat-score");
      const next = body.querySelector(":scope > .btn.primary.big");
      if (card && next) cover = Math.ceil(card.getBoundingClientRect().bottom - (next.getBoundingClientRect().top - 12));
    }
    const excess = Math.max(over, bodyOver, btnOver, cover);
    if (excess <= 0) break;
    const cur = parseFloat(kids[0]?.style.zoom || 1);
    const h = kids.reduce((a, k) => a + k.getBoundingClientRect().height, 0);
    if (!h) break;
    const z = Math.max(zFloor, cur * (h - excess - 2) / h); // never shrink prompt below 16px; card scrolls instead
    if (z >= cur - 0.005) { body.classList.add("fit-scroll"); break; }
    kids.forEach(k => { k.style.zoom = z.toFixed(3); k.dataset.fitz = ""; });
  }
}
new MutationObserver(m => { if (document.body.classList.contains("is-dragging")) return; if (m.some(r => !(r.target.closest && r.target.closest(".timer, .runtotal, .cat-score b")))) scheduleFit(); }).observe(document.getElementById("app"), { childList: true, subtree: true });
(vv || window).addEventListener("resize", scheduleFit);
// nov2es2: real keyboards don't always fire window resize, and a page can load already short -> also refit (and scroll
// Lock in into view) on visualViewport resize, window resize and focus of a typed input, plus once more after layout settles.
if (vv) addEventListener("resize", scheduleFit);
document.addEventListener("focusin", e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.closest(".game-body")) { scheduleFit(); setTimeout(scheduleFit, 350); } });
syncClock();
// ---- Admin preview hooks (admin.html). Inert on normal visits. ----
// ?preview=YYYY-MM-DD plays that day's real set as a practice run: save() and countStats()
// skip practice sessions, so daily progress, stats and streaks are never touched.
window.BCDaily = Object.freeze({ getDailySet, keyOf, dayOfKey, todayKey: () => keyOf(zoneDay(now())), gameNumber, wordGames: WORD_GAMES.map(w => ({ ...w })) });
const PREVIEW_KEY = (location.search.match(/[?&]preview=(\d{4}-\d{2}-\d{2})\b/) || [])[1];
const DEMO_PREVIEW = /[?&]preview=demo\b/.test(location.search);
const SLOT_PREVIEW = /[?&]preview=slots\b/.test(location.search);
const FORMAT_PREVIEW = /[?&]preview=formats\b/.test(location.search);
if (window.BC_NO_BOOT) { /* admin.html: content lookups only */ }
else if (FORMAT_PREVIEW) {
  const shot = (location.search.match(/[?&]shot=(world2|history5|mvp|intro-world|intro-history|intro-mvp)\b/) || [])[1] || "world2";
  const demo = window.FORMAT_DEMO || {};
  session = newSession(true);
  session.key = "demo";
  session.day = dayOfKey("2026-11-25");
  session.scores = shot === "history5" || shot === "intro-history" ? [0] : shot === "mvp" || shot === "intro-mvp" ? [0, 0] : [];
  session.inProgress = session.scores.length;
  session.partial = 0;
  session.partialCat = session.inProgress;
  session.set = Object.assign({}, session.set, {
    worldRush: demo.world || { pins: [] },
    history: demo.history || {},
    sports: demo.mvp || []
  });
  document.title = "Format preview — Daily Dose";
  if (shot === "intro-world") catIntro(0, worldRush);
  else if (shot === "intro-history") catIntro(1, history);
  else if (shot === "intro-mvp") catIntro(2, sports);
  else if (shot === "history5") history();
  else if (shot === "mvp") sports();
  else worldRush();
} else if (SLOT_PREVIEW) {
  session = newSession(true); session.key = "demo"; session.day = dayOfKey(LAUNCH_DATE); session.scores = [];
  document.title = "Slot demo — Daily Dose"; runSlotDemo();
} else if (DEMO_PREVIEW) {
  session = newSession(true); session.key = "demo"; session.day = dayOfKey(LAUNCH_DATE); session.scores = [];
  document.title = "Type demo — Daily Dose"; runTypeDemo();
} else if (PREVIEW_KEY && !isNaN(dayOfKey(PREVIEW_KEY))) {
  session = newSession(true); session.key = PREVIEW_KEY; session.day = dayOfKey(PREVIEW_KEY); session.set = getDailySet(PREVIEW_KEY); session.recapMode = "preview";
  // Preview-only: ?only=slot5 opens Brain Teaser (Path Recall / Track the Dot) and skips slots 1-4.
  // ?only=slot3 opens MVP only; ?only=slot4 opens Word Nerd only. Still a practice run; save() and the
  // board never write. Inert without ?preview=YYYY-MM-DD.
  const onlySlot = (location.search.match(/[?&]only=slot([1-5])\b/) || [])[1];
  if (/[?&]only=slot5\b/.test(location.search)) session.scores = [0, 0, 0, 0];
  else if (onlySlot) session.scores = Array.from({ length: Number(onlySlot) - 1 }, () => 0);
  if (onlySlot) session.previewOnly = Number(onlySlot);
  document.title = "Preview " + PREVIEW_KEY + " — Daily Dose"; window.BCPreview = Object.freeze({ key: PREVIEW_KEY, cat: () => session.scores.length });
  // Preview-only: ?streak=N paints the flame, a milestone when N is one, and the Next Clash countdown
  // on the results page. Inert without ?preview=YYYY-MM-DD. Does not read or write dg-stats or dg-streak-ms.
  const streakPreview = (location.search.match(/[?&]streak=(\d{1,3})\b/) || [])[1];
  if (streakPreview && !onlySlot) {
    const n = Math.max(1, Math.min(999, parseInt(streakPreview, 10) || 0));
    session.scores = [800, 720, 640, 700, 680];
    session.counted = true;
    const ms = STREAK_MILESTONES.includes(n) ? n : 0;
    streakEvent = { key: session.key, n: n, milestone: ms, pending: !!ms, preview: true };
    results();
  } else if (window.AnswerReview && AnswerReview.wantsUrl() && AnswerReview.canOpen(PREVIEW_KEY, "preview")) {
    try {
      const log = AnswerReview.load(PREVIEW_KEY, "preview");
      if (log && Array.isArray(log.scores) && log.scores.length) { session.scores = log.scores.slice(); session.details = (log.details || []).slice(); }
    } catch (e) {}
    AnswerReview.open({ key: PREVIEW_KEY, mode: "preview", onBlocked: () => runNext(), onBack: () => results() });
  } else runNext();
} else home();
if (!window.BC_NO_BOOT && !PREVIEW_KEY && window.AnswerReview && AnswerReview.wantsUrl()) {
  try {
    if (AnswerReview.canOpen(todayKey(), "daily")) { session = newSession(false); openGameRecap("home"); }
  } catch (e) {}
}
// Phase 0: pick up a ?c= challenge. Never blocks or throws; home repaints the banner when it arrives.
if (!window.BC_NO_BOOT && !PREVIEW_KEY && !FORMAT_PREVIEW && !SLOT_PREVIEW && !DEMO_PREVIEW) {
  try {
    const C = SOC(), tk = todayKey();
    if (C) C.load(tk).then(c => { if (c) paintChallengeBanner(); }, () => {});
  } catch (e) {}
}
// Dev/test only (inert unless the URL has ?dgtest): jump straight to a category / word-game format for layout tests.
if (/[?&]dgtest\b/.test(location.search)) var DGTest = window.DGTest = Object.freeze({
  // Day args accept a date key "2026-11-01", an epoch day number, or "today"; all resolve via getDailySet(key)
  // (same path as live play). Numbers < 1000 are offsets from LAUNCH_DATE (jump(4, null, 9) = Nov 1).
  _key(x) { if (x == null || x === "today") return todayKey(); if (typeof x === "string") return x; return keyOf(x < 1000 ? dayOfKey(LAUNCH_DATE) + x : x); },
  at(key, cat) { const k = DGTest._key(key); session = newSession(true); session.key = k; session.day = dayOfKey(k); session.set = getDailySet(k);
    session.scores = Array.from({ length: cat || 0 }, () => 0); runNext(); },
  jump(cat, wg, day) {
    let k = DGTest._key(day);
    if (wg && typeof wg === "string" && !/^\d{4}-/.test(wg)) { let d = dayOfKey(k); const e = d + 400; while (d < e && getDailySet(keyOf(d)).wordGame.id !== wg) d++; k = keyOf(d); }
    else if (wg != null) k = DGTest._key(wg);
    DGTest.at(k, cat);
  },
  thinkFast(day) { if (Array.isArray(day)) { session = newSession(true); session.set = { ...session.set, thinkFast: day }; session.scores = [0, 0, 0, 0]; return runNext(); } DGTest.at(day, 4); },
  cap(key, index) { return catCapFor(key, index); },
  runFx(total, key) { return runFxKind(total, key); },
  scoreBand(total, key) { return scoreBand(total, key); },
  roastLine(total) { return snarkLine(total); },
  roastBank: ROAST_BANK,
  sectionFx(score, cap) { return categoryFxKind(score, cap); },
  sectionFxThresholds: { rainBelow: SECTION_FX_RAIN_BELOW, sparkleAt: SECTION_FX_SPARKLE_AT },

  categoryCard(score, detail) {
    session = { key: "2026-11-26", practice: true, counted: true, scores: [700, 1000], details: ["304/396", "1000"], day: dayOfKey("2026-11-26") };
    session.set = getDailySet(session.key);
    session.inProgress = 2;
    session.partial = 0;
    const body = screen("🏆 " + tr("Spotlight"), tr("Question 3 of 3"));
    catDone(body, score, detail || "250/350/400");
    return session.scores[session.scores.length - 1];
  },
  grade(score, key, index) {
    const cap = catCapFor(key, index);
    const s = scaledThousand(score, cap);
    const day = s / 1000 * 5000;
    return {
      cap: cap,
      quip: s >= 900 ? "top" : s >= 650 ? "good" : s >= 350 ? "mid" : s > 0 ? "low" : "zero",
      block: s >= 900 ? "🟩" : s >= 600 ? "🟨" : s >= 300 ? "🟧" : "🟥",
      fx: categoryFxKind(score, cap)
    };
  },
  sports(i) { session = newSession(true); session.set = { ...session.set, sports: C.sports[i] }; session.scores = [0, 0]; runNext(); },
  sportsSet(day) { if (Array.isArray(day) || (day && typeof day === "object")) { session = newSession(true); session.set = { ...session.set, sports: day }; session.scores = [0, 0]; return runNext(); } DGTest.at(day, 2); },
  state() { return session; },
  popup(sc) { session = newSession(true); session.scores = sc || [400, 300, 250, 500, 600]; results(); resultsPopup(); },
  // Read-only results hooks. counted is set first so countStats does not write dg-stats or the day record.
  _view(key, scores, opts) {
    opts = opts || {};
    const k = typeof key === "string" ? key : DGTest._key(key);
    // Preview and explicit practice never post. counted stays true unless a dgtest caller passes {count:true},
    // which runs countStats (dg-stats only). A dated preview still forces practice, so that path cannot write.
    const practice = opts.practice === true || (opts.practice !== false && !!PREVIEW_KEY);
    session = { key: k, practice: practice, counted: opts.count !== true, scores: Array.isArray(scores) ? scores.slice() : [], details: Array.isArray(opts.details) ? opts.details.slice() : [] };
    topPctNow = opts.topPct == null ? null : opts.topPct; topPctKey = k;
    session.day = dayOfKey(k); session.set = getDailySet(k);
    dgFx = opts.fx ? { kind: String(opts.fx), immediate: opts.immediate !== false } : null;
  },
  openResults(key, scores, opts) { DGTest._view(key, scores, opts); results(); },
  completionPopup(key, scores, opts) { DGTest._view(key, scores, opts); resultsPopup(); },
  wordGames: () => [...new Set(Array.from({ length: 60 }, (_, d) => getDailySet(keyOf(d)).wordGame.id))]
});
})();
