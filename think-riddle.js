/* Think Fast riddle days (slot 5 = ONE riddle, then ONE interactive game).

   The slot stays worth 1,000 points and the day stays 5,000. A riddle day is switched on by one entry in
   window.THINK_RIDDLES (content.js), keyed by the day:

     window.THINK_RIDDLES["2026-12-09"] = { pts: 250, q, answers: [...], aliases: [...], explain };

   `pts` is the riddle's share of the slot. The interactive game gets the rest (1,000 - pts), so the default
   split is riddle 250 + game 750. Change the split for a day by changing `pts` in that one entry; nothing
   else needs to move. Spanish text lives in window.THINK_RIDDLES_ES (content.es.js), same key, and any field
   it leaves out falls back to English.

   A day with no entry is untouched: its slot 5 is the game alone, worth 1,000 (old days stay as they were).
   Saved results are never rescored: a stored slot-5 score is just the number that was saved.

   The slot score is the plain sum (riddle + game), an integer 0-1,000, so the five-score payload the
   leaderboard and field compare already accept (0-1,000 each) needs no change. */
(function (root) {
  "use strict";
  const CAP = 1000;           // the slot, riddle + game
  const DEFAULT_PTS = 250;    // riddle share when an entry does not name one
  const MIN_PTS = 50;         // a riddle is never worth less than this ...
  const MAX_PTS = 500;        // ... or more than this, so the interactive game stays the main event
  const SECS = 45;            // same clock as every other Think Fast text question (THINK_SECS in app.js)

  function table() { return (root && root.THINK_RIDDLES) || {}; }
  function tableEs() { return (root && root.THINK_RIDDLES_ES) || {}; }
  // Current-format fallback (fallback-day.js): a date with no THINK_RIDDLES entry gets a reserve / reused entry. Null before 2026-12-16 and on pinned dates.
  function fb(key) { const f = root && root.FallbackDay; return f && typeof f.think === "function" ? f.think(key) : null; }
  function draftDec21On(key) {
    if (key !== "2026-12-21" || !root || !root.DRAFT_DEC21) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-21\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec22On(key) {
    if (key !== "2026-12-22" || !root || !root.DRAFT_DEC22) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-22\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec23On(key) {
    if (key !== "2026-12-23" || !root || !root.DRAFT_DEC23) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-23\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec24On(key) {
    if (key !== "2026-12-24" || !root || !root.DRAFT_DEC24) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-24\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec25On(key) {
    if (key !== "2026-12-25" || !root || !root.DRAFT_DEC25) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-25\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec26On(key) {
    if (key !== "2026-12-26" || !root || !root.DRAFT_DEC26) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-26\b/.test(search) || /admin\.html$/i.test(path);
  }
  function draftDec27On(key) {
    if (key !== "2026-12-27" || !root || !root.DRAFT_DEC27) return false;
    const loc = root.location || {};
    const search = loc.search || "";
    const path = loc.pathname || "";
    return /[?&]preview=2026-12-27\b/.test(search) || /admin\.html$/i.test(path);
  }
  function esOf(key) {
    if (key === "2026-12-24" || key === "2026-12-26" || key === "2026-12-27" || key === "2026-12-28" || key === "2026-12-29" || key === "2026-12-30" || key === "2026-12-31" || key === "2027-01-01" || key === "2027-01-02") return {};
    if (draftDec21On(key) && root.DRAFT_DEC21.thinkEs) return root.DRAFT_DEC21.thinkEs;
    if (draftDec22On(key) && root.DRAFT_DEC22.thinkEs) return root.DRAFT_DEC22.thinkEs;
    if (draftDec23On(key) && root.DRAFT_DEC23.thinkEs) return root.DRAFT_DEC23.thinkEs;
    if (draftDec25On(key) && root.DRAFT_DEC25.thinkEs) return root.DRAFT_DEC25.thinkEs;
    if (draftDec26On(key) && root.DRAFT_DEC26.thinkEs) return root.DRAFT_DEC26.thinkEs;
    if (draftDec27On(key) && root.DRAFT_DEC27.thinkEs) return root.DRAFT_DEC27.thinkEs;
    const f = root && root.FallbackDay; return tableEs()[key] || (f && typeof f.thinkEs === "function" ? f.thinkEs(key) : null) || {};
  }
  // Part-1 types a Think Fast day can open with (later days can rotate these):
  //   "riddle" (typed answer, all-or-nothing), "sequence" (Dec 11: a number sequence, type the next number, exact match),
  //   "illusion" (not built yet), "guesstimate" (number, closeness scoring).
  const PART_TYPES = ["riddle", "sequence", "illusion", "guesstimate"];
  function partTypeOf(e) {
    const p = e && typeof e.part === "string" ? e.part : "riddle";
    return PART_TYPES.indexOf(p) >= 0 ? p : "riddle";
  }
  function entry(key) {
    // Thursday 2026-12-24 is Memory Match alone. Friday 2026-12-25 is Path Recall alone. Saturday 2026-12-26 is Reaction Tap alone.
    // Sunday 2026-12-27 is Memory Match alone. Monday 2026-12-28 is Slice It alone.
    // Tuesday 2026-12-29 is City Street alone. Wednesday 2026-12-30 is Rule Breaker alone.
    // Thursday 2026-12-31 is Memory Match alone. Friday 2027-01-01 is Path Recall alone.
    // Saturday 2027-01-02 is Reaction Tap alone.
    // Live, preview, and admin all return null so the fallback riddle cannot appear.
    if (key === "2026-12-24" || key === "2026-12-25" || key === "2026-12-26" || key === "2026-12-27" || key === "2026-12-28" || key === "2026-12-29" || key === "2026-12-30" || key === "2026-12-31" || key === "2027-01-01" || key === "2027-01-02") return null;
    const e = key ? ((draftDec21On(key) && root.DRAFT_DEC21.think) || (draftDec22On(key) && root.DRAFT_DEC22.think) || (draftDec23On(key) && root.DRAFT_DEC23.think) || (draftDec25On(key) && root.DRAFT_DEC25.think) || table()[key] || fb(key)) : null;
    if (!e || typeof e !== "object" || typeof e.q !== "string") return null;
    if (partTypeOf(e) === "guesstimate") return Number.isFinite(Number(e.answer)) && Number(e.answer) !== 0 ? e : null;
    if (partTypeOf(e) === "sequence" && !(Array.isArray(e.seq) && e.seq.length >= 3 && e.seq.every(n => Number.isFinite(Number(n))))) return null;
    return Array.isArray(e.answers) && e.answers.length ? e : null;
  }
  function partType(key) { const e = entry(key); return e ? partTypeOf(e) : null; }
  // Number sequence for the day in `lang` (Dec 11): the numbers shown, then the player types the next one. Exact match,
  // 250 or 0 like a riddle. Spanish fields (q, aliases, explain) fall back to English one by one.
  function seqFor(key, lang) {
    const e = entry(key);
    if (!e || partTypeOf(e) !== "sequence") return null;
    const es = lang === "es" ? esOf(key) : {};
    const pick = f => (es[f] != null && (!Array.isArray(es[f]) || es[f].length) && es[f] !== "") ? es[f] : e[f];
    return { q: pick("q"), seq: e.seq.map(Number), answers: pick("answers").slice(), aliases: (pick("aliases") || []).slice(), wrong: (pick("wrong") || []).slice(), explain: pick("explain") || "" };
  }
  // Guesstimate for the day in `lang`. Spanish fields (q, unit, source, explain) fall back to English one by one.
  function guessFor(key, lang) {
    const e = entry(key);
    if (!e || partTypeOf(e) !== "guesstimate") return null;
    const es = lang === "es" ? esOf(key) : {};
    const pick = f => (es[f] != null && es[f] !== "") ? es[f] : e[f];
    const full = Number(e.fullWithinPct), zero = Number(e.zeroAt != null ? e.zeroAt : e.zeroAtPct);  // optional `zeroAt` (alias of zeroAtPct), default 50
    return { q: pick("q"), answer: Number(e.answer), unit: pick("unit") || "", min: Number(e.min), max: Number(e.max),
      step: Number(e.step) > 0 ? Number(e.step) : 1, typed: e.typed !== false,
      fullWithinPct: Number.isFinite(full) && full >= 0 ? full : 5, zeroAtPct: Number.isFinite(zero) && zero > 0 ? zero : 50,
      source: pick("source") || "", explain: pick("explain") || "",
      // Optional starting value for the slider / typed box (e.g. 0). null = the usual midpoint start.
      start: e.start != null && Number.isFinite(Number(e.start)) ? Number(e.start) : null };
  }
  // Closeness curve, by percent error p = |guess - answer| / |answer| * 100:
  //   p <= full (5%)            -> all of maxPts
  //   full < p < zero (50%)     -> maxPts * (zero - p) / (zero - full), rounded
  //   p >= zero                 -> 0
  // No guess (timeout / skip)    -> 0
  function guessScore(guess, g, maxPts) {
    if (typeof guess !== "number" || !isFinite(guess) || !g || !isFinite(g.answer) || g.answer === 0) return 0;
    const v = Number(maxPts);
    if (!isFinite(v) || v <= 0) return 0;
    const full = g.fullWithinPct, zero = g.zeroAtPct > full ? g.zeroAtPct : full + 1;
    const p = Math.abs(guess - g.answer) / Math.abs(g.answer) * 100;
    if (p <= full + 1e-9) return Math.round(v);
    if (p >= zero - 1e-9) return 0;
    return Math.max(0, Math.min(Math.round(v), Math.round(v * (zero - p) / (zero - full))));
  }
  function on(key) { return !!entry(key); }
  function riddlePts(key) {
    const e = entry(key);
    if (!e) return 0;
    const n = Math.round(Number(e.pts));
    return Number.isFinite(n) && n > 0 ? Math.max(MIN_PTS, Math.min(MAX_PTS, n)) : DEFAULT_PTS;
  }
  // Points the interactive game is worth that day: the slot minus the riddle. 1,000 on a normal day.
  function gamePts(key) { return on(key) ? CAP - riddlePts(key) : CAP; }
  // The riddle for the day in `lang` ("en" | "es"). Spanish fields fall back to English one by one.
  function riddleFor(key, lang) {
    const e = entry(key);
    if (!e || partTypeOf(e) !== "riddle") return null;
    const es = lang === "es" ? esOf(key) : {};
    const pick = f => (es[f] != null && (!Array.isArray(es[f]) || es[f].length) && es[f] !== "") ? es[f] : e[f];
    return { q: pick("q"), answers: pick("answers").slice(), aliases: (pick("aliases") || []).slice(), wrong: (pick("wrong") || []).slice(), explain: pick("explain") || "" };
  }
  function plan(key, lang) {
    if (!on(key)) return null;
    const part = partType(key);
    return { key: key, part: part, riddlePts: riddlePts(key), gamePts: gamePts(key), cap: CAP, secs: SECS,
      riddle: part === "riddle" ? riddleFor(key, lang) : null, guess: part === "guesstimate" ? guessFor(key, lang) : null,
      sequence: part === "sequence" ? seqFor(key, lang) : null };
  }
  const clampInt = (n, max) => Math.max(0, Math.min(max, Math.round(Number(n) || 0)));
  // Riddle is all-or-nothing: it earns its points or 0.
  function riddleScore(key, correct) { return correct ? riddlePts(key) : 0; }
  // Slot score = riddle + game, each held inside its own share, never above 1,000.
  function combine(key, riddleEarned, gameEarned) {
    if (!on(key)) return clampInt(gameEarned, CAP);
    return Math.min(CAP, clampInt(riddleEarned, riddlePts(key)) + clampInt(gameEarned, gamePts(key)));
  }
  // The saved per-part detail, "250/412". tileRow() in app.js reads this to draw one tile per part.
  function detail(key, riddleEarned, gameEarned) {
    return clampInt(riddleEarned, riddlePts(key)) + "/" + clampInt(gameEarned, gamePts(key));
  }

  const api = { CAP: CAP, DEFAULT_PTS: DEFAULT_PTS, MIN_PTS: MIN_PTS, MAX_PTS: MAX_PTS, SECS: SECS, PART_TYPES: PART_TYPES,
    on: on, partType: partType, seqFor: seqFor, guessFor: guessFor, guessScore: guessScore, riddlePts: riddlePts, gamePts: gamePts, riddleFor: riddleFor, plan: plan,
    riddleScore: riddleScore, combine: combine, detail: detail };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ThinkRiddle = api;
})(typeof window !== "undefined" ? window : globalThis);
