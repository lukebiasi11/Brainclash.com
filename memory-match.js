/* Memory Match, a 4x4 flip-the-cards memory game for slot 5.
   8 pairs of bold object icons, face down. Every player gets the same board:
   the deal is seeded by the date ("memorymatch|YYYY-MM-DD").
   Flow: the board is shown face up for the day's peek (1.5 s through 2026-12-26,
   2.0 s from 2026-12-27), then flipped. The 60-second clock starts when the cards
   flip down. Tap two cards. A match stays up. A miss flips back after MISS_MS (700 ms).

   SCORING (clamped 0-1,000, the category is worth 1,000, the day stays 5,000):
     pairs      = 100 x pairs found                       (max 800)
     timeBonus  = only if all 8 pairs are found:
                  200 x min(1, timeLeft / (60 s - 15 s))   (max 200)
                  i.e. proportional to time left, and full 200 when the board
                  is cleared with 45 s or more left (a fast perfect game).
     misses     = 15 x max(0, mismatched turns - 4)       (first 4 are free)
     score      = clamp(pairs + timeBonus - misses, 0, 1000)
   A perfect fast game (8 pairs, 4 or fewer misses, done in 15 s) is 1,000.
   HARD SCORING from 2026-12-09 (see HARD_FROM below): 2 free misses, then -100 each, no time bonus.
   RIDDLE DAYS (think-riddle.js): when env.gamePts is below 1,000 (default 750 after a 250-point riddle), the
   per-pair, bonus and miss units scale with it (pair 75, bonus 150, miss 11) and the score is capped at gamePts.
   The score can never go below 0.

   SLOT-5 SCHEDULE. Add dates to DAYS to play Memory Match on another day.
   Leave a date in the list after it has been played so stored results keep
   the Memory Match name. */
