/* Cup Shuffle and Track the Dot, played as Think Fast's two questions on scheduled days.
   2026-11-26: Cup Shuffle tier 2 (4 cups, 375), then Track the Dot (250 + 375).
   2026-11-27: Cup Shuffle tier 2 with 3 cups (16 moves, 260 ms, 0 feints, 375), then Track the Dot (250 + 375): 1 dot at 240 px/s, then 2 dots at 230 px/s.
   2026-11-28: Cup Shuffle tier 2 with 3 cups (18 moves, 240 ms, 0 feints, 375), then Track the Dot (250 + 375): 1 dot at 255 px/s for 5.5 s, then 2 dots at 245 px/s for 6.0 s.
   2026-12-02: Cup Shuffle tier 2 with 3 cups (20 moves, 220 ms, 0 feints, 375), then Track the Dot (250 + 375): 1 dot at 270 px/s for 5.5 s, then 2 dots at 260 px/s for 6.0 s.
   2026-12-06 on: Path Recall replaces Cup Shuffle (Luke, Dec 5). A path lights up on a 3-column x 4-row grid one
   square at a time; the player retraces it. Rounds of 8 then 10 steps (Luke, Dec 5: shorter rounds were too easy), 150 + 225 pts, per correct step in
   order (100 + 125 + 150 = 375), then Track the Dot (250 + 375). Cup Shuffle never runs on or after
   2026-12-06 (dayPlan enforces it). Past days keep their saved plans and are never rescored.
   2026-12-11: Path Recall is Simon-style (Luke, Dec 10-11) and is the ONLY interactive game, worth the full 750 (Luke, Dec 11:
   Track the Dot is removed for 12/11). ONE fixed 14-step sequence on a 3-column x 4-row grid (12 squares): squares need not connect; a square
   may reappear (14 steps on 12 squares need repeats) but never twice in a row (repeats are free, Luke, Dec 11).
   Round 1 shows the first step, round 2 the first 2, ... round 14 all 14 (14 rounds; Luke, Dec 11 night: start back at 1, max 14); each round the player taps the whole
   path so far. The first wrong tap ends it. Score = Luke's lenient table by the longest path fully cleared: 1 = 40, 2 = 90, 3 = 150, 4 = 220, 5 = 300, 6 = 380,
   7 = 450, 8 = 520, 9 = 580, 10 = 630, 11 = 675, 12 = 710, 13 = 735, 14 = 750; failing round 1 = 0.
   2026-12-14: Track the Dot ALONE (750 = 375 + 375, after the Dec 14 riddle; Luke, Dec 13: no Path Recall, it ran Dec 11).
   Two rounds at the hardened Dec 6 difficulty (11 dots at 340 px/s, then 13 dots at 370 px/s). No Path Recall, no Cup Shuffle.
   2026-12-15 (approved by Luke Dec 14): Path Recall is Simon-style again and is the ONLY interactive game, worth the full 750, after the Dec 15 guesstimate (same plan as Dec 11; it last ran Dec 11, 4 days earlier; Memory Match ran Dec 12, Reaction Tap Dec 13, Track the Dot Dec 14).
   Every other date stays the regular Think Fast puzzles. Tier 1 stays banked.
   Flash Count is not part of this set. Points are a proportional split of the
   Think Fast total (400 + 600), not a separate scale. The day total stays 5,000. */
