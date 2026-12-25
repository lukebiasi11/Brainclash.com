#!/usr/bin/env node
/* Builds archive/days/YYYY-MM-DD.json (+ archive/index.json) by resolving every day through the game's own scheduler.
   Data/docs only: it reads the game scripts and writes JSON. It never changes game behaviour.
   Usage: node tools/archive-build.js [--index-only] [--root DIR] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--out DIR] [--status live|draft-pending] [--note TEXT] [--no-index]
   Dec 15 was resolved from the dec15-day branch (PR #224) with --root pointing at a checkout of that branch. */
const fs = require("fs"), path = require("path");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i >= 0 ? process.argv[i + 1] : d; };
const root = path.resolve(arg("root", path.join(__dirname, "..")));
const out = path.resolve(arg("out", path.join(__dirname, "..", "archive")));
const from = arg("from", "2026-10-23"), to = arg("to", "2026-12-14"), status = arg("status", "live");
const L = require("./archive-load.js")(root);
const S = L.sandbox, EN = L.en, ES = L.es, C = EN.window.CONTENT; // pool lists must come from the same realm as getDailySet so indexOf finds them
const LAUNCH = "2026-10-23";
const dayOf = k => Math.floor(Date.parse(k + "T00:00:00Z") / 864e5), keyOf = d => new Date(d * 864e5).toISOString().slice(0, 10);
const clone = x => x === undefined ? null : JSON.parse(JSON.stringify(x));
const OV = S.DAY_OVERRIDES || {};
const FROZEN = EN.FROZEN;
const LISTS = { worldRush: C.worldRush, history: C.history, sports: C.sports, wordFlip: C.wordFlip, wordBridge: C.wordBridge, connections: C.connections, oddOneOut: C.oddOneOut, anagram: EN.window.ANAGRAM_SETS, thinkFast: C.thinkFast };
const DAILY = new Set(["worldRush", "history", "sports", "thinkFast"]);
// How an index was chosen when it is not pinned: inside the frozen as-played window, or the fresh queue after it.
function via(listKey, d) {
  const f = FROZEN[listKey]; if (!f) return "rotation";
  const u = DAILY.has(listKey) ? d : Math.floor(d / 5);
  return u < f.u0 ? "legacy" : (u - f.u0) < f.idx.length ? "frozen-schedule" : "fresh-queue";
}
const pinnedKey = (spec, listKey) => spec && (spec[listKey] != null || (listKey === "anagram" && spec.anagrams != null));
const T = (v, lang) => v == null ? "" : typeof v === "string" ? v : (v[lang] != null ? v[lang] : v.en || "");
const short = (s, n = 90) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; };

