/* Current-format fallback day (Luke, Dec 13 and Dec 14, 2026): Brain Clash must NEVER fall back to the old question set,
   the old rotation or the backup pool again.

   From FROM on (2026-12-16), any category of a day that DAY_OVERRIDES / THINK_RIDDLES / the part-2 game lists do not pin is built
   here, in the current format (docs/current-format.md): World Rush 2 pins, Time Warp 1 timeline of 5, Spotlight 3 questions in 3
   different clue styles, Word Nerd (the 5-game cycle), Think Fast = part 1 (250) + part 2 (750).

   Content comes from window.RESERVE_BANK (reserve.js): new current-format items, every one "approved": false, kept apart from the old
   pools. The item for a date is chosen by date only (days since FROM), skipping anything the archive says was used
   (window.RESERVE_USED, reserve-used.js). When the reserve for a category is out, the day reuses the OLDEST current-format archived
   days (Dec 9 on, window.RESERVE_REUSE). The old pools are never read. Nothing here changes a date before FROM or any pinned date.

   The old-rotation pool entries are still computed by baseDailySet() (app.js) and then replaced, category by category, by apply(). */
(function (root) {
  "use strict";
  const FROM = "2026-12-16";
  const REUSE_DAYS = ["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15"];
  const WORD_IDS = ["flip", "bridge", "conn", "odd", "anag"];
  const WORD_LIST = { flip: "wordFlip", bridge: "wordBridge", conn: "connections", odd: "oddOneOut", anag: "anagram" };
  const GAME_ORDER = ["memory", "reaction", "dots", "path"];   // Memory Match, Reaction Tap, Track the Dot, Path Recall
  const GAME_NAME = { memory: "Memory Match", reaction: "Reaction Tap", dots: "Track the Dot", path: "Path Recall" };
  const MIN_PIN_KM = 25;   // a reserve pin within 25 km of ANY used pin is the same site, so it is skipped. The 300 km spacing is for back-to-back days only (tools/fallback-day.test.js).
  // Dec 16 (PR #227) is pinned: riddle + Rule Breaker (THINK_RIDDLES and RuleBreaker), so the fallback never builds it. Nothing is pinned for a fallback date here.
  const DRAFT_GAME = {};
  const SEQ_GAP = 4;          // a number sequence never has another one in the 4 days before it
  const GAME_GAP = 3;         // a part-2 game is not reused within the 3 days before it
  const clone = x => JSON.parse(JSON.stringify(x));
  const epoch = key => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || "")); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : NaN; };
  const keyOfEpoch = d => new Date(d * 864e5).toISOString().slice(0, 10);
  const FROM_EPOCH = epoch(FROM);
  const norm = s => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
  // Topic matching keeps word breaks (the block list is matched on whole words, so "memento" never contains "meme" and "rosa margarita" never contains "osama").
  const bnorm = s => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const hav = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const bank = () => root.RESERVE_BANK || null;
  const used = () => root.RESERVE_USED || { pins: [], events: [], subjects: [], words: [], think: [], block: [] };
  const reuseRefs = () => root.RESERVE_REUSE || { word: {} };
  const active = key => !!bank() && epoch(key) >= FROM_EPOCH;
  const daysSince = key => epoch(key) - FROM_EPOCH;

  // Keys an item is checked against the archive's used lists with (same normalisation as tools/reserve-build.js).
  function wordKeys(game, en) {
    if (game === "flip") return en.map(w => "flip:" + norm(w[0]));
    if (game === "bridge") return en.map(t => "bridge:" + t.map(norm).join("-"));
    if (game === "conn") return en.groups.map(g => "conn:" + norm(g.name)).concat(en.groups.map(g => "conn:" + g.words.map(norm).sort().join("-")));
    if (game === "odd") return en.map(s => "odd:" + s.words.map(norm).sort().join("-"));
    if (game === "anag") return ["anag:" + String(en.letters).toLowerCase().split("").sort().join("")];
    return [];
  }
  function keysOf(kind, item) {
    if (kind === "worldRush") return item.en.pins.map(p => norm(p.name));
    if (kind === "history") return item.en.events.map(e => norm(e[1])).concat(item.en.events.map(e => e[2] + "|" + norm(e[1]).slice(0, 18)));
    if (kind === "sports") return item.subjects.map(norm);
    if (kind === "think") return [item.part === "sequence" ? "seq:" + item.en.seq.join(",") : norm(item.en.q)];
    return [];
  }
  // The topic group (RESERVE_USED.block, from tools/reserve-blocklist.js) an item's wording hits, or null. Used, rejected, never and Dec 16 draft topics.
  function blockedBy(item) {
    const u = used();
    if (!u.block || !u.block.length || !item) return null;
    const txt = " " + bnorm(JSON.stringify([item.en, item.es || null, item.subjects || []])) + " ";
    for (const g of u.block) for (const t of g.terms) if (t && txt.indexOf(" " + t + " ") >= 0) return g.label;
    return null;
  }
  function eligible(kind, item) {
    const u = used();
    if (blockedBy(item)) return false;
    const set = new Set([].concat(u.events, u.subjects, u.words, u.think, (u.pinNames || [])));
    if (keysOf(kind, item).some(k => set.has(k))) return false;
    if (kind === "worldRush") {
      for (const p of item.en.pins) for (const q of (u.pins || [])) if (hav(p.lat, p.lon, q[0], q[1]) < MIN_PIN_KM) return false;
    }
    return true;
  }
  function wordItemOk(game, item) { const u = used(); const set = new Set(u.words); return !blockedBy(item) && !wordKeys(game, item.en).some(k => set.has(k)); }
  function reserveList(kind) { const b = bank(); return b && Array.isArray(b[kind]) ? b[kind].filter(it => eligible(kind, it)) : []; }

  // Built (EN) objects are cached so a date gives the same objects every time. Spanish goes on a hidden __es overlay that
  // esLocalize() in app.js merges the way it merges CONTENT_ES. __rid is the item id (daySig() uses it instead of a list index).
  const cache = new Map();
  function built(id, en, es) {
    if (cache.has(id)) return cache.get(id);
    const o = clone(en);
    Object.defineProperty(o, "__rid", { value: id, enumerable: false });
    if (es != null) Object.defineProperty(o, "__es", { value: clone(es), enumerable: false });
    cache.set(id, o);
    return o;
  }

  // Which think-part-2 game and part-1 type a date natively has (a pinned day). null fields when it has none.
  function nativeInfo(key) {
    const T = root.THINK_RIDDLES && root.THINK_RIDDLES[key];
    let game = null;
    if (root.MemoryMatch && Array.isArray(root.MemoryMatch.DAYS) && root.MemoryMatch.DAYS.indexOf(key) >= 0) game = "memory";
    else if (root.ReactionTap && Array.isArray(root.ReactionTap.DAYS) && root.ReactionTap.DAYS.indexOf(key) >= 0) game = "reaction";
    else if (root.EagleEye && root.EagleEye.DAY_SCORE && root.EagleEye.DAY_SCORE[key]) { const s = root.EagleEye.DAY_SCORE[key]; game = s.dotsOnly ? "dots" : "path"; }
    else if (root.CityStreet && Array.isArray(root.CityStreet.DAYS) && root.CityStreet.DAYS.indexOf(key) >= 0) game = "city";
    else if (root.SliceIt && Array.isArray(root.SliceIt.DAYS) && root.SliceIt.DAYS.indexOf(key) >= 0) game = "slice";
    // A day another module already owns (for example a Rule Breaker day, if that module is loaded) is native: the fallback leaves slot 5 alone.
    const rb = !!(root.RuleBreaker && typeof root.RuleBreaker.on === "function" && root.RuleBreaker.on(key));
    const slice = !!(root.SliceIt && typeof root.SliceIt.on === "function" && root.SliceIt.on(key));
    // Crowd Guess pins part 2 only. Part 1 still comes from THINK_RIDDLES or the fallback reserve / reuse.
    const crowd = !!(root.CrowdGuess && typeof root.CrowdGuess.on === "function" && root.CrowdGuess.on(key));
    const pinnedGame = game;
    if (crowd) game = "crowd";
    return { native: !!(T || pinnedGame || rb || slice), part: T ? (T.part || "riddle") : rb ? "rule" : null, game: game, crowd: crowd };
  }

  // ----- Think Fast: part 1 type + part 2 game for every fallback date -----
  const plans = new Map();
  function candidatesFor(days) {
    const b = bank(), list = [];
    const res = b && Array.isArray(b.think) ? b.think.filter(it => eligible("think", it)) : [];
    const T = root.THINK_RIDDLES || {};
    const reuse = REUSE_DAYS.filter(s => T[s] && nativeInfo(s).native).map(s => ({ src: "reuse", srcDay: s, part: T[s].part || "riddle", game: nativeInfo(s).game, entry: T[s], es: (root.THINK_RIDDLES_ES || {})[s] || null }));
    if (days < res.length) {
      const it = res[days];
      list.push({ src: "reserve", id: it.id, part: it.part, game: null, entry: it.en, es: it.es });
      return list.concat(reuse);
    }
    const n = reuse.length; if (!n) return list;
    const start = (days - res.length) % n;
    return list.concat(reuse.slice(start), reuse.slice(0, start));
  }
  function infoOf(e) {
    if (e < FROM_EPOCH) { const n = nativeInfo(keyOfEpoch(e)); return { part: n.part, game: n.game }; }
    const p = plans.get(e); if (p) return { part: p.part, game: p.game };
    const n = nativeInfo(keyOfEpoch(e)); return { part: n.part, game: n.game };
  }
  function computePlan(e) {
    const key = keyOfEpoch(e), days = e - FROM_EPOCH;
    const native = nativeInfo(key);
    // A Crowd Guess day stays on the fallback for part 1 unless THINK_RIDDLES already pins that date.
    if (native.native && !native.crowd) { plans.set(e, null); return null; }
    if (native.crowd && root.THINK_RIDDLES && root.THINK_RIDDLES[key]) { plans.set(e, null); return null; }
    const prev = [1, 2, 3, 4].map(i => infoOf(e - i));
    const recentGames = prev.slice(0, GAME_GAP).map(p => p.game);
    const cands = candidatesFor(days);
    // Part 2 has no content of its own (the four games are dealt from the date), so it is picked here: the first game in a date-rotated
    // order that has not run in the last GAME_GAP days. Part 1 comes from the reserve (or the oldest archived current-format days) and must
    // differ from yesterday's type; a number sequence never has another one in the SEQ_GAP days before it.
    const off = days % GAME_ORDER.length;
    let game = null;
    if (native.crowd) game = "crowd";
    else if (DRAFT_GAME[key]) game = DRAFT_GAME[key];
    else for (let i = 0; i < GAME_ORDER.length; i++) { const g = GAME_ORDER[(off + i) % GAME_ORDER.length]; if (recentGames.indexOf(g) < 0) { game = g; break; } }
    if (!game) game = GAME_ORDER[off];
    let chosen = null;
    for (const c of cands) {
      if (c.part === prev[0].part) continue;
      if (c.part === "sequence" && prev.slice(0, SEQ_GAP).some(p => p.part === "sequence")) continue;
      chosen = Object.assign({}, c, { game: game }); break;
    }
    if (!chosen && cands.length) chosen = Object.assign({}, cands[0], { game: game });   // cannot happen with the shipped reserve; still current format
    plans.set(e, chosen ? Object.assign({ key: key }, chosen) : null);
    return plans.get(e);
  }
  function planFor(key) {
    if (!active(key)) return null;
    const e = epoch(key);
    for (let d = FROM_EPOCH; d <= e; d++) if (!plans.has(d)) computePlan(d);
    return plans.get(e) || null;
  }
  const think = key => { const p = planFor(key); return p ? p.entry : null; };
  const thinkEs = key => { const p = planFor(key); return p ? p.es : null; };
  const game = key => { const p = planFor(key); return p && p.game !== "city" && p.game !== "crowd" ? p.game : null; };
  function eagleSpec(key) {
    const p = planFor(key);
    if (!p || (p.game !== "dots" && p.game !== "path")) return null;
    const E = root.EagleEye && root.EagleEye.DAY_SCORE;
    if (!E) return null;
    return clone(E[p.game === "dots" ? "2026-12-14" : "2026-12-15"] || null);
  }

  // ----- the five categories -----
  function dailyFor(kind, days) {
    const items = reserveList(kind);
    if (days < items.length) { const it = items[days]; return built(it.id, it.en, it.es); }
    return null;                           // reserve out: the caller reuses an archived day
  }
  function reuseDay(days, n) { return REUSE_DAYS[(days - n) % REUSE_DAYS.length]; }
  function pooled(name, idx) { const l = root.CONTENT && root.CONTENT[name]; return Array.isArray(l) && Number.isInteger(idx) && idx >= 0 && idx < l.length ? l[idx] : null; }
  function wordPool(id, idx) {
    const l = id === "anag" ? root.ANAGRAM_SETS : root.CONTENT && root.CONTENT[WORD_LIST[id]];
    return Array.isArray(l) && Number.isInteger(idx) && idx >= 0 && idx < l.length ? l[idx] : null;
  }
  function wordFor(id, n) {   // n = how many cycles of this game since FROM (0 = first reserve set, 1 = second reserve set where there is one)
    const b = bank(), w = b && b.word && b.word[id], w2 = b && b.word2 && b.word2[id];
    if (n === 0 && w && wordItemOk(id, w)) return built(w.id, w.en, w.es);
    if (n === 1 && w2 && wordItemOk(id, w2)) return built(w2.id, w2.en, w2.es);
    const refs = (reuseRefs().word || {})[id] || [];
    for (let i = 0; i < refs.length; i++) { const it = wordPool(id, refs[(Math.max(n - 1, 0) + i) % refs.length]); if (it) return it; }
    return w ? built(w.id, w.en, w.es) : null;
  }
  // Fill the day. set = baseDailySet's object, ctx.override = DAY_OVERRIDES[dayKey] (or undefined), ctx.gameId = the day's Word Nerd game id.
  function apply(key, set, ctx) {
    if (!active(key)) return set;
    const days = daysSince(key), ov = (ctx && ctx.override) || {}, b = bank();
    const pinnedOk = (name) => Number.isInteger(ov[name]) && !!pooled(name, ov[name]);
    for (const kind of ["worldRush", "history", "sports"]) {
      if (pinnedOk(kind)) continue;
      let item = dailyFor(kind, days);
      if (!item) {
        const n = reserveList(kind).length, S = reuseDay(days, n), o = (root.DAY_OVERRIDES || {})[S] || {};
        item = pooled(kind, o[kind]) || (b[kind] && b[kind][0] ? built(b[kind][0].id, b[kind][0].en, b[kind][0].es) : null);
      }
      if (item) set[kind] = item;
    }
    // The old Brain Teaser list is never used on a current-format day. (A day another module owns, such as Rule Breaker, may still read it: leave that one alone.)
    if (!nativeInfo(key).native || nativeInfo(key).crowd) set.thinkFast = [];
    const gid = ctx && ctx.gameId;
    WORD_IDS.forEach(id => {
      const slot = id === "anag" ? "anagram" : WORD_LIST[id];
      const pinned = Number.isInteger(ov[slot]) || (id === "anag" && Number.isInteger(ov.anagrams));
      const idx = Number.isInteger(ov[slot]) ? ov[slot] : ov.anagrams;
      if (pinned && wordPool(id, idx)) return;
      const n = id === gid ? Math.floor(days / WORD_IDS.length) : 1;   // the other four games are not played today; any current-format item
      const it = wordFor(id, n);
      if (it) set[slot] = it;
    });
    return set;
  }

  const api = { FROM: FROM, REUSE_DAYS: REUSE_DAYS, GAME_NAME: GAME_NAME, norm: norm, keysOf: keysOf, wordKeys: wordKeys, eligible: eligible, blockedBy: blockedBy, bnorm: bnorm, DRAFT_GAME: DRAFT_GAME, hav: hav,
    active: active, daysSince: daysSince, apply: apply, think: think, thinkEs: thinkEs, game: game, eagleSpec: eagleSpec, plan: planFor,
    reserveList: reserveList, _reset: function () { plans.clear(); cache.clear(); } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FallbackDay = api;
})(typeof window !== "undefined" ? window : globalThis);