(function (root) {
  "use strict";
  const DAY = "2026-11-26";
  const THINK_PARTS = [400, 600];
  const THINK_MAX = THINK_PARTS[0] + THINK_PARTS[1];
  const WEIGHTS = [0.15, 0.25, 0.35, 0.10, 0.15];
  const POINTS = WEIGHTS.map(w => Math.round(THINK_MAX * w));
  const CUPS_HOW = ["Watch the cup with the ball.", "Tap it when the cups stop."];
  const CUPS_HOW_ES = ["Mira el vaso con la pelota.", "Tócalo cuando los vasos se detengan."];
  const DOT_HOW = ["Follow the orange dots.", "Tap them when they stop."];
  const DOT_HOW_ES = ["Sigue los puntos naranjas.", "Tócalos cuando se detengan."];
  const PATH_HOW = ["Watch the path light up one square at a time.", "Then tap the squares in the same order."];
  const PATH_HOW_ES = ["Mira cómo se ilumina el camino, una casilla a la vez.", "Luego toca las casillas en el mismo orden."];
  // Simon-style Path Recall (12/11): the path grows by one square each round.
  const PATH_HOW_SIMON = ["Watch the squares light up, then tap them back in the same order.", "Round 1 starts with 1 square, and each round adds one, up to 14. A wrong tap ends it."];
  const PATH_HOW_SIMON_ES = ["Mira cómo se iluminan las casillas y tócalas en el mismo orden.", "La ronda 1 empieza con 1 casilla, y cada ronda suma una, hasta 14. Un toque equivocado termina el juego."];
  // Lenient score table (Luke, Dec 11): points for the longest path fully cleared, by number of squares cleared (index = squares).
  const SIMON_TABLE = [0, 40, 90, 150, 220, 300, 380, 450, 520, 580, 630, 675, 710, 735, 750];
  // First day Cup Shuffle is retired. From this ET day key on, puzzle 1 is always Path Recall.
  const PATH_FROM = "2026-12-06";
  const PATH_DEFAULT = { grid: 4, steps: [8, 10], pts: [150, 225] };
  const TIERS = {
    1: { n: 3, moves: 10, ms: 450, gap: 60, rot: 0, far: 0, feints: 0, pts: POINTS[0] },
    2: { n: 4, moves: 14, ms: 330, gap: 40, rot: 0.2, far: 0.14, feints: 0, pts: POINTS[1] },
    3: { n: 5, moves: 18, ms: 260, gap: 30, rot: 0.22, far: 0.16, feints: 2, pts: POINTS[2] }
  };
  const TRACK = [
    { dots: 6, targets: 1, speed: 175, secs: 5.0, pts: POINTS[3] },
    { dots: 7, targets: 2, speed: 190, secs: 5.5, pts: POINTS[4] }
  ];
  // Per-day plan. Points and the day total live here.
  // cups + track is the Brain Teaser cap (375 + 250 + 375 = 1,000). The day total stays 5,000
  // while dayTotal is null. Set dayTotal to "sum" to show the sum of the five category caps instead.
  // 11/26 uses TIERS[2] and TRACK as written.
  // 11/27 stays on tier 2 but uses 3 cups, a longer faster shuffle, and quicker dot rounds.
  // 11/28 stays on tier 2 and 3 cups, slightly harder than 11/27: 18 moves at 240 ms, 0 feints.
  // Dot counts match 11/27. Round 1 is 255 px/s and round 2 is 245 px/s.
  // 12/02 stays on tier 2 and 3 cups, slightly harder than 11/28: 20 moves at 220 ms, 0 feints.
  // Dot counts and durations match 11/28. Round 1 is 270 px/s and round 2 is 260 px/s.
  const DAY_SCORE = {
    "2026-11-26": { cups: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2 },
    "2026-11-27": {
      cups: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2,
      n: 3, moves: 16, ms: 260,
      trackPlay: [
        { dots: 7, targets: 1, speed: 240, secs: 5.5 },
        { dots: 8, targets: 2, speed: 230, secs: 6.0 }
      ]
    },
    "2026-11-28": {
      cups: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2,
      n: 3, moves: 18, ms: 240, feints: 0,
      trackPlay: [
        { dots: 7, targets: 1, speed: 255, secs: 5.5 },
        { dots: 8, targets: 2, speed: 245, secs: 6.0 }
      ]
    },
    "2026-12-02": {
      cups: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2,
      n: 3, moves: 20, ms: 220, feints: 0,
      trackPlay: [
        { dots: 7, targets: 1, speed: 270, secs: 5.5 },
        { dots: 8, targets: 2, speed: 260, secs: 6.0 }
      ]
    },
    // 12/06: Path Recall (375 = 150 for 8 steps + 225 for 10 steps) replaces Cup Shuffle.
    // Luke (Dec 5): the early short rounds were too easy, so Path Recall is 8 then 10. Track the
    // Dot was still too easy after a first harden, so both rounds are much harder from 12/06 only.
    // 12/02 was: r1 7 dots / 1 target / 270 px/s / 5.5 s; r2 8 / 2 / 260 / 6.0.
    // Mid difficulty, then slowed a hair more (Luke, Dec 5: "slow down track the dot a hair more and lock it in").
    // Now: r1 11 dots / 2 targets / 340 px/s / 6.0 s, turns every 1.4 s;
    //      r2 13 dots / 2 targets / 370 px/s / 6.5 s, turns every 1.1 s (about half as often as the hard pass).
    // Scoring stays all-or-nothing (every orange dot, or 0). Dot and tap sizes are unchanged (340x300, r=15).
    "2026-12-06": {
      first: "path", path: 375, track: [250, 375], scale: 1, dayTotal: null, tier: 2,
      pathPlay: { grid: 4, steps: [8, 10], pts: [150, 225] },
      trackPlay: [
        { dots: 11, targets: 2, speed: 340, secs: 6.0, turnSecs: 1.4, weave: false },
        { dots: 13, targets: 2, speed: 370, secs: 6.5, turnSecs: 1.1, weave: false }
      ]
    },
    // 12/11: riddle-style two-part Think Fast day. Part 1 is a number sequence (250, think-riddle.js), and Path Recall alone is the
    // 750-point game (Luke, Dec 11: no Track the Dot; noTrack). Path Recall is Simon-style on a 3-column x 4-row grid with a 14-step sequence
    // (repeats allowed freely, never twice in a row). Round k shows and asks for the first k steps (1 ... 14, 14 rounds).
    // Score by the longest path fully cleared, from SIMON_TABLE.
    "2026-12-11": {
      first: "path", path: 750, track: [0, 0], noTrack: true, scale: 1, dayTotal: null, tier: 2,
      pathPlay: { mode: "simon", grid: 3, rows: 4, steps: [14], start: 1, pts: [750], score: "table" }
    },
    // 12/15 (approved by Luke Dec 14): same plan as 12/11, Path Recall alone (Simon-style, 14 steps on a 3 x 4 grid, 750 by the table), after a guesstimate.
    "2026-12-15": {
      first: "path", path: 750, track: [0, 0], noTrack: true, scale: 1, dayTotal: null, tier: 2,
      pathPlay: { mode: "simon", grid: 3, rows: 4, steps: [14], start: 1, pts: [750], score: "table" }
    },
    // 12/19 (approved by Luke Dec 19): same plan as 12/15, Path Recall alone (Simon-style, 14 steps on a 3 x 4 grid, 750 by the table), after the Empire State Building guesstimate (250).
    "2026-12-19": {
      first: "path", path: 750, track: [0, 0], noTrack: true, scale: 1, dayTotal: null, tier: 2,
      pathPlay: { mode: "simon", grid: 3, rows: 4, steps: [14], start: 1, pts: [750], score: "table" }
    },
    // 12/25 (locked by Luke): Path Recall alone, Simon-style, 14 steps on a 3 x 4 grid, 1,000 by the table. No riddle.
    "2026-12-25": {
      first: "path", path: 1000, track: [0, 0], noTrack: true, scale: 1, dayTotal: null, tier: 2,
      pathPlay: { mode: "simon", grid: 3, rows: 4, steps: [14], start: 1, pts: [1000], score: "table" }
    },
    // 2027-01-01 draft: Path Recall alone, Simon-style, 14 steps on a 3 x 4 grid, 1,000 by the table. No riddle. Track the Dot stays off.
    "2027-01-01": {
      first: "path", path: 1000, track: [0, 0], noTrack: true, scale: 1, dayTotal: null, tier: 2,
      pathPlay: { mode: "simon", grid: 3, rows: 4, steps: [14], start: 1, pts: [1000], score: "table" }
    },
    // 12/14: Track the Dot alone (dotsOnly), 750 = 375 + 375, after the Dec 14 riddle. Difficulty = the hardened 12/06 Track the Dot.
    "2026-12-14": {
      first: "dots", dotsOnly: true, path: 0, track: [375, 375], scale: 1, dayTotal: null, tier: 2,
      // Partial credit (Luke, Dec 13): each 375-point round scores 375 for both dots, 150 for one dot, 0 for none.
      partial: [150],
      trackPlay: [
        { dots: 11, targets: 2, speed: 340, secs: 6.0, turnSecs: 1.4, weave: false },
        { dots: 13, targets: 2, speed: 370, secs: 6.5, turnSecs: 1.1, weave: false }
      ]
    },
  };
  // Current-format fallback (fallback-day.js) can schedule Track the Dot or Path Recall on a date that is not in DAY_SCORE.
  function specFor(key) {
    // Saturday 2026-12-26 is Reaction Tap alone. Track the Dot and Path Recall stay off, live and in preview.
    if (key === "2026-12-26") return null;
    // Sunday 2026-12-27 is Memory Match alone. Track the Dot stays off, live, preview, and admin.
    if (key === "2026-12-27") return null;
    // Monday 2026-12-28 is Slice It alone. Track the Dot and Path Recall stay off.
    if (key === "2026-12-28") return null;
    // Tuesday 2026-12-29 is City Street alone. Track the Dot and Path Recall stay off.
    if (key === "2026-12-29") return null;
    // Wednesday 2026-12-30 is Rule Breaker alone. Track the Dot and Path Recall stay off.
    if (key === "2026-12-30") return null;
    // Thursday 2026-12-31 is Memory Match alone. Track the Dot and Path Recall stay off.
    if (key === "2026-12-31") return null;
    // Saturday 2027-01-02 is Reaction Tap alone. Track the Dot and Path Recall stay off.
    if (key === "2027-01-02") return null;
    return DAY_SCORE[key] || (root.FallbackDay && typeof root.FallbackDay.eagleSpec === "function" ? root.FallbackDay.eagleSpec(key) : null) || null;
  }
  // Puzzle 1 kind. Cup Shuffle can never be scheduled on or after PATH_FROM.
  function firstKind(key, spec) {
    if (spec && spec.dotsOnly) return "dots"; // Dec 14: Track the Dot alone
    if (String(key) >= PATH_FROM) return "path";
    return spec && spec.first === "path" ? "path" : "cups";
  }
  function dayPlan(key) {
    const spec = specFor(key);
    if (!spec) return null;
    const scale = spec.scale == null ? 1 : spec.scale;
    const first = firstKind(key, spec);
    const firstRaw = first === "dots" ? 0 : first === "path" ? (spec.path != null ? spec.path : spec.cups) : spec.cups;
    const firstPts = Math.round(firstRaw * scale);
    const cups = first === "cups" ? firstPts : 0;
    const pathPts = first === "path" ? firstPts : 0;
    const track = (spec.track || [0, 0]).map(n => Math.round(n * scale));
    const pp = spec.pathPlay || PATH_DEFAULT;
    return {
      first: first, firstPts: firstPts, path: pathPts,
      pathPlay: first === "path" ? Object.assign({ grid: pp.grid || PATH_DEFAULT.grid, steps: (pp.steps || PATH_DEFAULT.steps).slice(), pts: (pp.pts || PATH_DEFAULT.pts).slice() }, pp.mode ? { mode: pp.mode } : {}, pp.start ? { start: pp.start } : {}, pp.rows ? { rows: pp.rows } : {}, pp.score ? { score: pp.score } : {}) : null,
      cups: cups, track: track, cap: firstPts + track.reduce((a, b) => a + b, 0), scale: scale,
      dayTotal: spec.dayTotal || null, tier: spec.tier == null ? 2 : spec.tier,
      n: spec.n == null ? null : spec.n,
      moves: spec.moves == null ? null : spec.moves, ms: spec.ms == null ? null : spec.ms,
      feints: spec.feints == null ? null : spec.feints,
      trackPlay: spec.trackPlay || null, noTrack: !!spec.noTrack, dotsOnly: !!spec.dotsOnly,
      partial: Array.isArray(spec.partial) ? spec.partial.slice() : null
    };
  }
  function playFor(key) {
    const plan = dayPlan(key);
    if (!plan) return null;
    const tier = plan.tier;
    const base = TIERS[tier];
    const cups = {
      tier: tier, n: plan.n != null ? plan.n : base.n,
      moves: plan.moves != null ? plan.moves : base.moves,
      ms: plan.ms != null ? plan.ms : base.ms,
      gap: base.gap, rot: base.rot, far: base.far,
      feints: plan.feints != null ? plan.feints : base.feints, pts: plan.cups
    };
    const track = [0, 1].map(i => {
      const b = TRACK[i];
      const over = (plan.trackPlay && plan.trackPlay[i]) || {};
      return {
        dots: over.dots != null ? over.dots : b.dots,
        targets: over.targets != null ? over.targets : b.targets,
        speed: over.speed != null ? over.speed : b.speed,
        secs: over.secs != null ? over.secs : b.secs,
        turnSecs: over.turnSecs != null ? over.turnSecs : (b.turnSecs || 0),
        weave: over.weave != null ? over.weave : !!b.weave,
        pts: plan.track[i]
      };
    });
    const path = plan.first === "path" ? pathSpec(plan.pathPlay, plan.path) : null;
    return { key: key, first: plan.first, tier: tier, cups: plan.first === "cups" ? cups : null, path: path, track: track, cap: plan.cap, dayTotal: plan.dayTotal, noTrack: !!plan.noTrack, dotsOnly: !!plan.dotsOnly, partial: plan.partial || null };
  }
  // Path Recall points. Round caps are explicit (150 for 8 steps, 225 for 10) and must add up to
  // the Path Recall total (375). Step values are whole numbers that add up exactly: the first
  // remainder steps get one extra point (8 steps: 6 x 19 + 2 x 18; 10 steps: 5 x 23 + 5 x 22).
  function pathSpec(pp, total) {
    const steps = pp.steps.slice();
    const pts = (pp.pts || []).slice();
    if (pts.length !== steps.length || pts.reduce((a, b) => a + b, 0) !== total) {
      throw new Error("Path Recall round points must add up to " + total);
    }
    const vals = steps.map((k, i) => {
      const base = Math.floor(pts[i] / k);
      const rem = pts[i] - base * k;
      const v = [];
      for (let j = 0; j < k; j++) v.push(j < rem ? base + 1 : base);
      return v;
    });
    const spec = { grid: pp.grid, steps: steps, pts: pts, vals: vals, total: total };
    if (pp.mode === "simon") {
      if (steps.length !== 1) throw new Error("Simon Path Recall is one path");
      spec.mode = "simon";
      spec.len = steps[0];
      spec.rows = pp.rows || pp.grid;
      if (pp.score === "table") spec.score = "table";
      spec.start = Math.max(1, Math.min(steps[0], pp.start || 1));
      spec.rounds = spec.len - spec.start + 1;
      // Re-split the total over the rounds actually played (the first remainder rounds get one extra point).
      const base = Math.floor(total / spec.rounds), rem = total - base * spec.rounds;
      const v = [];
      for (let j = 0; j < spec.rounds; j++) v.push(j < rem ? base + 1 : base);
      spec.vals = [v];
    }
    return spec;
  }
  // Simon path (12/11). grid = columns, rows = rows (defaults to a square grid). Its own named stream; the same day always gives the same path.
  // Luke: the squares do NOT have to connect. If the path is no longer than the grid, every square is distinct.
  // If it is longer (3x4 grid, 20 steps), squares may repeat freely (Luke, Dec 11: "allow repeats"), but never twice in a row.
  // Every square of the grid is used at least once (they are placed first, in random order).
  function planSimon(seed, grid, len, rows) {
    const g = grid || 5, cells = g * (rows || g);
    const r = rngFor(seed, "path-simon");
    const all = shuffle(r, Array.from({ length: cells }, (_, i) => i));
    if (len <= cells) return [all.slice(0, len)];
    // The extra steps were appended after the shuffled squares, so shuffle the tail positions back in, keeping
    // neighbours different: swap-free approach, just rebuild by drawing each step from the allowed squares with
    // the unused squares placed first.
    const order = shuffle(r, Array.from({ length: cells }, (_, i) => i));
    const out = [];
    const left = order.slice();
    while (out.length < len) {
      const prev = out.length ? out[out.length - 1] : -1;
      let sq;
      if (left.length) {
        const idx = left.findIndex(c => c !== prev);
        sq = idx >= 0 ? left.splice(idx, 1)[0] : left.shift();
      } else {
        sq = Math.floor(r() * cells);
        let guard = 0;
        while (sq === prev && guard++ < 100) sq = Math.floor(r() * cells);
      }
      out.push(sq);
    }
    return [out];
  }

  // ---------- Simon-style Path Recall (12/11) ----------
  // One fixed path of `len` squares. Round k lights and asks for the first (start + k - 1) squares.
  function simonShow(path, round, start) { return path.slice(0, (start || 1) + round - 1); }
  // Judge the taps so far in a round: "wrong" on the first mismatch, "done" when the whole prefix is tapped, else "more".
  function simonJudge(path, round, taps, start) {
    const want = simonShow(path, round, start);
    for (let i = 0; i < taps.length; i++) {
      if (i >= want.length || taps[i] !== want[i]) return { state: "wrong", correct: i };
    }
    return { state: taps.length >= want.length ? "done" : "more", correct: taps.length };
  }
  // Points for the longest path fully cleared: `cleared` squares (0 when round 1 was failed).
  function simonTableScore(cleared, max) {
    const raw = SIMON_TABLE[Math.max(0, Math.min(SIMON_TABLE.length - 1, cleared | 0))] || 0;
    const cap = (max == null || !isFinite(max)) ? 750 : Number(max);
    if (cap === 750) return raw;
    if ((cleared | 0) >= 14) return cap;
    return Math.round(raw * cap / 750);
  }
  // Points for finishing `done` rounds: the first `done` values of the one value list (a round is worth the value of its new square).
  function scoreSimon(vals, done) {
    const list = Array.isArray(vals[0]) ? vals[0] : vals;
    let pts = 0;
    for (let i = 0; i < done && i < list.length; i++) pts += list[i];
    return pts;
  }
  const played = dayPlan(DAY);
  TIERS[2].pts = played.cups;
  TRACK[0].pts = played.track[0];
  TRACK[1].pts = played.track[1];

  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function rngFor(seed, name) { return mulberry32(xmur3(seed + "|" + name)()); }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  function shuffle(r, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Monday 2026-12-21 is City Street, and Tuesday 2026-12-22 is Crowd Guess, so Track the Dot does not run those days.
  // Monday is City Street, Tuesday is Crowd Guess, and Wednesday is Rule Breaker, so Track the Dot / Path Recall stay off those days.
  function on(key) { if (key === "2026-12-21" || key === "2026-12-22" || key === "2026-12-23" || key === "2026-12-26" || key === "2026-12-27" || key === "2026-12-28" || key === "2026-12-29" || key === "2026-12-30" || key === "2026-12-31" || key === "2027-01-02") return false; return !!specFor(key); }
  function onEpoch(day) { return on(new Date(day * 864e5).toISOString().slice(0, 10)); }
  function roundPoints(key) {
    const pts = POINTS.slice();
    const plan = dayPlan(key || DAY);
    if (!plan) return pts;
    pts[0] = plan.firstPts;
    pts[3] = plan.track[0];
    pts[4] = plan.track[1];
    return pts;
  }
  // Live seeds already include the date ("eagleeye|YYYY-MM-DD"). Leave 11/26's seed alone.
  // A later day whose seed string does not already name that day gets the day appended.
  function playSeed(env) {
    const key = (env && env.day) || DAY;
    const base = String((env && env.seed) || "");
    if (!base) return "eagleeye|" + key;
    if (key === DAY || base.indexOf(key) >= 0) return base;
    return base + "|" + key;
  }
  function activePlay(env) { return playFor(env && env.day) || playFor(DAY); }
  function firstName(key) { const p = dayPlan(key); return p && p.dotsOnly ? "Track the Dot" : p && p.first === "path" ? "Path Recall" : "Cup Shuffle"; }
  function firstHow(key, es) {
    const p = dayPlan(key);
    if (p && p.dotsOnly) return es ? DOT_HOW_ES : DOT_HOW;
    if (p && p.first === "path") {
      if (p.pathPlay && p.pathPlay.mode === "simon") return es ? PATH_HOW_SIMON_ES : PATH_HOW_SIMON;
      return es ? PATH_HOW_ES : PATH_HOW;
    }
    return es ? CUPS_HOW_ES : CUPS_HOW;
  }

  // ---------- Path Recall ----------
  // A self-avoiding walk on the grid through side-by-side squares (no diagonals, no square twice).
  // Each round draws from its own named stream, so the same day always gives the same three paths.
  function neighbors(cell, g) {
    const r = Math.floor(cell / g), c = cell % g, out = [];
    if (r > 0) out.push(cell - g);
    if (r < g - 1) out.push(cell + g);
    if (c > 0) out.push(cell - 1);
    if (c < g - 1) out.push(cell + 1);
    return out;
  }
  function walk(r, g, len, avoidStart) {
    const starts = shuffle(r, Array.from({ length: g * g }, (_, i) => i)).filter(i => i !== avoidStart);
    for (const start of starts) {
      const path = [start];
      const grow = () => {
        if (path.length >= len) return true;
        const opts = shuffle(r, neighbors(path[path.length - 1], g).filter(n => path.indexOf(n) < 0));
        for (const n of opts) {
          path.push(n);
          if (grow()) return true;
          path.pop();
        }
        return false;
      };
      if (grow()) return path;
    }
    return null;
  }
  function planPath(seed, grid, steps) {
    const g = grid || PATH_DEFAULT.grid;
    const out = [];
    (steps || PATH_DEFAULT.steps).forEach((len, i) => {
      const r = rngFor(seed, "path-r" + i);
      // A new round never starts on the square the last round started on.
      const prev = out[i - 1];
      out.push(walk(r, g, len, prev ? prev[0] : -1));
    });
    return out;
  }
  // Partial credit: each square tapped in the right order scores; the first wrong tap ends the round.
  // vals is the per-step value list for the round (a plain number means every step is worth that).
  function scorePath(path, taps, vals) {
    let ok = 0, pts = 0;
    for (let i = 0; i < path.length && i < taps.length; i++) {
      if (taps[i] !== path[i]) break;
      ok++;
      pts += Array.isArray(vals) ? vals[i] : vals;
    }
    return { correct: ok, pts: pts, perfect: ok === path.length };
  }

  function applyMove(ball, m) {
    if (m.t === "swap") { if (ball === m.a) return m.b; if (ball === m.b) return m.a; return ball; }
    if (m.t === "rot") {
      const i = m.i;
      if (ball < i || ball > i + 2) return ball;
      if (m.dir === 1) return ball === i + 2 ? i : ball + 1;
      return ball === i ? i + 2 : ball - 1;
    }
    return ball;
  }
  function makeMoves(r, T, ballSlot) {
    const n = T.n, moves = [];
    let ball = ballSlot, last = "", rep = 0, real = 0;
    const feintAt = [];
    for (let k = 0; k < T.feints; k++) feintAt.push(ri(r, 3, T.moves - 2));
    while (real < T.moves) {
      while (feintAt.includes(real)) {
        feintAt.splice(feintAt.indexOf(real), 1);
        const a = ri(r, 0, n - 2);
        moves.push({ t: "feint", kind: "swap", a: a, b: a + 1, front: r() < 0.5 });
      }
      const x = r();
      let m;
      if (x < T.rot && n >= 3) m = { t: "rot", i: ri(r, 0, n - 3), dir: r() < 0.5 ? 1 : -1, front: r() < 0.5 };
      else if (x < T.rot + T.far && n >= 4) {
        const pairs = [];
        for (let a = 0; a < n; a++) for (let b = a + 3; b < n; b++) pairs.push([a, b]);
        const withBall = pairs.filter(p => p[0] === ball || p[1] === ball);
        const pool = (withBall.length && r() < 0.5) ? withBall : pairs;
        const p = pool[Math.floor(r() * pool.length)];
        m = { t: "swap", a: p[0], b: p[1], front: r() < 0.5, far: true };
      } else {
        let a, b;
        if (r() < 0.55) { a = ball; do { b = ri(r, 0, n - 1); } while (b === a || Math.abs(b - a) > 2); }
        else { a = ri(r, 0, n - 1); do { b = ri(r, 0, n - 1); } while (b === a || Math.abs(b - a) > 2); }
        if (a > b) { const s = a; a = b; b = s; }
        m = { t: "swap", a: a, b: b, front: r() < 0.5 };
      }
      const k = JSON.stringify([m.t, m.a, m.b, m.i]);
      if (k === last) { rep++; if (rep >= 2) continue; } else rep = 0;
      last = k;
      moves.push(m); ball = applyMove(ball, m); real++;
    }
    return { moves: moves, finalSlot: ball };
  }
  function planCup(seed, tier, spec) {
    const T = spec || TIERS[tier];
    const tr = rngFor(seed, "cups-tier" + tier);
    const startSlot = ri(tr, 0, T.n - 1);
    const plan = makeMoves(tr, T, startSlot);
    return { tier: tier, n: T.n, startSlot: startSlot, moves: plan.moves, finalSlot: plan.finalSlot };
  }
  function replayBall(start, moves) {
    let ball = start;
    for (let i = 0; i < moves.length; i++) ball = applyMove(ball, moves[i]);
    return ball;
  }
  // Cups as physical objects. The ball stays with the cup that covered it.
  function replayCups(n, start, moves) {
    const at = [];
    for (let i = 0; i < n; i++) at.push(i);
    const ballCup = start;
    for (let k = 0; k < moves.length; k++) {
      const m = moves[k];
      if (m.t === "swap") { const ca = at[m.a]; at[m.a] = at[m.b]; at[m.b] = ca; }
      else if (m.t === "rot") {
        const i = m.i, c0 = at[i], c1 = at[i + 1], c2 = at[i + 2];
        if (m.dir === 1) { at[i] = c2; at[i + 1] = c0; at[i + 2] = c1; }
        else { at[i] = c1; at[i + 1] = c2; at[i + 2] = c0; }
      }
    }
    return at.indexOf(ballCup);
  }
  // Track the Dot is all-or-nothing on every day, including 12/06's 2-target and 3-target rounds:
  // every orange dot, or 0. `play` is optional; tests and older days use the default TRACK table.
  function scoreTrack(hits, round, play) {
    const R = (play && play.track && play.track[round]) || TRACK[round];
    if (hits === R.targets) return R.pts;
    // Dec 14 only (plan.partial): one of the two dots found scores partial[0] (150); none scores 0.
    if (play && Array.isArray(play.partial) && hits > 0 && hits < R.targets && Number.isFinite(play.partial[hits - 1])) return play.partial[hits - 1];
    return 0;
  }
  // A second tap inside this window on the same spot is the rest of a double tap, not a new dot.
  // A quick tap on a different dot (two fingers, or a fast second tap) counts. When no tap point is
  // given the old rule applies: any tap inside the window is dropped.
  const DOUBLE_MS = 300, DOUBLE_NEAR = 20;
  function isDoubleTap(state, now, x, y) {
    if (state.lastAt == null || now - state.lastAt >= DOUBLE_MS) return false;
    if (!Number.isFinite(x) || !Number.isFinite(y) || state.lastX == null) return true;
    return Math.hypot(x - state.lastX, y - state.lastY) < DOUBLE_NEAR;
  }
  function trackPick(state, index, now, x, y) {
    if (index < 0 || !Number.isFinite(now)) return false;
    if (isDoubleTap(state, now, x, y)) return false;
    if (state.picks.indexOf(index) >= 0) return false;
    state.picks.push(index);
    state.lastAt = now;
    state.lastX = Number.isFinite(x) ? x : null;
    state.lastY = Number.isFinite(y) ? y : null;
    return true;
  }

  function cupSVG(id) {
    return `<svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <linearGradient id="body${id}" x1="0" x2="1" y1="0" y2="0">
   <stop offset="0" stop-color="#5e0d12"/><stop offset=".12" stop-color="#9d1820"/><stop offset=".3" stop-color="#d4323a"/>
   <stop offset=".42" stop-color="#ef5a5f"/><stop offset=".55" stop-color="#d22f37"/><stop offset=".82" stop-color="#8e141c"/><stop offset="1" stop-color="#4a0a0e"/>
  </linearGradient>
  <linearGradient id="rim${id}" x1="0" x2="1" y1="0" y2="0">
   <stop offset="0" stop-color="#6a1016"/><stop offset=".3" stop-color="#e2474e"/><stop offset=".42" stop-color="#ff8a8c"/>
   <stop offset=".6" stop-color="#d33a41"/><stop offset="1" stop-color="#52090e"/>
  </linearGradient>
  <radialGradient id="top${id}" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#e6474e"/><stop offset="1" stop-color="#7d1118"/></radialGradient>
  <linearGradient id="spec${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".7" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="shade${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
 </defs>
 <path d="M23 12 L9 101 Q50 113 91 101 L77 12 Z" fill="url(#body${id})"/>
 <path d="M23 12 L9 101 Q50 113 91 101 L77 12 Z" fill="url(#shade${id})"/>
 <path d="M20.5 32 Q50 38 79.5 32" fill="none" stroke="#3d070b" stroke-opacity=".35" stroke-width="1.4"/>
 <path d="M20.3 34 Q50 40 79.7 34" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>
 <path d="M17.5 52 Q50 59 82.5 52" fill="none" stroke="#3d070b" stroke-opacity=".3" stroke-width="1.4"/>
 <path d="M17.3 54 Q50 61 82.7 54" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1"/>
 <path d="M10.5 92 Q50 103 89.5 92 L91.5 103 Q50 116 8.5 103 Z" fill="url(#rim${id})"/>
 <path d="M8.5 103 Q50 116 91.5 103" fill="none" stroke="#3a0609" stroke-width="1.6" stroke-opacity=".7"/>
 <path d="M33 16 L27 90 Q31 91.5 35 92 L39 17 Z" fill="url(#spec${id})" opacity=".55"/>
 <path d="M70 16 L78 92 Q76 93 74 93.5 L67 17 Z" fill="#fff" opacity=".07"/>
 <ellipse cx="50" cy="12" rx="27" ry="5.5" fill="url(#top${id})" stroke="#4a0a0e" stroke-width=".8"/>
 <ellipse cx="45" cy="11" rx="12" ry="1.8" fill="#fff" opacity=".22"/>
</svg>`;
  }

  // Play clock: performance.now() that stands still while the page is hidden (app switch, lock
  // screen, another tab) and skips any long freeze where the browser suspended the page without
  // an event. Cups and dots never move, and the "remember" highlight never runs out, while the
  // player cannot see them.
  const FREEZE_MS = 1000;
  function rawNow() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  function pageHidden() { return typeof document !== "undefined" && document.visibilityState === "hidden"; }
  function makeClock() {
    let off = 0, hidAt = null, last = rawNow();
    if (pageHidden()) hidAt = last;
    function sync() {
      const t = rawNow();
      if (pageHidden()) { if (hidAt == null) hidAt = t; }
      else if (hidAt != null) { off += t - hidAt; hidAt = null; }
      last = t;
    }
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", sync);
    return {
      now() {
        const t = rawNow();
        if (hidAt != null) { if (pageHidden()) return hidAt - off; sync(); return t - off; }
        if (pageHidden()) { sync(); return t - off; }
        if (t - last > FREEZE_MS) off += t - last - 50;
        last = t;
        return t - off;
      },
      paused() { return hidAt != null || pageHidden(); },
      stop() { if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("visibilitychange", sync); }
    };
  }
  let clock = makeClock();
  // A wait that only counts time the page is visible.
  const sleep = ms => {
    const end = clock.now() + ms;
    return new Promise(res => {
      const check = () => {
        const left = end - clock.now();
        if (left <= 0) { res(); return; }
        setTimeout(check, Math.min(100, Math.max(16, left)));
      };
      setTimeout(check, Math.min(100, Math.max(16, ms)));
    });
  };
  const ease = t => -(Math.cos(Math.PI * t) - 1) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  // If requestAnimationFrame never fires (backgrounded WebViews, some in-app browsers),
  // fall back to setTimeout so the round does not hang on a blank stage.
  function waitFrame(ms) {
    return new Promise(res => {
      let done = false;
      const finish = () => { if (done) return; done = true; res(); };
      const t = setTimeout(finish, ms == null ? 1000 : ms);
      try {
        requestAnimationFrame(() => { clearTimeout(t); finish(); });
      } catch (e) { clearTimeout(t); finish(); }
    });
  }
  // Progress follows the play clock, so a swap that was mid-way when the player switched apps
  // carries on from the same spot instead of snapping to the end. Frames draw it; a 100 ms timer
  // keeps it going if the browser stops delivering frames, so a tween can never hang.
  function tween(ms, fn) {
    return new Promise(res => {
      const t0 = clock.now();
      let done = false, raf = 0, timer = 0;
      function f() {
        if (done) return;
        clearTimeout(timer);
        try { cancelAnimationFrame(raf); } catch (e) {}
        if (clock.paused()) { schedule(); return; }
        const t = ms > 0 ? Math.min(1, (clock.now() - t0) / ms) : 1;
        fn(t);
        if (t >= 1) { done = true; res(); return; }
        schedule();
      }
      function schedule() {
        timer = setTimeout(f, 100);
        try { raf = requestAnimationFrame(f); } catch (e) {}
      }
      schedule();
    });
  }
  function setPhase(p) {
    if (typeof document !== "undefined") document.body.dataset.phase = p;
    if (root.PERC) root.PERC.phase = p;
  }
  function node(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function reducedMotion() {
    try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }
  function waitBtn(env, body, label) {
    return new Promise(res => { env.nextBtn(env.actionBar(body), label, res); });
  }
  function bindTap(el, fn) {
    // Drop only the click that repeats the same touch inside 300 ms.
    // A later click, including one from assistive tech, still counts.
    const pending = [];
    const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
    const onPointer = ev => { pending.push(now()); fn(ev); };
    const onClick = ev => {
      const t = now();
      const i = pending.findIndex(at => t - at < 300);
      if (i >= 0) { pending.splice(i, 1); return; }
      for (let j = pending.length - 1; j >= 0; j--) if (t - pending[j] >= 300) pending.splice(j, 1);
      fn(ev);
    };
    el.addEventListener("pointerup", onPointer);
    el.addEventListener("click", onClick);
    return () => { el.removeEventListener("pointerup", onPointer); el.removeEventListener("click", onClick); };
  }

  // Dec 11: Path Recall is the only puzzle, so its header does not say "Puzzle 1 of 2".
  function soloPath(env) { const play = activePlay(env); return !!(play && play.noTrack); }
  function dotsOnly(env) { const play = activePlay(env); return !!(play && play.dotsOnly); }
  function puzzleLine(env, n, name, pts) {
    if (dotsOnly(env)) return env.tr(name) + " \u00b7 " + env.tr("{0} pts", String(pts)) + " \u00b7 " + env.tr("one submission");
    if (n === 1 && soloPath(env)) return env.tr(name) + " · " + env.tr("{0} pts", String(pts)) + " · " + env.tr("one submission");
    return env.tr("Puzzle {0} of 2{1} · {2} pts · one submission", String(n), " · " + env.tr(name), String(pts));
  }
  function openScreen(env, n, name, pts) {
    return env.screen(env.tr("Brain Teaser"), puzzleLine(env, n, name, pts));
  }
  function trackCue(env, n, phase) {
    if (phase === "remember") {
      if (n <= 1) return env.tr("Remember the orange dot");
      if (n === 2) return env.tr("Remember both orange dots");
      return env.tr("Remember the three orange dots");
    }
    if (phase === "follow") return n <= 1 ? env.tr("Follow it…") : env.tr("Follow them…");
    if (n <= 1) return env.tr("Tap the dot");
    if (n === 2) return env.tr("Tap both dots");
    return env.tr("Tap all three dots");
  }
  async function howto(env, kind) {
    if (env && env.skipHowto) return; // first-time intro card (or an already-seen one) covers the rules
    setPhase(kind === "cups" ? "howto-cups" : kind === "path" ? "howto-path" : "howto-dot");
    const play0 = activePlay(env);
    const simon = kind === "path" && play0 && play0.path && play0.path.mode === "simon";
    const lines = kind === "cups" ? CUPS_HOW : kind === "path" ? (simon ? PATH_HOW_SIMON : PATH_HOW) : DOT_HOW;
    const slot = kind === "dot" && !dotsOnly(env) ? 2 : 1;
    const name = kind === "cups" ? "Cup Shuffle" : kind === "path" ? "Path Recall" : "Track the Dot";
    const play = activePlay(env);
    const max = kind === "cups" ? play.cups.pts : kind === "path" ? play.path.total : play.track[0].pts + play.track[1].pts;
    const body = openScreen(env, slot, name, max);
    const p = node("p", "prompt");
    p.textContent = lines.map(line => env.tr(line)).join(" ");
    body.append(p);
    if (kind === "dot" && play && Array.isArray(play.partial)) {
      const rule = node("p", "ee-sub ee-partial");
      rule.textContent = env.tr("Two rounds. In each round, finding both orange dots scores {0}, finding one scores {1}, and finding none scores 0.",
        String(play.track[0].pts), String(play.partial[0]));
      body.append(rule);
    }
    if (simon) {
      const more = node("p", "ee-sub pr-howto");
      more.textContent = play.path.score === "table"
        ? (play.path.start === 1
          ? env.tr("Round 1 shows 1 square, round 2 shows 2, and so on up to {0} squares ({1} rounds). The squares can jump anywhere, and a square can light up again later. Tap the whole path each round. Your score depends on the longest path you clear: 1 square = {2} points, up to {3} for all {0}.", String(play.path.len), String(play.path.rounds), String(simonTableScore(1, play.path.total)), String(play.path.total))
          : env.tr("Round 1 shows the first {0} squares, round 2 the first {1}, and so on up to {2} squares ({3} rounds). The squares can jump anywhere, and a square can light up again later. Tap the whole path each round. Your score depends on the longest path you clear: {4} squares = {5} points, up to {6} for all {2}.", String(play.path.start), String(play.path.start + 1), String(play.path.len), String(play.path.rounds), String(play.path.start), String(simonTableScore(play.path.start, play.path.total)), String(play.path.total)))
        : env.tr("Round 1 shows the first {0} squares, round 2 the first {1}, and so on up to {2} squares ({3} rounds). The squares can jump anywhere on the grid. Tap the whole path each round. Every round you finish scores.", String(play.path.start), String(play.path.start + 1), String(play.path.len), String(play.path.rounds));
      body.append(more);
    } else if (kind === "path") {
      const more = node("p", "ee-sub pr-howto");
      more.textContent = env.tr("{0} rounds: {1} steps ({2} pts). Every square in the right order scores. A wrong tap ends the round.",
        String(play.path.steps.length), play.path.steps.join(" / "), play.path.pts.join(" / "));
      body.append(more);
    }
    if (env.scheduleFit) env.scheduleFit();
    await waitBtn(env, body, env.tr("Start"));
  }

  async function cupRound(env, tier, idx) {
    const play = activePlay(env);
    const useDay = !!(play && play.tier === tier);
    const R = useDay ? play.cups : TIERS[tier];
    const plan = planCup(playSeed(env), tier, useDay ? R : null);
    const dbg = { tier: tier, n: R.n, startSlot: plan.startSlot, moves: plan.moves, finalSlot: plan.finalSlot, picked: null, correct: null, domFinalSlot: null, rank: null };
    root.PERC.debug.cups.push(dbg);
    setPhase("cups-" + idx + "-show");
    const body = openScreen(env, 1, "Cup Shuffle", R.pts);
    const stage = node("div", "ee-stage");
    stage.setAttribute("data-ee-logic", String(plan.finalSlot));
    const mat = node("div", "ee-mat");
    stage.append(mat);
    const st = node("div", "ee-status");
    st.textContent = env.tr("Watch the ball");
    const sub = node("div", "ee-sub");
    body.append(stage, st, sub);
    if (env.scheduleFit) env.scheduleFit();
    await waitFrame(1000);
    await waitFrame(1000);
    const n = R.n;
    let needLayout = false;
    let G = {};
    let animating = false;
    function geom() {
      const w = stage.clientWidth || stage.getBoundingClientRect().width || 320;
      const pad = 8, spc = (w - 2 * pad) / n;
      const W = Math.min(96, spc * 0.86), H = W * 1.2, L = W * 0.62, D = Math.max(12, W * 0.3);
      const bottomPad = D * 1.3 + 20, top = Math.max(L, D * 1.2) + 16;
      const hh = Math.round(top + H + bottomPad);
      stage.style.height = hh + "px";
      const X = [];
      for (let i = 0; i < n; i++) X.push(pad + spc * (i + 0.5));
      const base = hh - bottomPad;
      mat.style.top = (base - W * 0.42) + "px";
      mat.style.bottom = "6px";
      mat.style.height = "auto";
      G = { w: w, hh: hh, W: W, H: H, X: X, base: base, L: L, D: D };
    }
    geom();
    if (!(stage.clientWidth || (stage.getBoundingClientRect && stage.getBoundingClientRect().width))) {
      const t0 = Date.now();
      while (Date.now() - t0 < 800) {
        await waitFrame(200);
        geom();
        if (stage.clientWidth || (stage.getBoundingClientRect && stage.getBoundingClientRect().width)) break;
      }
      geom();
    }
    const ballEl = node("div", "ee-ball");
    stage.append(ballEl);
    const mark = node("div", "ee-pick");
    mark.hidden = true;
    stage.append(mark);
    const cups = [];
    const ballSlot = plan.startSlot;
    for (let i = 0; i < n; i++) {
      const c = { id: i, slot: i, x: G.X[i], lift: G.L, depth: 0, s: 1, z: 10, dim: 0 };
      c.sh = node("div", "ee-shadow");
      stage.append(c.sh);
      c.el = node("div", "ee-cup");
      c.el.dataset.cup = String(i);
      c.el.innerHTML = cupSVG("c" + idx + "_" + i);
      stage.append(c.el);
      cups.push(c);
    }
    const ballCup = cups[ballSlot];
    ballCup.el.dataset.ball = "1";
    const SOFT = reducedMotion();
    function render(c) {
      c.el.style.width = G.W + "px";
      c.el.style.height = G.H + "px";
      // Reduced motion keeps every swap and the ball reveal, but drops the size pulse and the dimming.
      const sc = SOFT ? 1 : c.s, dim = SOFT ? 0 : c.dim;
      c.el.style.transform = "translate(" + (c.x - G.W / 2) + "px," + (G.base - G.H - c.lift + c.depth) + "px) scale(" + sc + ")";
      c.el.style.zIndex = String(c.z);
      c.el.style.filter = dim ? "brightness(" + (1 - dim) + ")" : "";
      const lf = Math.min(1, c.lift / G.L), sw = G.W * (0.98 - 0.25 * lf) * sc, shh = sw * 0.22;
      c.sh.style.width = sw + "px";
      c.sh.style.height = shh + "px";
      c.sh.style.opacity = String(0.85 - 0.45 * lf);
      c.sh.style.transform = "translate(" + (c.x - sw / 2) + "px," + (G.base + c.depth - shh * 0.45) + "px)";
    }
    function renderBall(slot) {
      const d = G.W * 0.36;
      ballEl.style.width = ballEl.style.height = d + "px";
      ballEl.style.transform = "translate(" + (G.X[slot] - d / 2) + "px," + (G.base - d - 3) + "px)";
    }
    const renderAll = () => cups.forEach(render);
    renderAll();
    renderBall(ballSlot);
    let picked = null;
    function placeMark() {
      const d = G.W * 1.05;
      mark.style.width = d + "px";
      mark.style.height = (d * 0.3) + "px";
      mark.style.transform = "translate(" + (G.X[picked.slot] - d / 2) + "px," + (G.base - d * 0.15) + "px)";
    }
    function relayout() {
      // A resize during a swap (rotating the phone) is applied as soon as the swap ends.
      if (animating) { needLayout = true; return; }
      needLayout = false;
      geom();
      cups.forEach(c => { c.x = G.X[c.slot]; });
      renderAll();
      renderBall(ballCup.slot);
      if (picked) placeMark();
    }
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(relayout) : null;
    if (ro) ro.observe(stage);
    const ms = R.ms, gap = R.gap;
    const reset = list => list.forEach(c => { c.depth = 0; c.s = 1; c.z = 10; c.dim = 0; });
    const at = s => cups.find(c => c.slot === s);
    await sleep(1300);
    st.textContent = env.tr("Keep your eye on it");
    animating = true;
    await tween(480, t => { const e = ease(t); cups.forEach(c => { c.lift = G.L * (1 - e); render(c); }); });
    animating = false;
    ballEl.style.visibility = "hidden";
    await sleep(350);
    setPhase("cups-" + idx + "-shuffle");
    st.textContent = env.tr("Shuffling…");
    sub.textContent = "";
    function frontBack(front, back, D, arc) {
      front.depth = D * arc; front.s = 1 + 0.10 * arc; front.z = 30;
      back.depth = -D * 0.85 * arc; back.s = 1 - 0.12 * arc; back.z = 5; back.dim = 0.22 * arc;
    }
    for (let k = 0; k < plan.moves.length; k++) {
      const m = plan.moves[k];
      animating = true;
      if (m.t === "swap") {
        const a = at(m.a), b = at(m.b), xa = G.X[m.a], xb = G.X[m.b];
        const front = m.front ? a : b, back = m.front ? b : a, dist = m.b - m.a;
        const D = G.D * (dist > 1 ? 1.25 : 1), dur = ms * (dist >= 3 ? 1.35 : dist === 2 ? 1.15 : 1);
        await tween(dur, t => {
          const e = ease(t), arc = Math.sin(Math.PI * e);
          a.x = lerp(xa, xb, e); b.x = lerp(xb, xa, e);
          frontBack(front, back, D, arc); render(a); render(b);
        });
        reset([a, b]); a.slot = m.b; b.slot = m.a; a.x = xb; b.x = xa; render(a); render(b);
      } else if (m.t === "rot") {
        const i = m.i, c0 = at(i), c1 = at(i + 1), c2 = at(i + 2);
        const plan3 = m.dir === 1 ? [[c0, i, i + 1], [c1, i + 1, i + 2], [c2, i + 2, i]] : [[c0, i, i + 2], [c1, i + 1, i], [c2, i + 2, i + 1]];
        const long = m.dir === 1 ? c2 : c0, shorts = plan3.map(p => p[0]).filter(c => c !== long);
        await tween(ms * 1.35, t => {
          const e = ease(t), arc = Math.sin(Math.PI * e);
          plan3.forEach(([c, s0, s1]) => { c.x = lerp(G.X[s0], G.X[s1], e); });
          if (m.front) {
            long.depth = G.D * 1.2 * arc; long.s = 1 + 0.1 * arc; long.z = 30;
            shorts.forEach(c => { c.depth = -G.D * 0.6 * arc; c.s = 1 - 0.08 * arc; c.z = 6; c.dim = 0.15 * arc; });
          } else {
            long.depth = -G.D * 1.05 * arc; long.s = 1 - 0.13 * arc; long.z = 5; long.dim = 0.22 * arc;
            shorts.forEach(c => { c.depth = G.D * 0.5 * arc; c.s = 1 + 0.05 * arc; c.z = 25; });
          }
          plan3.forEach(p => render(p[0]));
        });
        reset([c0, c1, c2]);
        plan3.forEach(([c, , s1]) => { c.slot = s1; c.x = G.X[s1]; render(c); });
      } else if (m.t === "feint" && m.kind === "swap") {
        const a = at(m.a), b = at(m.b), xa = G.X[m.a], xb = G.X[m.b];
        await tween(ms * 1.1, t => {
          const e = 0.35 * Math.sin(Math.PI * ease(t));
          a.x = lerp(xa, xb, e); b.x = lerp(xb, xa, e);
          a.lift = 0; b.lift = 0; render(a); render(b);
        });
        reset([a, b]); a.x = xa; b.x = xb; a.lift = 0; b.lift = 0; render(a); render(b);
      }
      animating = false;
      if (needLayout) relayout();
      if (gap) await sleep(gap);
    }
    dbg.domFinalSlot = ballCup.slot;
    const rank = cups.slice().sort((a, b) => a.x - b.x).indexOf(ballCup);
    dbg.rank = rank;
    stage.setAttribute("data-ee-final", String(ballCup.slot));
    stage.setAttribute("data-ee-rank", String(rank));
    if (ballCup.slot !== plan.finalSlot || rank !== plan.finalSlot) console.error("cup slot mismatch", { dom: ballCup.slot, rank: rank, logic: plan.finalSlot });
    setPhase("cups-" + idx + "-pick");
    st.textContent = env.tr("Tap the cup with the ball");
    picked = await new Promise(res => {
      let done = false;
      const keys = [];
      const finish = cup => {
        if (done) return;
        done = true;
        cups.forEach(c => { c.el.tabIndex = -1; c.el.removeAttribute("role"); if (c.el.blur) c.el.blur(); });
        off();
        keys.forEach(fn => fn());
        res(cup);
      };
      const off = bindTap(stage, ev => {
        const rc = stage.getBoundingClientRect();
        const x = ev.clientX - rc.left;
        let best = cups[0];
        cups.forEach(c => { if (Math.abs(c.x - x) < Math.abs(best.x - x)) best = c; });
        finish(best);
      });
      cups.forEach(c => {
        c.el.setAttribute("role", "button");
        c.el.tabIndex = 0;
        const cupName = env.tr("Cup {0} of {1}", String(c.slot + 1), String(R.n));
        c.el.setAttribute("aria-label", cupName);
        c.el.style.pointerEvents = "auto";
        const cap = document.createElement("span");
        cap.className = "sr-only";
        cap.textContent = cupName;
        c.el.append(cap);
        const onKey = ev => {
          if (ev.key !== "Enter" && ev.key !== " ") return;
          ev.preventDefault();
          finish(c);
        };
        c.el.addEventListener("keydown", onKey);
        keys.push(() => c.el.removeEventListener("keydown", onKey));
      });
    });
    const correct = picked === ballCup;
    dbg.picked = picked.slot;
    dbg.correct = correct;
    placeMark();
    mark.classList.toggle("bad", !correct);
    mark.hidden = false;
    renderBall(ballCup.slot);
    ballEl.style.visibility = "visible";
    animating = true;
    await tween(380, t => { picked.lift = G.L * ease(t); render(picked); });
    const others = cups.filter(c => c !== picked);
    await tween(380, t => { others.forEach(c => { c.lift = G.L * ease(t); render(c); }); });
    animating = false;
    setPhase("cups-" + idx + "-reveal");
    st.textContent = correct ? env.tr("Got it! +{0}", String(R.pts)) : env.tr("Not that one");
    st.classList.toggle("ok", correct);
    st.classList.toggle("no", !correct);
    sub.textContent = correct ? env.tr("You tracked the ball the whole way.") : env.tr("The ball ended up under a different cup.");
    if (ro) ro.disconnect();
    return { pts: correct ? R.pts : 0, body: body };
  }

  async function pathRound(env, idx) {
    const play = activePlay(env);
    const P = play.path;
    if (!env._paths) env._paths = planPath(playSeed(env), P.grid, P.steps);
    const path = env._paths[idx];
    const g = P.grid, len = path.length, cap = P.pts[idx];
    const dbg = { path: path.slice(), taps: [], correct: 0, pts: 0 };
    root.PERC.debug.path.push(dbg);
    setPhase("path-" + idx + "-show");
    const body = openScreen(env, 1, "Path Recall", P.total);
    const head = node("div", "ee-sub pr-round");
    head.textContent = env.tr("Round {0} of {1}", String(idx + 1), String(P.steps.length)) + " · " + env.tr("{0} steps", String(len)) + " · " + env.tr("{0} pts", String(cap));
    const grid = node("div", "pr-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", env.tr("Path grid"));
    grid.style.gridTemplateColumns = "repeat(" + g + ", 1fr)";
    const cells = [];
    for (let i = 0; i < g * g; i++) {
      const b = node("button", "pr-cell");
      b.type = "button";
      b.dataset.cell = String(i);
      b.setAttribute("aria-label", env.tr("Row {0}, column {1}", String(Math.floor(i / g) + 1), String(i % g + 1)));
      b.disabled = true;
      cells.push(b);
      grid.append(b);
    }
    const st = node("div", "ee-status");
    st.setAttribute("aria-live", "polite");
    st.textContent = env.tr("Watch the path…");
    const sub = node("div", "ee-sub");
    body.append(head, grid, st, sub);
    if (env.scheduleFit) env.scheduleFit();
    await sleep(700);
    const ON = 400, GAP = 120;
    for (let k = 0; k < len; k++) {
      const c = cells[path[k]];
      c.classList.add("lit");
      await sleep(ON);
      c.classList.remove("lit");
      await sleep(GAP);
    }
    setPhase("path-" + idx + "-pick");
    st.textContent = env.tr("Your turn: tap the path");
    sub.textContent = env.tr("{0} more", String(len));
    const taps = [];
    await new Promise(res => {
      let over = false;
      const end = () => { if (over) return; over = true; cells.forEach(c => { c.disabled = true; }); res(); };
      cells.forEach((c, i) => {
        c.disabled = false;
        c.addEventListener("click", () => {
          if (over || c.classList.contains("ok")) return;
          const want = path[taps.length];
          taps.push(i);
          if (i === want) {
            c.classList.add("ok");
            c.textContent = String(taps.length);
            const left = len - taps.length;
            if (left <= 0) end();
            else sub.textContent = left === 1 ? env.tr("One more") : env.tr("{0} more", String(left));
          } else {
            c.classList.add("bad");
            end();
          }
        });
      });
    });
    const score = scorePath(path, taps, P.vals[idx]);
    const pts = Math.min(cap, score.pts);
    dbg.taps = taps.slice(); dbg.correct = score.correct; dbg.pts = pts;
    // Reveal the whole path with step numbers; squares the player missed get an outline.
    path.forEach((cell, k) => {
      const c = cells[cell];
      if (!c.classList.contains("ok")) { c.classList.add("miss"); c.textContent = String(k + 1); }
    });
    setPhase("path-" + idx + "-reveal");
    const roundNo = String(idx + 1);
    st.textContent = score.perfect
      ? env.tr("Round {0} · Perfect path! +{1}", roundNo, String(pts))
      : env.tr("Round {0} · {1} of {2} steps · +{3}", roundNo, String(score.correct), String(len), String(pts));
    st.classList.toggle("ok", score.perfect);
    st.classList.toggle("no", !score.perfect);
    sub.textContent = env.tr("The numbers show the path.");
    return { pts: pts, body: body };
  }

  // Simon-style Path Recall (12/11). One screen, one fixed path. Round k lights squares 1..k, then the player taps them back.
  // A finished round moves straight on to the next one; the first wrong tap (or finishing all rounds) ends the puzzle.
  async function pathSimon(env) {
    const play = activePlay(env);
    const P = play.path;
    if (!env._paths) env._paths = planSimon(playSeed(env), P.grid, P.len, P.rows);
    const path = env._paths[0];
    const g = P.grid, rows = P.rows || P.grid, N = P.rounds, S = P.start;
    const dbg = { path: path.slice(), mode: "simon", taps: [], rounds: [], done: 0, correct: 0, pts: 0 };
    root.PERC.debug.path.push(dbg);
    setPhase("path-simon-show");
    const body = openScreen(env, 1, "Path Recall", P.total);
    const head = node("div", "ee-sub pr-round");
    const grid = node("div", "pr-grid pr-grid-" + g + " pr-grid-" + g + "x" + rows);
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", env.tr("Path grid"));
    grid.style.gridTemplateColumns = "repeat(" + g + ", 1fr)";
    const cells = [];
    for (let i = 0; i < g * rows; i++) {
      const b = node("button", "pr-cell");
      b.type = "button";
      b.dataset.cell = String(i);
      b.setAttribute("aria-label", env.tr("Row {0}, column {1}", String(Math.floor(i / g) + 1), String(i % g + 1)));
      b.disabled = true;
      cells.push(b);
      grid.append(b);
    }
    const st = node("div", "ee-status");
    st.setAttribute("aria-live", "polite");
    const sub = node("div", "ee-sub");
    body.append(head, grid, st, sub);
    if (env.scheduleFit) env.scheduleFit();
    const stepsLabel = k => (S + k - 1) === 1 ? env.tr("1 step") : env.tr("{0} steps", String(S + k - 1));
    const reset = () => cells.forEach(c => { c.className = "pr-cell"; c.textContent = ""; c.disabled = true; });
    const ON = 374, GAP = 121;
    const flashTimers = new Map();
    const flash = c => {
      if (flashTimers.has(c)) clearTimeout(flashTimers.get(c));
      c.classList.remove("tap");
      void c.offsetWidth;
      c.classList.add("tap");
      flashTimers.set(c, setTimeout(() => { c.classList.remove("tap"); flashTimers.delete(c); }, 230));
    };
    let done = 0, failed = false, lastTap = { i: -1, at: -1e9 };
    await sleep(700);
    for (let round = 1; round <= N && !failed; round++) {
      reset();
      head.textContent = env.tr("Round {0} of {1}", String(round), String(N)) + " · " + stepsLabel(round);
      st.className = "ee-status";
      st.textContent = env.tr("Watch the path…");
      sub.textContent = "";
      setPhase("path-simon-" + round + "-show");
      for (const sq of simonShow(path, round, S)) {
        const c = cells[sq];
        c.classList.add("lit");
        await sleep(ON);
        c.classList.remove("lit");
        await sleep(GAP);
      }
      setPhase("path-simon-" + round + "-pick");
      st.textContent = env.tr("Your turn: tap the path");
      sub.textContent = env.tr("{0} more", String(S + round - 1));
      const taps = [];
      const verdict = await new Promise(res => {
        let over = false;
        const finish = v => { if (over) return; over = true; cells.forEach(c => { c.disabled = true; }); res(v); };
        cells.forEach((c, i) => {
          c.disabled = false;
          c.onclick = () => {
            if (over) return;
            // A square can appear twice in the path, so an already-green square may be tapped again later. Only drop a
            // repeat of the same square within 300 ms (a double tap), which can never be the next step.
            const now = (typeof performance !== "undefined" ? performance.now() : Date.now());
            if (lastTap.i === i && now - lastTap.at < 300) return;
            lastTap = { i: i, at: now };
            taps.push(i);
            const j = simonJudge(path, round, taps, S);
            if (j.state === "wrong") { c.classList.add("bad"); finish(j); return; }
            // Luke (Dec 11): tapped squares do NOT stay green with a number, because squares repeat. Brief flash, then neutral.
            flash(c);
            if (j.state === "done") { finish(j); return; }
            const left = (S + round - 1) - taps.length;
            sub.textContent = left === 1 ? env.tr("One more") : env.tr("{0} more", String(left));
          };
        });
      });
      dbg.taps = taps.slice();
      if (verdict.state === "wrong") {
        failed = true;
        dbg.correct = verdict.correct;
        revealPath(round, dbg.correct);
      } else {
        done = round;
        dbg.rounds.push(taps.slice());
        if (env.onRound) env.onRound(P.score === "table" ? simonTableScore(S + done - 1, P.total) : scoreSimon(P.vals, done));
        if (round < N) {
          st.className = "ee-status ok";
          st.textContent = env.tr("Round {0} done! +{1}", String(round), String(P.score === "table" ? simonTableScore(S + round - 1, P.total) : scoreSimon(P.vals, round)));
          sub.textContent = "";
          await sleep(900);
        }
      }
    }
    // End-of-game reveal: number the squares of the longest path reached. A square used more than once lists each of its
    // step numbers ("3·9"). The squares the player got right in the last round are green; the rest get an outline; a wrong tap stays red.
    function revealPath(upto, okCount) {
      cells.forEach(c => { c.classList.remove("tap", "ok"); });
      const shown = simonShow(path, upto, S), nums = {}, got = new Set();
      shown.forEach((sq, k) => { (nums[sq] = nums[sq] || []).push(k + 1); if (k < okCount) got.add(sq); });
      Object.keys(nums).forEach(sq => {
        const c = cells[sq];
        if (c.classList.contains("bad")) return;
        c.classList.add(got.has(Number(sq)) ? "ok" : "miss");
        c.textContent = nums[sq].join("·");
      });
    }
    const cleared = done > 0 ? S + done - 1 : 0;
    const pts = Math.min(P.total, P.score === "table" ? simonTableScore(cleared, P.total) : scoreSimon(P.vals, done));
    if (done >= N) revealPath(N, P.len);
    dbg.done = done; dbg.cleared = cleared; dbg.pts = pts;
    setPhase("path-simon-reveal");
    head.textContent = env.tr("Path Recall · +{0}", String(pts));
    if (done >= N) {
      st.className = "ee-status ok";
      st.textContent = env.tr("All {0} rounds · Perfect path! +{1}", String(N), String(pts));
      sub.textContent = "";
    } else {
      st.className = "ee-status no";
      st.textContent = P.score === "table"
        ? (cleared ? env.tr("Wrong square · cleared {0} squares · +{1}", String(cleared), String(pts)) : env.tr("Wrong square · +0"))
        : done === 1 ? env.tr("Wrong square · 1 round done · +{0}", String(pts)) : env.tr("Wrong square · {0} rounds done · +{1}", String(done), String(pts));
      sub.textContent = env.tr("The numbers show the path.");
    }
    return { pts: pts, body: body };
  }

  // Start positions and headings for the dots. The draw order is the same as it always was, so
  // earlier days' rounds are unchanged.
  function placeDots(rng, count, AW, AH, RAD) {
    const dots = [];
    let guard = 0;
    while (dots.length < count && guard++ < 5000) {
      const x = RAD + 6 + rng() * (AW - 2 * RAD - 12), y = RAD + 6 + rng() * (AH - 2 * RAD - 12);
      if (dots.every(d => Math.hypot(d.x - x, d.y - y) > RAD * 2 + 14)) { const a = rng() * Math.PI * 2; dots.push({ x: x, y: y, a: a }); }
    }
    return dots;
  }

  // Mid-run heading changes, only when a day sets turnSecs. A separate named stream keeps
  // this off the placement RNG, so past days that do not opt in are bit-for-bit unchanged.
  function planTrackSteer(seed, idx, nDots, targets, steps, DT, R) {
    const plan = [];
    const every = R && R.turnSecs > 0 ? Math.max(1, Math.round(R.turnSecs / DT)) : 0;
    if (!every) return plan;
    const r = rngFor(seed, "track-steer-" + idx);
    for (let s = every; s < steps; s += every) {
      const angles = [];
      for (let i = 0; i < nDots; i++) angles.push((r() * 2 - 1) * Math.PI * 0.75);
      const weaveTo = R.weave && targets.length ? targets[Math.floor(r() * targets.length)] : -1;
      let weaver = -1;
      if (R.weave) {
        const decoys = [];
        for (let i = 0; i < nDots; i++) if (targets.indexOf(i) < 0) decoys.push(i);
        if (decoys.length) weaver = decoys[Math.floor(r() * decoys.length)];
      }
      plan[s] = { angles: angles, weaveTo: weaveTo, weaver: weaver };
    }
    return plan;
  }
  function applyTrackSteer(dots, targets, turn, speed) {
    if (!turn) return;
    dots.forEach((d, i) => {
      const a = Math.atan2(d.vy, d.vx) + turn.angles[i];
      d.vx = Math.cos(a) * speed;
      d.vy = Math.sin(a) * speed;
    });
    if (turn.weaver >= 0 && turn.weaveTo >= 0) {
      const d = dots[turn.weaver], t = dots[turn.weaveTo];
      if (d && t) {
        const a = Math.atan2(t.y - d.y, t.x - d.x);
        d.vx = Math.cos(a) * speed;
        d.vy = Math.sin(a) * speed;
      }
    }
  }

  async function trackRound(env, idx) {
    const play = activePlay(env);
    const R = (play && play.track && play.track[idx]) || TRACK[idx];
    // One stream for both rounds, drawn in order. Round 2 continues where round 1 stopped.
    if (!env._trackRng) env._trackRng = rngFor(playSeed(env), "track");
    const rng = env._trackRng;
    const AW = 340, AH = 300, RAD = 15;
    const dots = placeDots(rng, R.dots, AW, AH, RAD);
    const targets = shuffle(rng, dots.map((_, i) => i)).slice(0, R.targets);
    const speed = R.speed;
    dots.forEach(d => { d.vx = Math.cos(d.a) * speed; d.vy = Math.sin(d.a) * speed; });
    const dbg = { targets: targets.slice(), picks: [], correct: null, final: null };
    root.PERC.debug.track.push(dbg);
    setPhase("track-" + idx + "-show");
    const dotMax = play ? play.track[0].pts + play.track[1].pts : TRACK[0].pts + TRACK[1].pts;
    const body = openScreen(env, dotsOnly(env) ? 1 : 2, "Track the Dot", dotMax);
    const NS = "http://www.w3.org/2000/svg";
    const arena = document.createElementNS(NS, "svg");
    arena.setAttribute("class", "ee-arena");
    arena.setAttribute("viewBox", "0 0 " + AW + " " + AH);
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = '<radialGradient id="eeDot" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f3e6cc"/><stop offset="1" stop-color="#b9a47e"/></radialGradient><radialGradient id="eeDotT" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffd0b8"/><stop offset=".55" stop-color="#E85A2B"/><stop offset="1" stop-color="#9c3412"/></radialGradient>';
    arena.append(defs);
    dots.forEach((d, i) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("data-dot", String(i));
      const ring = document.createElementNS(NS, "circle");
      ring.setAttribute("class", "ee-ring");
      ring.setAttribute("r", String(RAD + 6));
      const bodyC = document.createElementNS(NS, "circle");
      bodyC.setAttribute("class", "ee-dot");
      bodyC.setAttribute("r", String(RAD));
      bodyC.setAttribute("fill", "url(#eeDot)");
      g.append(ring, bodyC);
      arena.append(g);
    });
    const st = node("div", "ee-status");
    st.textContent = trackCue(env, R.targets, "remember");
    const sub = node("div", "ee-sub");
    body.append(arena, st, sub);
    if (env.scheduleFit) env.scheduleFit();
    const gs = [...arena.querySelectorAll("g[data-dot]")];
    const draw = () => dots.forEach((d, i) => gs[i].setAttribute("transform", "translate(" + d.x.toFixed(2) + "," + d.y.toFixed(2) + ")"));
    draw();
    targets.forEach(i => {
      gs[i].querySelector(".ee-dot").setAttribute("fill", "url(#eeDotT)");
      const rg = gs[i].querySelector(".ee-ring");
      rg.classList.add("on", "ee-pulse");
    });
    await sleep(1800);
    targets.forEach(i => {
      gs[i].querySelector(".ee-dot").setAttribute("fill", "url(#eeDot)");
      gs[i].querySelector(".ee-ring").classList.remove("on", "ee-pulse");
    });
    await sleep(350);
    setPhase("track-" + idx + "-move");
    st.textContent = trackCue(env, R.targets, "follow");
    const DT = 1 / 120, steps = Math.round(R.secs / DT);
    const turnPlan = planTrackSteer(playSeed(env), idx, dots.length, targets, steps, DT, R);
    let done = 0;
    function step() {
      applyTrackSteer(dots, targets, turnPlan[done], speed);
      for (const d of dots) {
        d.x += d.vx * DT; d.y += d.vy * DT;
        if (d.x < RAD) { d.x = RAD; d.vx = Math.abs(d.vx); }
        if (d.x > AW - RAD) { d.x = AW - RAD; d.vx = -Math.abs(d.vx); }
        if (d.y < RAD) { d.y = RAD; d.vy = Math.abs(d.vy); }
        if (d.y > AH - RAD) { d.y = AH - RAD; d.vy = -Math.abs(d.vy); }
      }
      for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j];
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
        if (dist < RAD * 2 && dist > 0) {
          const nx = dx / dist, ny = dy / dist, ov = (RAD * 2 - dist) / 2;
          a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (rel > 0) { a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny; }
        }
      }
    }
    // The motion is the game, so it runs the same with or without prefers-reduced-motion.
    // Frames draw the dots. If frames stop (some in-app browsers and WebViews), a timer keeps the
    // same clock going, and a watchdog finishes the move so the round can never hang.
    // The clock pauses while the page is hidden, so the dots wait for the player to come back.
    await new Promise(res => {
      const t0 = clock.now();
      let over = false, raf = 0, lastFrame = rawNow(), poll = 0;
      function finish() {
        if (over) return;
        over = true;
        clearInterval(poll);
        try { cancelAnimationFrame(raf); } catch (e) {}
        while (done < steps) { step(); done++; }
        draw();
        res();
      }
      function advance() {
        if (over) return;
        if (clock.paused()) return;
        const el = clock.now() - t0;
        const want = Math.min(steps, Math.floor(el / 1000 / DT));
        while (done < want) { step(); done++; }
        draw();
        if (done >= steps || el > R.secs * 1000 + 1500) finish();
      }
      function f() {
        lastFrame = rawNow();
        advance();
        if (!over) { try { raf = requestAnimationFrame(f); } catch (e) {} }
      }
      try { raf = requestAnimationFrame(f); } catch (e) {}
      poll = setInterval(() => { if (rawNow() - lastFrame > 120) advance(); }, 50);
    });
    dbg.final = dots.map(d => [+d.x.toFixed(2), +d.y.toFixed(2)]);
    setPhase("track-" + idx + "-pick");
    st.textContent = trackCue(env, R.targets, "tap");
    const pickState = { picks: [], lastAt: null, lastX: null, lastY: null };
    gs.forEach((g, i) => {
      g.setAttribute("role", "button");
      g.setAttribute("tabindex", "0");
      g.setAttribute("aria-label", env.tr("Dot {0} of {1}", String(i + 1), String(R.dots)));
    });
    await new Promise(res => {
      let done = false;
      const finish = () => { if (done) return; done = true; off(); gs.forEach(g => g.removeEventListener("keydown", onKey)); res(); };
      const choose = (best, now, x, y) => {
        if (done || best < 0) return;
        if (!trackPick(pickState, best, now, x, y)) return;
        const tp = document.createElementNS(NS, "circle");
        tp.setAttribute("class", "ee-tap");
        tp.setAttribute("cx", String(x));
        tp.setAttribute("cy", String(y));
        tp.setAttribute("r", "6");
        arena.append(tp);
        setTimeout(() => tp.remove(), 600);
        gs[best].querySelector(".ee-dot").setAttribute("fill", "#9fb3d9");
        const left = R.targets - pickState.picks.length;
        if (left <= 0) finish();
        else if (left === 1) sub.textContent = env.tr("One more");
        else if (left === 2) sub.textContent = env.tr("Two more");
        else sub.textContent = env.tr("{0} more", String(left));
      };
      const onKey = ev => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        const i = Number(ev.currentTarget.getAttribute("data-dot"));
        const d = dots[i];
        if (!d) return;
        choose(i, now, d.x, d.y);
      };
      gs.forEach(g => g.addEventListener("keydown", onKey));
      const off = bindTap(arena, ev => {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        const pt = arena.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        const ctm = arena.getScreenCTM();
        if (!ctm) return;
        const p = pt.matrixTransform(ctm.inverse());
        let best = -1, bd = 1e9;
        dots.forEach((d, i) => {
          const dd = Math.hypot(d.x - p.x, d.y - p.y);
          if (dd < bd) { bd = dd; best = i; }
        });
        if (best < 0 || bd > RAD * 2.6) return;
        choose(best, now, p.x, p.y);
      });
    });
    const picks = pickState.picks;
    dbg.picks = picks.slice();
    const hits = picks.filter(p => targets.includes(p)).length;
    dbg.correct = hits === R.targets;
    targets.forEach(i => {
      gs[i].querySelector(".ee-dot").setAttribute("fill", "url(#eeDotT)");
      const rg = gs[i].querySelector(".ee-ring");
      rg.classList.add("on");
      rg.classList.remove("ee-pulse");
      rg.style.stroke = "#1F9D55";
    });
    picks.filter(p => !targets.includes(p)).forEach(i => {
      const rg = gs[i].querySelector(".ee-ring");
      rg.classList.add("on");
      rg.classList.remove("ee-pulse");
      rg.style.stroke = "#D7263D";
    });
    const pts = scoreTrack(hits, idx, play);
    setPhase("track-" + idx + "-reveal");
    const roundNo = String(idx + 1);
    const partialHit = hits !== R.targets && pts > 0;
    st.textContent = hits === R.targets
      ? env.tr("Round {0} · Locked on! +{1}", roundNo, String(pts))
      : partialHit
        ? env.tr("Round {0} · Found {1} of {2} · +{3}", roundNo, String(hits), String(R.targets), String(pts))
        : env.tr("Round {0} · Lost it · +0", roundNo);
    st.classList.toggle("ok", hits === R.targets || partialHit);
    st.classList.toggle("no", hits !== R.targets && !partialHit);
    sub.textContent = R.targets > 1 ? env.tr("The orange dots were the ones to follow.") : env.tr("The orange dot was the one to follow.");
    return { pts: pts, body: body };
  }

  async function run(env) {
    try {
    clock.stop();
    clock = makeClock();
    root.PERC = { state: { seed: env.seed }, debug: { cups: [], path: [], track: [] }, phase: "ee-start", applyMove: applyMove, makeMoves: makeMoves, planCup: planCup, planPath: planPath };
    env._trackRng = null;
    env._paths = null;
    let total = 0;
    const log = [];
    const play = activePlay(env);
    if (play.dotsOnly) {
      // Dec 14: Track the Dot alone, two rounds, no puzzle before it.
    } else if (play.first === "path" && play.path.mode === "simon") {
      await howto(env, "path");
      const res = await pathSimon(env);
      total += res.pts;
      log.push(res.pts);
      if (play.noTrack) {
        log.push(res.pts);
        if (env.onDone) env.onDone(total, log.join("/"), res.body);
        return total;
      }
      await waitBtn(env, res.body, env.tr("Final puzzle →"));
    } else if (play.first === "path") {
      await howto(env, "path");
      let got = 0;
      const n = play.path.steps.length;
      for (let i = 0; i < n; i++) {
        const res = await pathRound(env, i);
        got += res.pts;
        total += res.pts;
        if (env.onRound) env.onRound(total);
        if (i < n - 1) await waitBtn(env, res.body, env.tr("Next round →"));
        else {
          log.push(got);
          const subLine = res.body.querySelector(".pr-round");
          if (subLine) subLine.textContent = env.tr("Path Recall · +{0}", String(got));
          await waitBtn(env, res.body, env.tr("Final puzzle →"));
        }
      }
    } else {
      await howto(env, "cups");
      const res = await cupRound(env, play.tier, 0);
      total += res.pts;
      log.push(res.pts);
      if (env.onRound) env.onRound(total);
      await waitBtn(env, res.body, env.tr("Final puzzle →"));
    }
    await howto(env, "dot");
    let dots = 0;
    for (let i = 0; i < 2; i++) {
      const res = await trackRound(env, i);
      dots += res.pts;
      total += res.pts;
      if (env.onRound) env.onRound(total);
      if (i === 0) await waitBtn(env, res.body, env.tr("Next round →"));
      else {
        log.push(dots);
        const subLine = res.body.querySelector(".ee-sub");
        if (subLine) subLine.textContent = env.tr("Track the Dot · +{0}", String(dots));
        if (env.onDone) env.onDone(total, log.join("/"), res.body);
      }
    }
    return total;
    } catch (err) {
      try { if (typeof console !== "undefined" && console.error) console.error("EagleEye.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }

  const api = {
    DAY: DAY, THINK_PARTS: THINK_PARTS, THINK_MAX: THINK_MAX, WEIGHTS: WEIGHTS,
    CUPS_HOW: CUPS_HOW, CUPS_HOW_ES: CUPS_HOW_ES, PATH_HOW: PATH_HOW, PATH_HOW_ES: PATH_HOW_ES, PATH_FROM: PATH_FROM,
    soloPath: function (key) { const p = dayPlan(key); return !!(p && p.noTrack); },
    dotsOnly: function (key) { const p = dayPlan(key); return !!(p && p.dotsOnly); },
    planPath: planPath, placeDots: placeDots, planTrackSteer: planTrackSteer, scorePath: scorePath, pathSpec: pathSpec, simonShow: simonShow, simonJudge: simonJudge, planSimon: planSimon, simonTableScore: simonTableScore, SIMON_TABLE: SIMON_TABLE, scoreSimon: scoreSimon, PATH_HOW_SIMON: PATH_HOW_SIMON, PATH_HOW_SIMON_ES: PATH_HOW_SIMON_ES, firstName: firstName, firstHow: firstHow,
    DOT_HOW: DOT_HOW, DOT_HOW_ES: DOT_HOW_ES,
    TIERS: TIERS, TRACK: TRACK, POINTS: POINTS,
    on: on, onEpoch: onEpoch, specFor: specFor, roundPoints: roundPoints,
    rngFor: rngFor, applyMove: applyMove, makeMoves: makeMoves,
    planCup: planCup, replayBall: replayBall, replayCups: replayCups, scoreTrack: scoreTrack, trackPick: trackPick,
    dayPlan: dayPlan, playFor: playFor, DAY_SCORE: DAY_SCORE,
    run: run, waitFrame: waitFrame
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.EagleEye = api;
})(typeof window !== "undefined" ? window : globalThis);