// ---------- style labels ----------
function spotStyle(q) {
  // Career Path = a reveal whose clues are career stops in order (prompt says "career stops, in order").
  if (q.type === "reveal") return /career stops/i.test(T(q.prompt, "en")) ? "career-path" : "reveal-ladder";
  if (q.type === "order") return q.kind === "team-path" ? "team-path-order" : "order";
  if (q.type === "pair") return "either-or-pair";
  if (q.type === "match") return "match";
  if (q.type === "mc") return "multiple-choice";
  if (q.type === "text") return "typed-answer";
  return q.type;
}
function spotSubject(q) {
  if (q.type === "reveal") return q.answer;
  if (q.type === "order" && q.kind === "team-path") { const m = /Put (.+?)'s? /.exec(q.q || ""); return m ? m[1] : short(q.q, 60); }
  if (q.type === "pair") { const r0 = (q.rounds && q.rounds[0]) || {}; return short(T(q.prompt, "en") + ": " + (T(r0.q, "en") || T(r0.left, "en")), 90); }
  return short(T(q.q, "en") || T(q.prompt, "en"), 70);
}
function twEvents(h) {
  const evs = h.type === "timeline" ? h.events : [].concat((h.r1 && h.r1.events) || [], (h.r2 && h.r2.events) || []);
  return evs.map(e => ({ emoji: e[0], event: e[1], year: e[2] }));
}

// Reconstruction notes. The repo history starts on Oct 27, so Oct 23-26 come from the FROZEN as-played schedule alone.
// For the other days the pool indexes were re-resolved with the code as it stood at the end of each day (ET) and matched;
// the days below had Spotlight text edited in place afterwards, and the archive holds the latest (corrected) text.
const SPOTLIGHT_EDITED = new Set(["2026-10-27", "2026-10-28", "2026-10-29", "2026-10-31", "2026-11-08", "2026-11-12"]);
function confidenceFor(key) {
  if (key >= "2026-10-23" && key <= "2026-10-26") return { confidence: "medium", notes: ["Launch week before the first commit in this repo (2026-10-27): resolved from the FROZEN as-played schedule in app.js and the current text of those pool entries; the as-aired text could not be diffed against history."] };
  if (SPOTLIGHT_EDITED.has(key)) return { confidence: "high", notes: ["Pool indexes match the code as it stood at the end of this day. The Spotlight text was edited in place after the day aired; the archive holds the latest text."] };
  return { confidence: "high", notes: [] };
}
function build(key, pinnedSpec) {
  const d = dayOf(key), spec = OV[key] || null;
  const en = EN.getDailySet(key), es = ES.getDailySet(key), baseEn = EN.baseDailySet(key);
  const idxOf = (list, v) => Array.isArray(list) ? list.indexOf(v) : -1;
  const catSource = lk => pinnedKey(spec, lk) ? "pinned" : "rotation";
  const contentPinned = !!(spec && (spec.worldRush != null || spec.history != null || spec.sports != null));
  const cat = (lk, extra) => {
    const idx = idxOf(LISTS[lk], baseEn[lk]);
    // Dec 12-14: Word Nerd is deliberately left unpinned because the rotation already schedules the approved set.
    const src = catSource(lk);
    return Object.assign({ source: src, via: src === "pinned" ? "DAY_OVERRIDES" : via(lk, d), poolList: lk, poolIndex: idx }, extra);
  };
  const days = {};
  // ---- World Rush ----
  const wr = en.worldRush;
  const worldRush = cat("worldRush", { format: wr.mc ? "pins+mc" : wr.pair ? "pins+pair" : "pins", points: "2 pins x 500 (pin scoring by distance)", en: clone(en.worldRush), es: clone(es.worldRush) });
  worldRush.summary = (wr.pins || []).map(p => p.name).join(" + ");
  // ---- Time Warp ----
  const tw = en.history;
  const timeWarp = cat("history", { format: tw.type === "timeline" ? "timeline-5" : "two-timelines", theme: tw.theme || [tw.r1, tw.r2].map(r => r && r.theme).filter(Boolean).join(" / ") || null, events: twEvents(tw), en: clone(en.history), es: clone(es.history) });
  const yrs = timeWarp.events.map(e => e.year);
  timeWarp.summary = tw.type === "timeline"
    ? (tw.theme ? tw.theme + ": " : "") + short(timeWarp.events.map(e => e.event + " " + e.year).join("; "), 260)
    : [tw.r1, tw.r2].map(r => (r && r.theme ? r.theme + ": " : "") + short(((r && r.events) || []).map(e => e[1] + " " + e[2]).join("; "), 130)).join(" || ");
  // ---- Spotlight ----
  const sp = en.sports, spEs = es.sports;
  const spotlight = cat("sports", { questions: sp.map((q, i) => ({ slot: i + 1, style: spotStyle(q), type: q.type, kind: q.kind || null, subject: spotSubject(q) })), en: clone(sp), es: clone(spEs) });
  spotlight.distinctStyles = new Set(spotlight.questions.map(q => q.style)).size === spotlight.questions.length;
  spotlight.summary = spotlight.questions.map(q => q.style + ": " + short(q.subject, 50)).join(" | ");
  // ---- Word Nerd ----
  const wg = en.wordGame, listKey = { flip: "wordFlip", bridge: "wordBridge", conn: "connections", odd: "oddOneOut", anag: "anagram" }[wg.id];
  const wordNerd = cat(listKey, { game: wg.name, gameId: wg.id, en: clone(en[listKey]), es: clone(es[listKey]), esSameAsEn: wg.id === "bridge" || wg.id === "anag" });
  wordNerd.summary = wg.name + ": " + (function () {
    const x = en[listKey];
    if (wg.id === "conn") return x.groups.map(g => g.name + " (" + g.words.join("/") + ")").join("; ");
    if (wg.id === "flip") return x.map(w => w[0]).join(", ");
    if (wg.id === "bridge") return x.map(w => w.join("-")).join(", ");
    if (wg.id === "odd") return short(x.map(r => r.words[r.odd]).join(", "), 120) + " (odd ones)";
    return "letters " + x.letters.toUpperCase();
  })();
  // ---- Think Fast (slot 5) ----
  const TR = S.ThinkRiddle, MM = S.MemoryMatch, RT = S.ReactionTap, EE = S.EagleEye, CS = S.CityStreet;
  const riddleOn = TR.on(key), mm = MM.on(key), rt = RT.on(key), ee = EE.on(key), cs = CS.on(key);
  let thinkFast;
  const eePlan = ee ? clone(EE.dayPlan(key)) : null;
  const eeName = p => !p ? null : p.first === "dots" ? "Track the Dot" : p.first === "path" ? (p.noTrack ? "Path Recall" : "Path Recall + Track the Dot") : "Cup Shuffle + Track the Dot";
  const game = riddleOn ? (mm ? { game: "Memory Match", plan: clone(MM.dayPlan(key)) } : rt ? { game: "Reaction Tap", plan: clone(RT.dayPlan(key)) } : { game: eeName(eePlan), plan: eePlan })
    : mm ? { game: "Memory Match", plan: clone(MM.dayPlan(key)) } : cs ? { game: "City Street", plan: clone(CS.dayPlan(key)) } : rt ? { game: "Reaction Tap", plan: clone(RT.dayPlan(key)) } : ee ? { game: eeName(eePlan), plan: eePlan } : null;
  if (riddleOn) {
    const p = TR.plan(key, "en"), pe = TR.plan(key, "es");
    const part = p.part, content = part === "riddle" ? p.riddle : part === "sequence" ? p.sequence : p.guess, contentEs = part === "riddle" ? pe.riddle : part === "sequence" ? pe.sequence : pe.guess;
    thinkFast = { format: "part1+part2", source: "pinned", via: "THINK_RIDDLES", part1: { type: part, points: p.riddlePts, en: clone(content), es: clone(contentEs) }, part2: { game: game.game, points: p.gamePts, plan: game.plan } };
    thinkFast.summary = part + " (" + p.riddlePts + "): " + short(content.q || content.prompt || content.question, 70) + " + " + game.game + " (" + p.gamePts + ")";
  } else if (game) {
    thinkFast = { format: "game-only", source: "rotation-slot", part1: null, part2: { game: game.game, points: 1000, plan: game.plan } };
    thinkFast.summary = game.game + " (1,000)";
  } else {
    const idx = idxOf(LISTS.thinkFast, baseEn.thinkFast);
    const src = catSource("thinkFast");
    thinkFast = { format: "pool-brain-benders", source: src, via: src === "pinned" ? "DAY_OVERRIDES" : via("thinkFast", d), poolList: "thinkFast", poolIndex: idx, part1: null, part2: null,
      questions: en.thinkFast.map(q => ({ kind: q.kind || null, type: q.type || null, cat: q.cat || null })), en: clone(en.thinkFast), es: clone(es.thinkFast) };
    thinkFast.summary = "Brain Teaser pool #" + idx + ": " + en.thinkFast.map(q => (q.kind || "q") + ": " + short(q.q || q.prompt || q.question, 55)).join(" | ");
  }
  const name = riddleOn ? "Think Fast" : mm ? "Memory Match" : cs ? "City Street" : rt ? "Reaction Tap" : ee ? "Brain Teaser" : "Think Fast";
  thinkFast.slotName = name;
  const spotOK = spotlight.distinctStyles;
  return {
    schema: 1, date: key, gameNumber: d - dayOf(LAUNCH) + 1, status,
    source: contentPinned ? "pinned" : "rotation",
    dayOverrides: clone(spec),
    dayMax: 5000,
    categories: { worldRush, timeWarp, spotlight, wordNerd, thinkFast },
    confidence: confidenceFor(key).confidence,
    notes: confidenceFor(key).notes.concat(arg("note", null) ? [arg("note")] : [])
  };
}

function writeIndex() {
  const dir = path.join(out, "days");
  const rows = fs.readdirSync(dir).filter(n => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort().map(n => JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")));
  const idx = rows.map(day => ({ date: day.date, gameNumber: day.gameNumber, status: day.status, source: day.source, summary: Object.fromEntries(Object.entries(day.categories).map(([k, v]) => [k, v.summary])) }));
  fs.writeFileSync(path.join(out, "index.json"), JSON.stringify({ schema: 1, generated: "tools/archive-build.js --index-only", count: idx.length, days: idx }, null, 1) + "\n");
  console.log("index.json lists " + idx.length + " days");
}
if (process.argv.includes("--index-only")) writeIndex();
else {
  fs.mkdirSync(path.join(out, "days"), { recursive: true });
  let n = 0;
  for (let d = dayOf(from); d <= dayOf(to); d++) {
    const key = keyOf(d);
    fs.writeFileSync(path.join(out, "days", key + ".json"), JSON.stringify(build(key), null, 1) + "\n"); n++;
  }
  console.log("wrote " + n + " days " + from + " .. " + to + " from " + root);
  if (!process.argv.includes("--no-index")) writeIndex();
}
