/* Daily Dose New Year's theme: decorations, fireworks, confetti, and the New Year score lines.
   Cosmetic only. Never touches scoring, timers, saved results, the leaderboard or Supabase.
   Runs only when newyear.js turned the theme on (html.newyear). Lines are [English, Spanish] pairs. */
(function (root) {
  "use strict";
  var ROAST = {
    zero: [
      ["Zero. Even the countdown clock looked away.", "Cero. Hasta el reloj de la cuenta regresiva miró a otro lado."],
      ["A perfect zero. Not a single spark of a point.", "Un cero perfecto. Ni una chispa de punto."],
      ["Zero points. 2027 still starts tomorrow.", "Cero puntos. 2027 igual empieza mañana."]
    ],
    meltdown: [
      ["The ball dropped. So did the score.", "Cayó la bola. El puntaje también."],
      ["Your brain left the party early.", "Tu cerebro se fue de la fiesta temprano."],
      ["That was a fizzle, not a firework.", "Eso fue un chisporroteo, no un fuego artificial."],
      ["The party horn stayed quiet. Gently.", "El matasuegras se quedó callado. Con cariño."],
      ["Tomorrow is a brand-new countdown.", "Mañana es una cuenta regresiva totalmente nueva."]
    ],
    rough: [
      ["A few sparks made it. The rest stayed in the box.", "Unas cuantas chispas salieron. El resto se quedó en la caja."],
      ["The lights are on, but a few bulbs popped.", "Las luces están prendidas, pero se fundieron unos focos."],
      ["Not your best Clash. A toast will help.", "No fue tu mejor Clash. Un brindis ayuda."],
      ["Midnight came. The score is still waking up.", "Llegó la medianoche. El puntaje todavía se está despertando."],
      ["A little quiet out there. Shake it off and try tomorrow.", "Estuvo un poco callado. Sacúdetelo y vuelve mañana."]
    ],
    mid: [
      ["Happy enough. Okay, happy.", "Bastante feliz. Bueno, feliz."],
      ["A solid party-favor of a score.", "Un puntaje digno de un recuerdo de fiesta."],
      ["Not the finale, not a dud. Right in the middle.", "Ni el final, ni un fallido. Justo a la mitad."],
      ["Lukewarm cider. Fine, not legendary.", "Sidra tibia. Está bien, pero no es leyenda."],
      ["The paper hat of scores. Festive enough.", "El gorro de papel de los puntajes. Bastante festivo."]
    ],
    solid: [
      ["Nice. The DJ is taking notes.", "Bien. El DJ está tomando nota."],
      ["That score comes with a noisemaker.", "Ese puntaje viene con un matasuegras."],
      ["You just moved up the guest list.", "Acabas de subir en la lista de invitados."],
      ["A little confetti for you. Softly.", "Un poco de confeti para ti. Suavecito."],
      ["Almost the last firework of the night.", "Casi el último fuego artificial de la noche."]
    ],
    great: [
      ["Hold on, that's a big score!", "¡Espera, qué gran puntaje!"],
      ["The fireworks are doing victory laps.", "Los fuegos artificiales están dando vueltas de victoria."],
      ["You're the gold at the top of the clock.", "Eres el oro de la punta del reloj."],
      ["Save you a glass. That was sharp.", "Te guardo una copa. Eso estuvo fino."],
      ["Confetti for you. The big handful.", "Confeti para ti. Del puñado grande."]
    ],
    legend: [
      ["Legend of the countdown.", "Leyenda de la cuenta regresiva."],
      ["The party is chanting your name.", "La fiesta está cantando tu nombre."],
      ["You didn't play. You rang in the year.", "No jugaste. Recibiste el año."],
      ["That's a sky full of points.", "Eso es un cielo lleno de puntos."],
      ["2027 wants to know your secret.", "2027 quiere saber tu secreto."]
    ],
    perfect: [
      ["Perfect! The whole sky is yours.", "¡Perfecto! Todo el cielo es tuyo."],
      ["5,000. Every spark, every toast.", "5,000. Cada chispa, cada brindis."],
      ["Flawless. Midnight is sending a medal.", "Impecable. La medianoche te manda una medalla."]
    ]
  };
  var TEMPLATES = [
    ["{score} points and a {streak}-day streak. The new year noticed.", "{score} puntos y una racha de {streak} días. El año nuevo se dio cuenta."],
    ["Your {best} was a firework. Your {worst}? A dud.", "Tu {best} fue un fuego artificial. ¿Tu {worst}? Uno que no explotó."],
    ["Better than {pct}% today. Midnight saw that.", "Mejor que el {pct}% hoy. La medianoche lo vio."]
  ];
  var CAT = {
    top: [["Nailed it. Midnight is impressed.", "Perfecto. La medianoche quedó impresionada."], ["Clean sweep. Cue the fireworks.", "Barrida total. Que suenen los fuegos."], ["Wrapped up with a gold bow.", "Listo y con moño dorado."]],
    good: [["Nice! A toast for you.", "¡Bien! Un brindis para ti."], ["Keep going. The night is young.", "Sigue así. La noche es joven."], ["Bright work.", "Trabajo brillante."]],
    mid: [["Half sparkle, half quiet.", "Mitad brillo, mitad silencio."], ["Still waiting on the countdown.", "Todavía esperas la cuenta regresiva."], ["Could be worse. Could be better. Could be cake.", "Podría ser peor. Podría ser mejor. Podría ser pastel."]],
    low: [["That one fizzled.", "Esa no explotó."], ["A dud for that one.", "Un fallido para esa."], ["The confetti missed that one.", "El confeti no llegó a esa."]],
    zero: [["A sparkler of zero.", "Una bengala de cero."], ["Zero. The clock is pretending it didn't see.", "Cero. El reloj finge que no vio."], ["Nothing. Next category, party horn first.", "Nada. En la siguiente, primero el matasuegras."]]
  };
  function lang() { try { return (root.BC_I18N && root.BC_I18N.LANG) === "es" ? 1 : 0; } catch (e) { return 0; } }
  function pick(pair, l) { return pair[l == null ? lang() : l]; }
  function templateReady(s, ctx, practice) {
    if (s.indexOf("{pct}") >= 0 && ctx.pct == null) return false;
    if (s.indexOf("{streak}") >= 0 && (!(ctx.streak >= 2) || practice)) return false;
    if ((s.indexOf("{best}") >= 0 || s.indexOf("{worst}") >= 0) && !ctx.unique) return false;
    return true;
  }
  function pool(band, ctx, practice, l) {
    var list = ROAST[band] || ROAST.mid, out = list.map(function (p, i) { return { id: "ny:" + band + ":" + i, en: pick(p, l) }; });
    if (band !== "zero" && band !== "perfect") TEMPLATES.forEach(function (p, i) { if (templateReady(p[0], ctx || {}, practice)) out.push({ id: "ny:tpl:" + i, en: pick(p, l), tpl: true }); });
    return out;
  }
  function catQuip(band, k, l) { var list = CAT[band] || CAT.mid; return pick(list[((k % list.length) + list.length) % list.length], l); }
  function hello(l) { return pick(["Happy New Year · 2027", "Feliz Año Nuevo · 2027"], l); }
  var api = { ROAST: ROAST, TEMPLATES: TEMPLATES, CAT: CAT, pool: pool, catQuip: catQuip, templateReady: templateReady, hello: hello };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var X = root.BCNewYear;
  if (!X) return;
  for (var k in api) X[k] = api[k];
  if (!X.on || !root.document) return;

  var doc = root.document, de = doc.documentElement;
  var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }
  function div(cls, style) { var d = doc.createElement("div"); d.className = cls; if (style) d.setAttribute("style", style); return d; }
  function boot() {
    var app = doc.getElementById("app"), body = doc.body;
    if (!app || !body) return;
    var deco = div("ny-deco"); deco.id = "ny-deco"; deco.setAttribute("aria-hidden", "true");
    var orn = div("ny-orn-layer"); orn.setAttribute("aria-hidden", "true");
    [["gold", 66, 34, -5, 0, 0], ["night", 77, 96, 6, -1.2, 0], ["pink", 88, 56, -7, -2.1, 0], ["gold", 5, 70, 5, -0.6, 1], ["pink", 12, 30, -6, -1.8, 1]].forEach(function (o) {
      var w = div("ny-orn-wrap" + (o[5] ? " ny-wide" : ""), "left:" + o[1] + "%;--len:" + o[2] + "px;--sw:" + o[3] + "deg;--dly:" + o[4] + "s");
      w.append(div("ny-orn-str"), div("ny-orn-ball ny-" + o[0])); orn.append(w);
    });
    deco.append(
      div("ny-clock ny-s-home"), div("ny-year ny-s-home"),
      div("ny-garland ny-s-intro ny-s-results"),
      div("ny-spark ny-f-tl ny-s-game"), div("ny-spark ny-f-tr ny-s-game"), div("ny-spark ny-f-bl ny-s-game"), div("ny-spark ny-f-br ny-s-game"),
      div("ny-skyline ny-s-home ny-s-intro ny-s-results ny-s-other"),
      div("ny-glasses ny-s-intro"), div("ny-horn ny-s-intro"),
      div("ny-stillburst ny-s-home ny-s-results")
    );
    var first = body.querySelector(".bg-wrap");
    if (first && first.nextSibling) body.insertBefore(deco, first.nextSibling); else body.prepend(deco);
    body.insertBefore(orn, deco.nextSibling);

    var obs = null, last = "", burstOnce = "";
    function scene() {
      if (body.classList.contains("in-game")) return app.querySelector(".intro,.wg-intro") ? "intro" : "game";
      if (app.querySelector(".final")) return "results";
      if (app.querySelector(".path")) return "home";
      return "other";
    }
    function add(host, cls, ref) { if (!host || host.querySelector(":scope > ." + cls.split(" ")[0])) return null; var d = div(cls); d.setAttribute("aria-hidden", "true"); if (ref) host.insertBefore(d, ref); else host.append(d); return d; }
    function scaled(el) {
      var n = el.querySelector("[data-score]"), caps = el.querySelectorAll("small"), tot = n ? Number(n.getAttribute("data-score")) : 0, cap = 5000;
      if (caps.length) { var m = /([\d,]+)\s*$/.exec(caps[caps.length - 1].textContent || ""); if (m) cap = Number(m[1].replace(/,/g, "")) || 5000; }
      return cap ? tot / cap * 5000 : 0;
    }
    function rect(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }
    function glyphBox(logo, from, to) {
      var t = logo.firstChild; if (!t || t.nodeType !== 3) return null;
      var rg = doc.createRange(); rg.setStart(t, from); rg.setEnd(t, to); return rg.getBoundingClientRect();
    }
    function heroInfo(logo) {
      var lr = rect(logo);
      var dtop = parseFloat(logo.style.getPropertyValue("--ny-dtop")) || 0, ext = parseFloat(logo.style.getPropertyValue("--ny-hat-ext")) || 0;
      return { letterTop: lr.t + dtop, hatTop: lr.t + dtop - ext, daily: glyphBox(logo, 0, 5) };
    }
    function headroom(logo) {
      var hero = logo.closest(".hero");
      if (!hero || hero.classList.contains("small")) return;
      hero.style.marginTop = "";
      var toggle = app.querySelector(":scope > .lang-toggle");
      if (!toggle || getComputedStyle(toggle).position !== "absolute" || !toggle.getBoundingClientRect().height) return;
      var info = heroInfo(logo), tb = rect(toggle).b;
      var shift = Math.ceil(tb + 8 - info.hatTop);
      if (shift > 0) hero.style.marginTop = shift + "px";
    }
    function layoutTop(logo) {
      var hero = logo.closest(".hero");
      if (!hero || hero.classList.contains("small")) return;
      if (getComputedStyle(logo).position === "static") logo.style.position = "relative";
      headroom(logo);
      var clock = deco.querySelector(".ny-clock"), year = deco.querySelector(".ny-year");
      if (!clock) return;
      var info = heroInfo(logo), daily = info.daily; if (!daily) return;
      var vw = doc.documentElement.clientWidth;
      var dose = null, span = logo.querySelector("span");
      if (span) { var rr = doc.createRange(); rr.selectNodeContents(span); dose = rr.getBoundingClientRect(); }
      var boxes = [];
      if (daily) boxes.push(daily);
      if (dose) boxes.push(dose);
      var tg = hero.querySelector(".tag"); if (tg) boxes.push(tg.getBoundingClientRect());
      var hello = hero.querySelector(".ny-hello"); if (hello) boxes.push(hello.getBoundingClientRect());
      function fits(spot) {
        if (!spot) return false;
        var sb = { l: spot.l, t: spot.t, r: spot.l + spot.w, b: spot.t + spot.w + Math.round(spot.w * 0.38) };
        if (sb.l < 4 || sb.t < 2 || sb.r > vw - 4) return false;
        for (var i = 0; i < boxes.length; i++) {
          var bx = boxes[i];
          if (!(sb.r + 4 <= bx.left || bx.right + 4 <= sb.l || sb.b + 4 <= bx.top || bx.bottom + 4 <= sb.t)) return false;
        }
        return true;
      }
      var spot = null, tries = [];
      // Keep the clock in the open sky, clear of DAILY / DOSE and the tagline.
      if (vw >= 900) {
        tries.push({ l: Math.max(12, daily.left - 88 - 18), t: 10, w: 88 });
        tries.push({ l: Math.max(12, daily.left - 72 - 14), t: 8, w: 72 });
      } else {
        var under = 8;
        orn.querySelectorAll(".ny-orn-ball").forEach(function (b) { var r = b.getBoundingClientRect(); if (r.width && r.right > vw - 80) under = Math.max(under, r.bottom + 6); });
        [58, 48, 42].forEach(function (w) {
          tries.push({ l: vw - w - 10, t: 8, w: w });
          tries.push({ l: vw - w - 10, t: under, w: w });
          if (daily.left - w - 12 > 4) tries.push({ l: Math.max(6, daily.left - w - 10), t: 8, w: w });
        });
      }
      for (var ti = 0; ti < tries.length && !spot; ti++) if (fits(tries[ti])) spot = tries[ti];
      if (!spot) { clock.classList.add("ny-hide"); if (year) year.classList.add("ny-hide"); return; }
      clock.classList.remove("ny-hide");
      clock.style.width = clock.style.height = Math.round(spot.w) + "px";
      clock.style.top = Math.round(spot.t) + "px";
      clock.style.left = Math.round(spot.l) + "px";
      if (year) {
        year.classList.remove("ny-hide");
        var yw = Math.round(spot.w * 1.15), yh = Math.round(spot.w * 0.34);
        var yl = Math.round(spot.l - spot.w * 0.07), yt = Math.round(spot.t + spot.w + 4);
        var badge = { left: yl, right: yl + yw, top: yt, bottom: yt + yh };
        var hitBall = false;
        orn.querySelectorAll(".ny-orn-ball").forEach(function (b) {
          var r = b.getBoundingClientRect();
          if (r.width && !(badge.right + 2 <= r.left || r.right + 2 <= badge.left || badge.bottom + 2 <= r.top || r.bottom + 2 <= badge.top)) hitBall = true;
        });
        if (hitBall && spot.l - yw - 8 > 4) { yl = Math.round(spot.l - yw - 6); yt = Math.round(spot.t + Math.max(0, (spot.w - yh) / 2)); }
        year.style.width = yw + "px";
        year.style.height = yh + "px";
        year.style.top = yt + "px";
        year.style.left = yl + "px";
      }
    }
    var relayout = function () { app.querySelectorAll(".hero .logo").forEach(function (lg) { var i = lg.querySelector(".ny-hat"); if (i && X.placeHat) X.placeHat(lg, i); layoutTop(lg); }); };
    root.addEventListener("resize", relayout);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);

    function banner() {
      var hero = app.querySelector(".hero:not(.small)");
      if (!hero) return;
      var b = hero.querySelector(".ny-hello");
      if (!b) {
        b = doc.createElement("p");
        b.className = "ny-hello";
        var date = hero.querySelector(".date");
        if (date && date.nextSibling) hero.insertBefore(b, date.nextSibling); else hero.append(b);
      }
      b.textContent = hello();
    }

    function update() {
      var s = scene();
      if (s !== last) { last = s; de.setAttribute("data-ny-scene", s); if (X.fxScene) X.fxScene(s); }
      banner();
      app.querySelectorAll(".hero .logo").forEach(function (lg) {
        var i = lg.querySelector(".ny-hat");
        if (!i) { i = doc.createElement("i"); i.className = "ny-hat"; i.setAttribute("aria-hidden", "true"); lg.append(i); }
        if (X.placeHat) X.placeHat(lg, i);
        layoutTop(lg);
      });
      var board = app.querySelector(".day-board");
      if (s === "home" && board && !(board.previousElementSibling && board.previousElementSibling.classList.contains("ny-peek"))) {
        var pk = div("ny-peek"); pk.setAttribute("aria-hidden", "true"); pk.append(div("ny-peek-horn")); board.parentNode.insertBefore(pk, board);
      }
      if (s === "results") {
        var fin = app.querySelector(".final"), hero = app.querySelector(".hero.small");
        if (hero) add(hero, "ny-glasses-mini");
        if (fin) {
          var d = add(fin, "ny-horn-mini");
          if (d && scaled(fin) > 3000) d.classList.add("ny-pop");
          if (scaled(fin) >= 3000 && burstOnce !== "results") { burstOnce = "results"; if (X.burst) X.burst(true); }
        }
      }
      var cs = app.querySelector(".cat-score");
      if (cs && !cs.querySelector(":scope > .ny-mini")) {
        var n = cs.querySelector("[data-score]"), capm = /([\d,]+)\s*$/.exec((cs.querySelectorAll("small")[1] || {}).textContent || ""), cap = capm ? Number(capm[1].replace(/,/g, "")) : 1000;
        var good = n && cap && Number(n.getAttribute("data-score")) / cap >= 0.65;
        add(cs, "ny-mini " + (good ? "ny-mini-horn ny-pop" : "ny-mini-clock"));
        if (good && burstOnce !== "cat") { burstOnce = "cat"; if (X.burst) X.burst(false); }
      }
      var modal = doc.querySelector(".result-modal__card");
      if (modal) {
        add(modal, "ny-glasses-mini ny-modal");
        if (burstOnce !== "modal") { burstOnce = "modal"; if (X.burst) X.burst(true); }
      }
      if (s !== "results") burstOnce = s === "home" ? burstOnce : "";
    }
    function run() { if (obs) obs.disconnect(); try { update(); } finally { if (obs) { obs.observe(app, { childList: true, subtree: true }); obs.observe(body, { attributes: true, attributeFilter: ["class"], childList: true }); } } }
    obs = new root.MutationObserver(run);
    run();

    // One canvas: fireworks + confetti, ~30 fps, paused when hidden, never created for reduced motion.
    var cv = null, ctx = null, bits = [], sparks = [], rockets = [], raf = 0, lastT = 0, W = 0, H = 0, sceneNow = last, nextLaunch = 0;
    var COLORS = ["#F2C230", "#E23D7A", "#3DD6FF", "#FFF6E8", "#FF8A3D", "#9B7BFF"];
    function confettiTarget() {
      if (sceneNow === "game" || sceneNow === "results") return 0;
      var small = (root.innerWidth || 800) < 600, base = small ? 16 : 32;
      return sceneNow === "intro" ? Math.round(base * 0.55) : base;
    }
    function size() { W = root.innerWidth || 800; H = root.innerHeight || 600; cv.width = W; cv.height = H; }
    function spawnBit(top) {
      return { x: Math.random() * W, y: top ? -12 : Math.random() * H, v: 28 + Math.random() * 36, w: 5 + Math.random() * 5, h: 8 + Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 4, c: COLORS[Math.floor(Math.random() * COLORS.length)], ph: Math.random() * 6.28 };
    }
    function launch(big) {
      var homeSky = sceneNow === "home" || sceneNow === "results";
      var x = homeSky ? W * (W < 700 ? 0.74 : 0.22 + Math.random() * 0.56) : W * (0.18 + Math.random() * 0.64);
      var y = H * (sceneNow === "game" ? 0.12 : homeSky ? 0.09 : 0.16);
      rockets.push({ x: x, y: H * 0.72, tx: x + (Math.random() - 0.5) * 40, ty: y, c: COLORS[Math.floor(Math.random() * 3)], life: 0 });
      if (big) {
        rockets.push({ x: W * 0.22, y: H * 0.7, tx: W * (W < 700 ? 0.78 : 0.24), ty: H * 0.08, c: "#F2C230", life: 0 });
        rockets.push({ x: W * 0.78, y: H * 0.7, tx: W * (W < 700 ? 0.86 : 0.76), ty: H * 0.12, c: "#E23D7A", life: 0 });
      }
    }
    function explode(r, big) {
      var n = big ? 36 : (sceneNow === "game" ? 10 : 26);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * 6.2832, sp = (big ? 90 : 64) + Math.random() * 50;
        sparks.push({ x: r.tx, y: r.ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.35, c: i % 2 ? r.c : COLORS[i % COLORS.length], r: big ? 3.2 : 2.6 });
      }
    }
    function frame(t) {
      raf = root.requestAnimationFrame(frame);
      if (t - lastT < 33) return;
      var dt = Math.min(0.1, (t - lastT) / 1000); lastT = t;
      var want = confettiTarget();
      while (bits.length < want) bits.push(spawnBit(false));
      if (bits.length > want) bits.length = want;
      ctx.clearRect(0, 0, W, H);
      var blocks = [];
      doc.querySelectorAll("#app .logo, #app .tag, #app .date, #app .ny-hello, #app .step, #app .btn, #app .day-board, #app .final, #app .cat-score, #app .share, #app .stats, #app .rules, #app p, #app h2, #app .sg-card, #app .board-tab, #app .score-graph, .result-modal__card, .top, .rv-screen").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width && r.height) blocks.push(r);
      });
      function covered(x, y) {
        for (var i = 0; i < blocks.length; i++) {
          var r = blocks[i];
          if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2) return true;
        }
        return false;
      }
        if (sceneNow !== "game" && t > nextLaunch) {
        launch(sceneNow === "home" || sceneNow === "results");
        nextLaunch = t + (sceneNow === "home" || sceneNow === "results" ? 1100 : 2400);
      }
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i]; r.life += dt * 1.8;
        r.x += (r.tx - r.x) * 0.12; r.y += (r.ty - r.y) * 0.12;
        ctx.fillStyle = r.c; ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, 6.2832); ctx.fill();
        if (r.life >= 1 || Math.abs(r.y - r.ty) < 6) { explode(r, sceneNow === "results"); rockets.splice(i, 1); }
      }
      for (var s = sparks.length - 1; s >= 0; s--) {
        var p = sparks[s]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 38 * dt; p.life -= dt * 0.85;
        if (p.life <= 0) { sparks.splice(s, 1); continue; }
        if (!covered(p.x, p.y)) { ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 2.4, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
      }
      for (var b = 0; b < bits.length; b++) {
        var f = bits[b]; f.y += f.v * dt; f.ph += dt; f.rot += f.vr * dt;
        if (f.y > H + 12) bits[b] = f = spawnBit(true);
        var cx = f.x + Math.sin(f.ph) * 10;
        if (!covered(cx, f.y)) { ctx.save(); ctx.translate(cx, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore(); }
      }
      for (var k = 0; k < blocks.length; k++) {
        var box = blocks[k];
        ctx.clearRect(box.left - 3, box.top - 3, box.width + 6, box.height + 6);
      }
    }
    function startFx() {
      if (reduced() || doc.hidden || raf) return;
      if (!cv) { cv = doc.createElement("canvas"); cv.id = "ny-fx"; cv.setAttribute("aria-hidden", "true"); ctx = cv.getContext("2d"); size(); doc.body.insertBefore(cv, deco.nextSibling); }
      lastT = 0; nextLaunch = 0; raf = root.requestAnimationFrame(frame);
    }
    function stopFx(remove) { if (raf) root.cancelAnimationFrame(raf); raf = 0; if (remove && cv) { cv.remove(); cv = null; ctx = null; bits = []; sparks = []; rockets = []; } }
    X.fxScene = function (s) { sceneNow = s; if (s === "game") { sparks = []; rockets = []; bits = []; } };
    X.fxCount = function () { return bits.length + sparks.length; };
    X.burst = function (big) { if (reduced() || !cv) return; launch(!!big); if (big) launch(true); };
    function sync() { if (reduced()) { de.classList.add("newyear-still"); stopFx(true); } else { de.classList.remove("newyear-still"); startFx(); } }
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stopFx(false); else sync(); });
    root.addEventListener("resize", function () { if (cv) size(); });
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", sync); else if (mq.addListener) mq.addListener(sync); }
    function scrolled() { de.classList.toggle("ny-scrolled", (root.pageYOffset || 0) > 120); }
    root.addEventListener("scroll", scrolled, { passive: true }); scrolled();
    sync();
    if (!reduced() && (sceneNow === "home" || sceneNow === "")) setTimeout(function () { if (X.burst) X.burst(true); }, 280);
  }
  if (doc.body) boot(); else doc.addEventListener("DOMContentLoaded", boot);
})(typeof window !== "undefined" ? window : globalThis);