(function (root) {
  "use strict";
  const DAYS = ["2026-12-01", "2026-12-05", "2026-12-09", "2026-12-12", "2026-12-17", "2026-12-24", "2026-12-27", "2026-12-31"];
  const NAME = "Memory Match";
  const PAIRS = 8;
  const COLS = 4;
  const TIME_MS = 60000;
  const PEEK_MS = 1500;
  const PEEK_MS_LONG = 2000;
  const PEEK_FROM = "2026-12-27";
  const PEEK_LEAD_MS = 450;
  const MISS_MS = 700;
  const MATCH_MS = 260;
  const PAIR_PTS = 100;
  const TIME_BONUS = 200;
  const FULL_BONUS_MS = 15000; // clear the board inside 15 s for the whole 200
  const FREE_MISSES = 4;
  const MISS_COST = 15;
  const CAP = 1000;
  const REVEAL_MS = 1600;
  const URGENT_S = 10; // the timer may pulse gently only in the last 10 seconds
  const TAP_DEBOUNCE_MS = 120;

  // One theme: everyday objects. Bold, colorful, easy to tell apart on a phone.
  const ICONS = [
    { id: "guitar", e: "🎸", c: "#E8582A" },
    { id: "rocket", e: "🚀", c: "#1F2C7A" },
    { id: "pizza", e: "🍕", c: "#F2C230" },
    { id: "balloon", e: "🎈", c: "#D7263D" },
    { id: "key", e: "🔑", c: "#C98A0B" },
    { id: "gem", e: "💎", c: "#1E88E5" },
    { id: "cactus", e: "🌵", c: "#0E7A3E" },
    { id: "melon", e: "🍉", c: "#E0457B" },
    { id: "dice", e: "🎲", c: "#B3122E" },
    { id: "magnet", e: "🧲", c: "#7B1FA2" },
    { id: "hat", e: "🎩", c: "#120B2E" },
    { id: "clock", e: "⏰", c: "#FF7A00" }
  ];
  // New Year's cards, used only on 2026-12-31. Other dates keep ICONS.
  const NY_DAY = "2026-12-31";
  const NY_ICONS = [
    { id: "ny-fireworks", e: "🎆", c: "#E8582A" },
    { id: "ny-popper", e: "🎉", c: "#D7263D" },
    { id: "ny-face", e: "🥳", c: "#C98A0B" },
    { id: "ny-champagne", e: "🍾", c: "#0E7A3E" },
    { id: "ny-disco", e: "🪩", c: "#7B1FBA" },
    { id: "ny-clock", e: "🕛", c: "#1F2C7A" },
    { id: "ny-toast", e: "🥂", c: "#B3122E" },
    { id: "ny-calendar", e: "📅", c: "#1E88E5" }
  ];
  // Fixed board, same for every player. No matching pair sits side by side or stacked.
  const NY_BOARD = [
    "ny-fireworks", "ny-disco", "ny-champagne", "ny-calendar",
    "ny-toast", "ny-face", "ny-fireworks", "ny-clock",
    "ny-champagne", "ny-calendar", "ny-popper", "ny-face",
    "ny-popper", "ny-clock", "ny-toast", "ny-disco"
  ];
  function nyDay(day) { return day === NY_DAY; }
  function dayFromSeed(seed) {
    const s = String(seed || "");
    return s.indexOf("memorymatch|") === 0 ? s.slice("memorymatch|".length) : "";
  }
  const HOW = [
    "16 cards hide 8 pairs. All cards show for 1.5 seconds, then flip over.",
    "Tap two cards to find a pair. You have 60 seconds.",
    "Each pair is 100 points. Clear the board to earn up to 200 more for time left. After 4 free misses, each miss costs 15."
  ];
  const HOW_ES = [
    "16 cartas esconden 8 parejas. Todas se muestran 1.5 segundos y luego se voltean.",
    "Toca dos cartas para encontrar una pareja. Tienes 60 segundos.",
    "Cada pareja vale 100 puntos. Si limpias el tablero, ganas hasta 200 más por el tiempo que te sobre. Después de 4 fallos gratis, cada fallo resta 15."
  ];
  // Peek callout for the intro card (Luke, Nov 30: the 1.5 s peek must stand out in EN and ES).
  const PEEK_HEAD = "Heads up:";
  const PEEK_HEAD_ES = "Atención:";
  const PEEK_LINE = "you get 1.5 seconds to see every card before they flip. Memorize fast!";
  const PEEK_LINE_ES = "tienes 1.5 segundos para ver todas las cartas antes de que se volteen. ¡Memoriza rápido!";
  const PEEK_LINE_LONG = "you get 2.0 seconds to see every card before they flip. Memorize fast!";
  const PEEK_LINE_LONG_ES = "tienes 2.0 segundos para ver todas las cartas antes de que se volteen. ¡Memoriza rápido!";
  const INTRO = "16 face-down cards hide 8 pairs. You get a 1.5-second peek at the whole board, then the cards flip and the 60-second clock starts. Tap two cards at a time. Each pair is 100 points. Clear the board to earn up to 200 more for time left. Your first 4 misses are free; after that each miss costs 15. Up to 1,000 points.";
  const INTRO_ES = "16 cartas boca abajo esconden 8 parejas. Verás todo el tablero 1.5 segundos; luego las cartas se voltean y empieza el reloj de 60 segundos. Toca dos cartas a la vez. Cada pareja vale 100 puntos. Si limpias el tablero, ganas hasta 200 más por el tiempo que te sobre. Tus primeros 4 fallos son gratis; después, cada fallo resta 15. Hasta 1,000 puntos.";

  // Current-format fallback (fallback-day.js) can schedule Memory Match on a date that is not in DAYS.
  function fbOn(key) { return !!(root.FallbackDay && typeof root.FallbackDay.game === "function" && root.FallbackDay.game(key) === "memory"); }
  function on(key) { return DAYS.indexOf(key) >= 0 || fbOn(key); }
  function onEpoch(day) { return on(new Date(day * 864e5).toISOString().slice(0, 10)); }
  function dayPlan(key) {
    if (!on(key)) return null;
    return { cap: CAP, dayTotal: null, pairs: PAIRS, time: TIME_MS };
  }
  // Dec 24 and every earlier Memory Match keep the 1.5 s peek. From 2026-12-27 the peek is 2.0 s.
  function peekMs(day) { return typeof day === "string" && day >= PEEK_FROM ? PEEK_MS_LONG : PEEK_MS; }
  function peekLine(day, es) {
    const long = peekMs(day) === PEEK_MS_LONG;
    if (es) return long ? PEEK_LINE_LONG_ES : PEEK_LINE_ES;
    return long ? PEEK_LINE_LONG : PEEK_LINE;
  }
  function peekSecsLabel(day) { return peekMs(day) === PEEK_MS_LONG ? "2.0" : "1.5"; }

  // Deterministic deal. Same seed, same board for everyone.
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rngFor(seed) {
    let a = hashStr(seed) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function deal(seed, day) {
    const key = day || dayFromSeed(seed);
    if (nyDay(key)) return NY_BOARD.slice();
    const rnd = rngFor(seed);
    const picks = shuffle(ICONS, rnd).slice(0, PAIRS);
    const cards = [];
    picks.forEach(p => { cards.push(p.id); cards.push(p.id); });
    // Re-deal (still seeded) until no pair sits side by side or stacked, so the board is never a giveaway.
    let out = shuffle(cards, rnd);
    for (let n = 0; n < 200 && hasNeighbourPair(out); n++) out = shuffle(cards, rnd);
    return out;
  }
  function hasNeighbourPair(cards) {
    for (let i = 0; i < cards.length; i++) {
      if (i % COLS < COLS - 1 && cards[i] === cards[i + 1]) return true;
      if (i + COLS < cards.length && cards[i] === cards[i + COLS]) return true;
    }
    return false;
  }
  function seedFor(key) { return "memorymatch|" + key; }
  function playFor(key) {
    const plan = dayPlan(key);
    if (!plan) return null;
    return { key: key, cap: plan.cap, dayTotal: null, cards: deal(seedFor(key), key), time: TIME_MS };
  }
  function iconOf(id) { return ICONS.find(x => x.id === id) || NY_ICONS.find(x => x.id === id) || null; }

  function clampScore(n, cap) { return Math.max(0, Math.min(capOf(cap), Math.round(Number(n) || 0))); }
  // Riddle days (think-riddle.js): Memory Match is worth less than the full slot (default 750 of 1,000).
  // Every unit scales with it, rounded to whole points, so the on-screen breakdown always adds up:
  //   cap 1,000 -> pair 100, bonus 200, miss 15   (unchanged)   cap 750 -> pair 75, bonus 150, miss 11
  function capOf(cap) { const n = Math.round(Number(cap)); return Number.isFinite(n) && n > 0 && n < CAP ? n : CAP; }
  function unitsFor(cap) {
    const c = capOf(cap);
    if (c === CAP) return { cap: CAP, pair: PAIR_PTS, bonus: TIME_BONUS, miss: MISS_COST };
    const k = c / CAP;
    return { cap: c, pair: Math.round(PAIR_PTS * k), bonus: Math.round(TIME_BONUS * k), miss: Math.max(1, Math.round(MISS_COST * k)) };
  }
  // HARD SCORING (Luke, Dec 8): from 2026-12-09 on, a miss is a flipped pair that does not match. The first 2 misses
  // are free; each one after that takes 100 points off the game's max (floor 0). There is no time bonus: a perfect
  // board is worth the whole game max (750 on a riddle day, 1,000 otherwise) however fast it is cleared; the 60 s clock
  // is only the limit. Pairs found are worth an equal share of the max, so a board left unfinished still earns for
  // the pairs it has. Days before HARD_FROM (12-01, 12-05) keep the original scoring and every saved result as saved.
  const HARD_FROM = "2026-12-09";
  const HARD_FREE = 2;
  const HARD_COST = 100;
  function hardOn(day) { return typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= HARD_FROM; }
  function freeFor(day) { return hardOn(day) ? HARD_FREE : FREE_MISSES; }
  function costFor(day, cap) { return hardOn(day) ? HARD_COST : unitsFor(cap).miss; }
  function pairsPts(pairs, cap, day) {
    const p = Math.max(0, Math.min(PAIRS, Number(pairs) || 0));
    return hardOn(day) ? Math.round(capOf(cap) * p / PAIRS) : p * unitsFor(cap).pair;
  }
  function timeBonus(leftMs, allFound, cap, day) {
    if (!allFound || hardOn(day)) return 0;
    const left = Math.max(0, Math.min(TIME_MS, Number(leftMs) || 0));
    return Math.round(Math.min(1, left / (TIME_MS - FULL_BONUS_MS)) * unitsFor(cap).bonus);
  }
  function missPenalty(misses, cap, day) { return Math.max(0, (Number(misses) || 0) - freeFor(day)) * costFor(day, cap); }
  // `day` (optional) picks the rules by date. Omit it for the original scoring.
  function scoreOf(pairs, misses, leftMs, allFound, cap, day) {
    const p = Math.max(0, Math.min(PAIRS, Number(pairs) || 0));
    return clampScore(pairsPts(p, cap, day) + timeBonus(leftMs, !!allFound && p >= PAIRS, cap, day) - missPenalty(misses, cap, day), cap);
  }
  // Rules text for the intro card. cap 1,000 gives the long-standing INTRO / INTRO_ES wording.
  function introFor(cap, es, day) {
    const U = unitsFor(cap);
    const peek = peekSecsLabel(day);
    if (hardOn(day)) {
      return es
        ? "16 cartas boca abajo esconden 8 parejas. Verás todo el tablero " + peek + " segundos; luego las cartas se voltean y empieza el reloj de 60 segundos. Toca dos cartas a la vez. Cada pareja vale una octava parte de los " + U.cap + " puntos. Un fallo es un par que no coincide: los primeros " + HARD_FREE + " son gratis; después, cada fallo resta " + HARD_COST + " puntos (mínimo 0). No hay bonus de tiempo. Hasta " + U.cap + " puntos."
        : "16 face-down cards hide 8 pairs. You get a " + peek + "-second peek at the whole board, then the cards flip and the 60-second clock starts. Tap two cards at a time. Each pair is an eighth of the " + U.cap + " points. A miss is two cards that don't match: your first " + HARD_FREE + " misses are free; after that each miss costs " + HARD_COST + " points (never below 0). No time bonus. Up to " + U.cap + " points.";
    }
    if (U.cap === CAP) return es ? INTRO_ES : INTRO;
    return es
      ? "16 cartas boca abajo esconden 8 parejas. Verás todo el tablero " + peek + " segundos; luego las cartas se voltean y empieza el reloj de 60 segundos. Toca dos cartas a la vez. Cada pareja vale " + U.pair + " puntos. Si limpias el tablero, ganas hasta " + U.bonus + " más por el tiempo que te sobre. Tus primeros 4 fallos son gratis; después, cada fallo resta " + U.miss + ". Hasta " + U.cap + " puntos."
      : "16 face-down cards hide 8 pairs. You get a " + peek + "-second peek at the whole board, then the cards flip and the 60-second clock starts. Tap two cards at a time. Each pair is " + U.pair + " points. Clear the board to earn up to " + U.bonus + " more for time left. Your first 4 misses are free; after that each miss costs " + U.miss + ". Up to " + U.cap + " points.";
  }

  // Pure turn logic, shared by the UI and the tests.
  // state: { cards, up:[idx], matched:Set-like array, busy, ended, misses, moves }
  function canFlip(state, i) {
    if (!state || state.ended || state.busy || state.peeking) return false;
    if (i < 0 || i >= state.cards.length) return false;
    if (state.matched.indexOf(i) >= 0) return false;
    if (state.up.indexOf(i) >= 0) return false;
    if (state.up.length >= 2) return false;
    return true;
  }
  function flip(state, i) {
    if (!canFlip(state, i)) return { kind: "ignored" };
    state.up.push(i);
    if (state.up.length < 2) return { kind: "first", i: i };
    state.moves += 1;
    const a = state.up[0], b = state.up[1];
    if (state.cards[a] === state.cards[b]) {
      state.matched.push(a, b);
      return { kind: "match", a: a, b: b, done: state.matched.length >= state.cards.length };
    }
    state.misses += 1;
    state.busy = true;
    return { kind: "miss", a: a, b: b };
  }
  function settle(state) { state.up = []; state.busy = false; }
  function newState(cards) {
    return { cards: cards.slice(), up: [], matched: [], busy: false, peeking: false, ended: false, misses: 0, moves: 0 };
  }

  function node(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function nowMs() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  // Like setTimeout, but only time the page is visible counts (and a silent freeze counts as at
  // most 200 ms). Used for "Get ready" and the 1.5 s peek, so switching apps or locking the phone
  // never uses up the peek before the player has seen the board.
  function visibleTimeout(ms, fn) {
    let left = ms, last = nowMs();
    const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
    const tick = () => {
      const t = nowMs();
      if (!hidden()) left -= Math.min(200, Math.max(0, t - last));
      last = t;
      if (left <= 0) { fn(); return; }
      setTimeout(tick, Math.min(50, Math.max(16, left)));
    };
    setTimeout(tick, Math.min(50, Math.max(16, ms)));
  }
  function connected(el) { return !!(el && el.isConnected !== false); }
  // One frame later, or 100 ms later if the browser stops delivering frames (some in-app browsers and
  // WebViews). Gameplay clocks must never depend on requestAnimationFrame alone.
  function nextFrame(fn) {
    let called = false, timer = 0;
    const go = () => { if (called) return; called = true; clearTimeout(timer); fn(); };
    timer = setTimeout(go, 100);
    try { return requestAnimationFrame(go); } catch (e) { return 0; }
  }
  function reducedMotion() {
    try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { return false; }
  }

  function play(env) {
    return new Promise(resolve => {
      const tr = env.tr || (s => s);
      const U = unitsFor(env.gamePts);
      const hard = hardOn(env.day); // dated rule set, see HARD_FROM // 1,000 normally; less on a riddle day (the riddle takes the rest of the slot)
      const body = env.screen(tr(NAME), tr("Find 8 pairs · 60 seconds"));
      const box = node("div", "mm-play");
      const hud = node("div", "mm-hud");
      const pairsEl = node("div", "mm-chip mm-pairs");
      const movesEl = node("div", "mm-chip mm-moves");
      const timeEl = node("div", "mm-chip mm-time");
      const scoreEl = node("div", "mm-chip mm-score");
      const msgEl = node("div", "mm-msg");
      msgEl.setAttribute("aria-live", "polite");
      // The page header already shows the live category score; a standalone page can ask for it here too.
      hud.append(pairsEl, movesEl, timeEl);
      if (env.showScore) hud.append(scoreEl);
      const wrap = node("div", "mm-wrap");
      const grid = node("div", "mm-grid");
      grid.setAttribute("role", "grid");
      wrap.append(grid);
      box.append(hud, msgEl, wrap);
      body.append(box);

      const cards = deal(env.seed || seedFor(env.day), env.day);
      const state = newState(cards);
      state.left = TIME_MS;
      const els = [];
      let started = 0, raf = 0, missTimer = 0, lastTap = { i: -1, t: 0 };

      cards.forEach((id, i) => {
        const ico = iconOf(id);
        const b = node("button", "mm-card");
        b.type = "button";
        b.dataset.i = String(i);
        b.setAttribute("aria-label", tr("Card {0}", String(i + 1)));
        const inner = node("span", "mm-inner");
        const back = node("span", "mm-back");
        back.textContent = "⚡";
        const face = node("span", "mm-face");
        face.style.setProperty("--mm-c", ico ? ico.c : "#1F2C7A");
        const em = node("span", "mm-emoji");
        em.textContent = ico ? ico.e : "?";
        face.append(em);
        inner.append(back, face);
        b.append(inner);
        grid.append(b);
        els.push(b);
      });

      // One handler for touch, pen and mouse. pointerdown flips at once (snappy on phones);
      // the click that follows the same pointer is swallowed. Keyboard Enter/Space still clicks.
      let lastPointer = 0;
      grid.addEventListener("pointerdown", ev => {
        if (ev.button != null && ev.button > 0) return;
        const b = ev.target && ev.target.closest ? ev.target.closest(".mm-card") : null;
        if (!b) return;
        lastPointer = nowMs();
        if (ev.preventDefault) ev.preventDefault();
        onTap(Number(b.dataset.i));
      });
      grid.addEventListener("click", ev => {
        if (lastPointer && nowMs() - lastPointer < 800) return;
        const b = ev.target && ev.target.closest ? ev.target.closest(".mm-card") : null;
        if (b) onTap(Number(b.dataset.i));
      });

      function paint() {
        els.forEach((b, i) => {
          const showUp = state.peeking || state.ended || state.up.indexOf(i) >= 0 || state.matched.indexOf(i) >= 0;
          b.classList.toggle("up", showUp);
          b.classList.toggle("matched", state.matched.indexOf(i) >= 0);
          b.classList.toggle("missed-end", state.ended && state.matched.indexOf(i) < 0);
          b.setAttribute("aria-disabled", state.ended ? "true" : "false"); // not .disabled: Chrome greys disabled buttons out
        });
      }
      function liveScore() { return scoreOf(state.matched.length / 2, state.misses, state.left, false, U.cap, env.day); }
      function finalScore() { return scoreOf(state.matched.length / 2, state.misses, state.left, state.matched.length >= cards.length, U.cap, env.day); }
      function paintHud() {
        const pairs = state.matched.length / 2;
        pairsEl.textContent = tr("Pairs {0} of {1}", String(pairs), String(PAIRS));
        if (hard) { // Misses and what they cost, always on screen (no Moves chip on these days)
          const free = freeFor(env.day), pen = missPenalty(state.misses, U.cap, env.day);
          movesEl.textContent = pen ? tr("Misses {0} · −{1}", String(state.misses), String(pen)) : tr("Misses {0} · {1} free", String(state.misses), String(free));
          movesEl.classList.toggle("mm-costly", pen > 0);
        } else movesEl.textContent = tr("Moves {0}", String(state.moves));
        const secs = Math.max(0, Math.ceil(state.left / 1000));
        timeEl.textContent = secs + "s";
        // The only urgency effect: a gentle timer glow in the final 10 seconds.
        timeEl.classList.toggle("low", !state.ended && !!started && secs <= URGENT_S);
        box.classList.toggle("mm-urgent", !state.ended && !!started && secs <= URGENT_S);
        scoreEl.textContent = tr("Score {0}", String(state.ended ? finalScore() : liveScore()));
        const sub = document.querySelector(".game-head .muted");
        if (sub && !state.ended) sub.textContent = state.peeking ? tr("Memorize the board…") : tr("Pairs {0} of 8 · {1}s left", String(pairs), String(secs));
      }
      function report() { if (env.onRound) env.onRound(state.ended ? finalScore() : liveScore()); }
      // Luke, Nov 30: nothing on the board may shrink, pulse or blink during normal play.
      // The grid size is set once for the viewport and only changes when the viewport itself changes
      // (rotation, desktop window resize), never because a message, the HUD or the end summary appears.
      let sizedFor = "", sizeLocked = false; // settles while the face-down board says "Get ready…", then locks
      function layout() {
        const vpKey = (window.innerWidth || 0) + "x" + (window.innerHeight || 0);
        if (sizeLocked && sizedFor === vpKey) return;
        sizedFor = vpKey;
        // Fit the square grid into whatever is left under the HUD, so phones never scroll.
        const w = wrap.clientWidth || box.clientWidth || 340;
        const avail = (box.clientHeight || 0) - hud.offsetHeight - msgEl.offsetHeight - 6;
        let size = Math.min(w, 480);
        if (avail > 160) size = Math.min(size, avail);
        grid.style.width = size + "px";
        grid.style.height = size + "px";
        grid.style.fontSize = Math.round(size / 9.5) + "px";
      }

      function onTap(i) {
        const t = nowMs();
        if (i === lastTap.i && t - lastTap.t < TAP_DEBOUNCE_MS) return; // double tap on one card
        lastTap = { i: i, t: t };
        const res = flip(state, i);
        if (res.kind === "ignored") return;
        paint();
        if (res.kind === "match") {
          msgEl.textContent = hard ? tr("Pair found!") : "+" + U.pair;
          msgEl.className = "mm-msg good";
          state.busy = true;
          window.setTimeout(() => { settle(state); if (res.done) finish(); else paint(); }, MATCH_MS);
          paintHud(); report();
          return;
        }
        if (res.kind === "miss") {
          const free = freeFor(env.day), over = state.misses > free;
          msgEl.textContent = over ? tr("Miss −{0}", String(costFor(env.day, U.cap))) : tr("Miss · {0} free left", String(Math.max(0, free - state.misses)));
          msgEl.className = "mm-msg bad";
          missTimer = window.setTimeout(() => { missTimer = 0; if (state.ended) return; settle(state); paint(); }, MISS_MS);
        }
        paintHud(); report();
      }

      function finish() {
        if (state.ended) return;
        state.ended = true;
        cancelAnimationFrame(raf);
        if (missTimer) { clearTimeout(missTimer); missTimer = 0; }
        if (started) state.left = Math.max(0, TIME_MS - (nowMs() - started));
        state.up = []; state.busy = false;
        box.classList.add("mm-ended");
        const pairs = state.matched.length / 2;
        const all = pairs >= PAIRS;
        const bonus = timeBonus(state.left, all, U.cap, env.day);
        const pen = missPenalty(state.misses, U.cap, env.day);
        const total = finalScore();
        msgEl.textContent = all ? tr("Board cleared!") : tr("Time! Here's the board.");
        msgEl.className = "mm-msg " + (all ? "good" : "bad");
        paint(); paintHud(); report();
        timeEl.classList.remove("low"); box.classList.remove("mm-urgent");
        const summary = node("div", "mm-summary");
        const rows = [
          [tr("Pairs"), "+" + pairsPts(pairs, U.cap, env.day) + " (" + pairs + "/" + PAIRS + ")"],
          [tr("Time bonus"), "+" + bonus],
          [tr("Misses"), (pen ? "−" + pen : "0") + " (" + state.misses + ", " + tr("{0} free", String(freeFor(env.day))) + ")"]
        ];
        if (hard) rows.splice(1, 1); // no time bonus on these days
        rows.forEach(r => { const row = node("div", "mm-stat"); const a = node("span"); a.textContent = r[0]; const b = node("b"); b.textContent = r[1]; row.append(a, b); summary.append(row); });
        summary.hidden = true;
        box.append(summary);
        const detail = pairs + "/8|moves:" + state.moves + "|miss:" + state.misses + "|bonus:" + bonus + "|left:" + Math.round(state.left / 1000);
        // Show the whole board for a moment, then hand off to the normal category-done flow.
        // The board keeps its size during the reveal. At hand-off it is swapped (no animation) for the breakdown.
        window.setTimeout(() => {
          if (connected(body)) { wrap.hidden = true; summary.hidden = false; if (env.scheduleFit) env.scheduleFit(); }
          if (env.onDone && connected(body)) env.onDone(total, detail, body);
          resolve(total);
        }, REVEAL_MS);
      }

      if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(layout); ro.observe(box); }
      else window.addEventListener("resize", layout);

      // Peek, then flip down and start the clock. Taps are locked until the clock starts.
      state.peeking = false;
      state.busy = true;
      paint(); paintHud(); layout(); report();
      if (env.scheduleFit) env.scheduleFit();
      msgEl.textContent = tr("Get ready…");
      msgEl.className = "mm-msg";
      visibleTimeout(reducedMotion() ? 200 : PEEK_LEAD_MS, () => {
        if (!connected(body)) return;
        layout(); sizeLocked = true;
        state.peeking = true;
        msgEl.textContent = tr("Memorize the board…");
        paint(); paintHud();
        visibleTimeout(peekMs(env.day), () => {
          if (!connected(body)) return;
          state.peeking = false;
          state.busy = false;
          msgEl.textContent = tr("Go!");
          paint();
          started = nowMs();
          const tick = () => {
            if (state.ended || !connected(body)) return;
            state.left = Math.max(0, TIME_MS - (nowMs() - started));
            paintHud();
            if (state.left <= 0) { finish(); return; }
            raf = nextFrame(tick);
          };
          raf = nextFrame(tick);
        });
      });
    });
  }

  function run(env) {
    if (!env || !on(env.day)) return Promise.resolve(0);
    return play(env);
  }

  const api = {
    DAYS: DAYS, DAY: DAYS[0], NAME: NAME, PAIRS: PAIRS, COLS: COLS, TIME_MS: TIME_MS, PEEK_MS: PEEK_MS, PEEK_MS_LONG: PEEK_MS_LONG, PEEK_FROM: PEEK_FROM,
    MISS_MS: MISS_MS, PAIR_PTS: PAIR_PTS, TIME_BONUS: TIME_BONUS, FULL_BONUS_MS: FULL_BONUS_MS,
    URGENT_S: URGENT_S, FREE_MISSES: FREE_MISSES, MISS_COST: MISS_COST, CAP: CAP, REVEAL_MS: REVEAL_MS,
    ICONS: ICONS, NY_ICONS: NY_ICONS, NY_BOARD: NY_BOARD, NY_DAY: NY_DAY, PEEK_HEAD: PEEK_HEAD, PEEK_HEAD_ES: PEEK_HEAD_ES, PEEK_LINE: PEEK_LINE, PEEK_LINE_ES: PEEK_LINE_ES, PEEK_LINE_LONG: PEEK_LINE_LONG, PEEK_LINE_LONG_ES: PEEK_LINE_LONG_ES, HOW: HOW, HOW_ES: HOW_ES, INTRO: INTRO, INTRO_ES: INTRO_ES,
    on: on, onEpoch: onEpoch, dayPlan: dayPlan, peekMs: peekMs, peekLine: peekLine, playFor: playFor, deal: deal, seedFor: seedFor, rngFor: rngFor,
    clampScore: clampScore, timeBonus: timeBonus, missPenalty: missPenalty, scoreOf: scoreOf, unitsFor: unitsFor, introFor: introFor, hardOn: hardOn, pairsPts: pairsPts, HARD_FROM: HARD_FROM, HARD_FREE: HARD_FREE, HARD_COST: HARD_COST,
    newState: newState, hasNeighbourPair: hasNeighbourPair, canFlip: canFlip, flip: flip, settle: settle, iconOf: iconOf, run: run
  };
  // Always attach to the global, even under CommonJS (the eagle-eye UMD bug in #143 skipped this).
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MemoryMatch = api;
})(typeof window !== "undefined" ? window : globalThis);
