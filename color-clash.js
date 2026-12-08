/* Color Clash: PROTOTYPE Brain Teaser for slot 5 (a Stroop test). Not scheduled on any day.
   Open alone with index.html?proto=colorclash (add &lang=es for Spanish). Practice only; nothing saves.
   30 seconds. A color word appears in a different ink color. Tap the INK color, not the word.
   Each word has its own short time limit, which shrinks as the run goes (2.4 s down to 0.9 s),
   so it speeds up. Correct +20, wrong tap −15, a word that runs out scores 0 and moves on.
   The score never goes below 0 and is capped at 1,000 (50 net correct).
   Colors are the Okabe-Ito colorblind-safe set, and every button shows its color and its name.
   Spanish uses ROJO, AZUL, VERDE, AMARILLO. */
(function (root) {
  "use strict";
  const K = root.TeaserKit || (typeof require === "function" ? require("./teaser-kit.js") : null);
  const NAME = "Color Clash";
  const DURATION_MS = 30000;
  const RIGHT = 20;
  const WRONG = 15;
  const CAP = 1000;
  const LIMIT_START = 2400, LIMIT_STEP = 60, LIMIT_MIN = 900;
  const COLORS = [
    { id: "red", en: "RED", es: "ROJO", hex: "#E0592A", key: "1" },
    { id: "blue", en: "BLUE", es: "AZUL", hex: "#3D8BFF", key: "2" },
    { id: "green", en: "GREEN", es: "VERDE", hex: "#1FB58A", key: "3" },
    { id: "yellow", en: "YELLOW", es: "AMARILLO", hex: "#F0E442", key: "4" }
  ];
  const HOW = [
    "Tap the color of the ink, not the word.",
    "30 seconds. Wrong taps cost points."
  ];
  const INTRO = "30 seconds. A color word appears in a different ink color. Tap the color of the INK, not the word. Each word has a short time limit that gets shorter as you go. Right is +20, a wrong tap is −15, and a word that runs out is 0. Up to 1,000 points.";
  const CARD = { tag: "Tap the ink, not the word.", rule: "The word says one color, the ink is another. Tap the ink color. Wrong taps cost points.", chips: ["⏱ 30 s"] };
  const DESC = "30 seconds · tap the ink color";
  const ES = {
    "Color Clash": "Choque de Colores",
    "Tap the color of the ink, not the word.": "Toca el color de la tinta, no la palabra.",
    "30 seconds. Wrong taps cost points.": "30 segundos. Los errores restan puntos.",
    [INTRO]: "30 segundos. Aparece el nombre de un color escrito con tinta de otro color. Toca el color de la TINTA, no la palabra. Cada palabra tiene poco tiempo, y cada vez menos. Acierto +20, error −15, y si se acaba el tiempo de una palabra, 0. Hasta 1.000 puntos.",
    "Tap the ink, not the word.": "Toca la tinta, no la palabra.",
    "The word says one color, the ink is another. Tap the ink color. Wrong taps cost points.": "La palabra dice un color y la tinta es otro. Toca el color de la tinta. Los errores restan puntos.",
    "⏱ 30 s": "⏱ 30 s",
    [DESC]: "30 segundos · toca el color de la tinta",
    "30 seconds · ink color": "30 segundos · color de la tinta",
    "Tap the INK color.": "Toca el color de la TINTA.",
    "Right! +20": "¡Bien! +20",
    "Wrong. −15": "No. −15",
    "Too slow.": "Muy lento.",
    "Time!": "¡Tiempo!",
    "{0} right · {1} wrong · {2} missed": "{0} bien · {1} mal · {2} sin responder",
    "Color Clash · +{0}": "Choque de Colores · +{0}",
    "Score {0}": "Puntos {0}",
    "{0}s": "{0} s",
    "Ink color buttons": "Botones de color de tinta",
    "Word in {0} ink": "Palabra en tinta {0}",
    "red": "roja", "blue": "azul", "green": "verde", "yellow": "amarilla"
  };
  if (K) K.addEs(ES);

  function lang() { return root.BC_I18N && root.BC_I18N.LANG === "es" ? "es" : "en"; }
  function wordOf(c, lng) { return (lng || lang()) === "es" ? c.es : c.en; }
  function limitFor(i) { return Math.max(LIMIT_MIN, LIMIT_START - LIMIT_STEP * i); }
  // Seeded order. The word and the ink always differ, and neither repeats the one before.
  function sequence(seed, count) {
    const rng = K.rngFor(seed, "cc-seq");
    const out = [];
    let prev = null;
    for (let i = 0; i < count; i++) {
      let w, k, guard = 0;
      do {
        w = Math.floor(rng() * 4);
        k = Math.floor(rng() * 4);
        guard++;
      } while (guard < 200 && (w === k || (prev && (prev.word === w || prev.ink === k))));
      prev = { word: w, ink: k };
      out.push(prev);
    }
    return out;
  }
  function scoreRun(right, wrong) {
    return Math.max(0, Math.min(CAP, RIGHT * (Number(right) || 0) - WRONG * (Number(wrong) || 0)));
  }

  function openPlay(env) {
    const body = env.screen(env.tr(NAME), env.tr("30 seconds · ink color"));
    const wrap = K.node("div", "tz-play cc-play");
    const hud = K.node("div", "mm-hud");
    const score = K.node("span", "mm-chip mm-pairs", env.tr("Score {0}", "0"));
    const time = K.node("span", "mm-chip mm-time", env.tr("{0}s", "30"));
    hud.append(score, time);
    const arena = K.node("div", "rt-arena cc-arena");
    const word = K.node("div", "cc-word");
    word.setAttribute("aria-live", "assertive");
    const bar = K.node("div", "cc-limit");
    const fill = K.node("i", "cc-limit-fill");
    bar.append(fill);
    arena.append(word, bar);
    const status = K.node("div", "rt-status cc-status", env.tr("Tap the INK color."));
    const grid = K.node("div", "cc-btns");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", env.tr("Ink color buttons"));
    const btns = COLORS.map(c => {
      const b = K.node("button", "cc-btn");
      b.type = "button";
      b.dataset.color = c.id;
      b.style.setProperty("--cc", c.hex);
      const sw = K.node("span", "cc-sw");
      sw.setAttribute("aria-hidden", "true");
      b.append(sw, K.node("span", "cc-lab", wordOf(c)));
      b.disabled = true;
      grid.append(b);
      return b;
    });
    wrap.append(hud, arena, status, grid);
    body.append(wrap);
    if (env.scheduleFit) env.scheduleFit();
    return { body, wrap, score, time, arena, word, fill, status, grid, btns };
  }

  async function run(env) {
    try { return await runInner(env); }
    catch (err) {
      try { if (typeof console !== "undefined" && console.error) console.error("ColorClash.run", err); } catch (e) {}
      if (env && typeof env.onError === "function") env.onError(err);
      throw err;
    }
  }
  async function runInner(env) {
    const seed = String((env && env.seed) || "colorclash|proto");
    await K.howto(env, NAME, HOW);
    const ui = openPlay(env);
    const clock = K.makeClock();
    const seq = sequence(seed, 200);
    let right = 0, wrong = 0, missed = 0, i = 0;
    let total = 0;
    try {
      await K.countdown(ui.arena, clock, 550);
      if (!K.connected(ui.body)) return 0;
      const end = clock.now() + DURATION_MS;
      ui.btns.forEach(b => { b.disabled = false; });
      await new Promise(resolve => {
        let cur = null, shownAt = 0, limit = 0, locked = false, finished = false;
        const offs = [];
        const paintScore = () => { ui.score.textContent = env.tr("Score {0}", K.fmtN(scoreRun(right, wrong))); };
        const show = () => {
          cur = seq[i % seq.length];
          const ink = COLORS[cur.ink];
          ui.word.textContent = wordOf(COLORS[cur.word]);
          ui.word.style.color = ink.hex;
          ui.word.dataset.ink = ink.id;
          ui.word.dataset.word = COLORS[cur.word].id;
          ui.word.setAttribute("aria-label", env.tr("Word in {0} ink", env.tr(ink.id)) + ": " + wordOf(COLORS[cur.word]));
          ui.word.classList.remove("cc-pop");
          void ui.word.offsetWidth;
          if (!K.reducedMotion()) ui.word.classList.add("cc-pop");
          shownAt = clock.now();
          limit = limitFor(i);
          locked = false;
          ui.word.dataset.live = "1";
          ui.word.classList.remove("cc-wait");
        };
        const advance = (gap) => {
          locked = true;
          ui.word.dataset.live = "0";
          ui.word.classList.add("cc-wait"); // the answered word fades so nobody answers it twice
          i++;
          setTimeout(() => { if (!finished) show(); }, gap);
        };
        const flash = (cls) => {
          ui.arena.classList.remove("cc-good", "cc-bad");
          void ui.arena.offsetWidth;
          ui.arena.classList.add(cls);
        };
        const pick = idx => {
          if (finished || locked || !cur) return;
          if (idx === cur.ink) { right++; flash("cc-good"); ui.status.textContent = env.tr("Right! +20"); }
          else { wrong++; flash("cc-bad"); ui.status.textContent = env.tr("Wrong. −15"); }
          paintScore();
          if (env.onRound) env.onRound(scoreRun(right, wrong));
          advance(idx === cur.ink ? 90 : 260);
        };
        ui.btns.forEach((b, idx) => offs.push(K.bindTap(b, ev => { if (ev && ev.preventDefault) ev.preventDefault(); pick(idx); })));
        const onKey = ev => {
          const idx = COLORS.findIndex(c => c.key === ev.key);
          if (idx >= 0) { ev.preventDefault(); pick(idx); }
        };
        document.addEventListener("keydown", onKey);
        const stop = () => {
          if (finished) return;
          finished = true;
          offs.forEach(f => f());
          document.removeEventListener("keydown", onKey);
          ui.btns.forEach(b => { b.disabled = true; });
          resolve();
        };
        show();
        const tick = () => {
          if (finished) return;
          if (!K.connected(ui.body)) { stop(); return; }
          const t = clock.now();
          const left = Math.max(0, end - t);
          ui.time.textContent = env.tr("{0}s", String(Math.ceil(left / 1000)));
          ui.time.classList.toggle("low", left <= 5000);
          if (left <= 0) { stop(); return; }
          if (!locked) {
            const used = t - shownAt;
            ui.fill.style.transform = "scaleX(" + Math.max(0, 1 - used / limit).toFixed(3) + ")";
            if (used >= limit) { missed++; flash("cc-bad"); ui.status.textContent = env.tr("Too slow."); advance(200); }
          }
          K.nextFrame(tick);
        };
        K.nextFrame(tick);
      });
    } finally { clock.stop(); }
    total = scoreRun(right, wrong);
    ui.word.textContent = env.tr("Time!");
    ui.word.style.color = "";
    ui.fill.style.transform = "scaleX(0)";
    ui.status.textContent = env.tr("{0} right · {1} wrong · {2} missed", String(right), String(wrong), String(missed));
    K.showToast(env.tr("Color Clash · +{0}", String(total)));
    ui.grid.remove();
    if (env.onDone && K.connected(ui.body)) env.onDone(total, right + "/" + wrong + "/" + missed, ui.body);
    return total;
  }

  const api = { NAME, DESC, INTRO, CARD, HOW, ES, COLORS, DURATION_MS, RIGHT, WRONG, CAP, LIMIT_START, LIMIT_STEP, LIMIT_MIN,
    limitFor, sequence, scoreRun, wordOf, run };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ColorClash = api;
})(typeof window !== "undefined" ? window : globalThis);
