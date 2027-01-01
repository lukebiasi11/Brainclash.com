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
  var NYE = { ROAST: ROAST, TEMPLATES: TEMPLATES, CAT: CAT };
  var DAY_ROAST = {
    zero: [
      ["Zero. 2027 still starts with a clean page.", "Cero. 2027 igual empieza con una página en blanco."],
      ["A perfect zero. The new year noticed, gently.", "Un cero perfecto. El año nuevo se dio cuenta, con cariño."],
      ["Zero points. Tomorrow is still a fresh start.", "Cero puntos. Mañana sigue siendo un comienzo nuevo."]
    ],
    meltdown: [
      ["The year turned. The score stayed in last year.", "El año cambió. El puntaje se quedó en el año pasado."],
      ["Your brain hit snooze on the new year.", "Tu cerebro le dio a repetir alarma en el año nuevo."],
      ["That was a quiet start, not a celebration.", "Eso fue un comienzo callado, no una celebración."],
      ["The confetti waited. It can wait a little longer.", "El confeti esperó. Puede esperar un poquito más."],
      ["Fresh year, fresh try. This one can stay behind.", "Año nuevo, intento nuevo. Este se puede quedar atrás."]
    ],
    rough: [
      ["A few sparks made it into 2027. The rest stayed boxed.", "Unas cuantas chispas llegaron a 2027. El resto se quedó en la caja."],
      ["The lights are on. A few bulbs are still waking up.", "Las luces están prendidas. Unos focos todavía se están despertando."],
      ["Not your best Clash. A new year still helps.", "No fue tu mejor Clash. Un año nuevo igual ayuda."],
      ["Soft start. The rest of the year is still open.", "Comienzo suave. El resto del año sigue abierto."],
      ["A little quiet today. Shake it off and try tomorrow.", "Hoy estuvo un poco callado. Sacúdetelo y vuelve mañana."]
    ],
    mid: [
      ["Happy enough for day one. Okay, happy.", "Bastante feliz para el primer día. Bueno, feliz."],
      ["A solid first-page score for 2027.", "Un puntaje digno de la primera página de 2027."],
      ["Not a finale, not a blank page. Right in the middle.", "Ni un final, ni una página en blanco. Justo a la mitad."],
      ["Warm tea. Fine, not legendary.", "Té tibio. Está bien, pero no es leyenda."],
      ["The fresh-notebook of scores. Clean enough.", "El cuaderno nuevo de los puntajes. Bastante limpio."]
    ],
    solid: [
      ["Nice. 2027 is taking notes.", "Bien. 2027 está tomando nota."],
      ["That score comes with a fresh start.", "Ese puntaje viene con un comienzo nuevo."],
      ["You just opened the year on a good page.", "Acabas de abrir el año en una buena página."],
      ["A little confetti for day one. Softly.", "Un poco de confeti para el primer día. Suavecito."],
      ["Almost the bright start of the year.", "Casi el comienzo brillante del año."]
    ],
    great: [
      ["Hold on, that's a bright start!", "¡Espera, qué comienzo tan brillante!"],
      ["The new year is doing a little dance.", "El año nuevo está haciendo un bailecito."],
      ["You're the gold on the first morning.", "Eres el oro de la primera mañana."],
      ["Save you a seat. That was sharp.", "Te guardo un lugar. Eso estuvo fino."],
      ["Confetti for you. The big handful.", "Confeti para ti. Del puñado grande."]
    ],
    legend: [
      ["Legend of the first morning.", "Leyenda de la primera mañana."],
      ["2027 is chanting your name.", "2027 está cantando tu nombre."],
      ["You didn't play. You opened the year.", "No jugaste. Abriste el año."],
      ["That's a fresh start full of points.", "Eso es un comienzo nuevo lleno de puntos."],
      ["The new year wants to know your secret.", "El año nuevo quiere saber tu secreto."]
    ],
    perfect: [
      ["Perfect! The whole first day is yours.", "¡Perfecto! Todo el primer día es tuyo."],
      ["5,000. Every point, every fresh start.", "5,000. Cada punto, cada comienzo nuevo."],
      ["Flawless. 2027 is sending a medal.", "Impecable. 2027 te manda una medalla."]
    ]
  };
  var DAY_TEMPLATES = [
    ["{score} points and a {streak}-day streak. 2027 noticed.", "{score} puntos y una racha de {streak} días. 2027 se dio cuenta."],
    ["Your {best} was a fresh start. Your {worst}? Still waking up.", "Tu {best} fue un comienzo nuevo. ¿Tu {worst}? Todavía despertando."],
    ["Better than {pct}% today. The new year saw that.", "Mejor que el {pct}% hoy. El año nuevo lo vio."]
  ];
  var DAY_CAT = {
    top: [["Nailed it. 2027 is impressed.", "Perfecto. 2027 quedó impresionado."], ["Clean sweep. Fresh start secured.", "Barrida total. Comienzo nuevo asegurado."], ["Opened with a gold star.", "Abierto con una estrella dorada."]],
    good: [["Nice! A bright start for you.", "¡Bien! Un comienzo brillante para ti."], ["Keep going. The year is young.", "Sigue así. El año está joven."], ["Clear morning work.", "Trabajo de mañana despejada."]],
    mid: [["Half sparkle, half quiet.", "Mitad brillo, mitad silencio."], ["Still opening the new notebook.", "Todavía abres el cuaderno nuevo."], ["Could be worse. Could be better. Could be tea.", "Podría ser peor. Podría ser mejor. Podría ser té."]],
    low: [["That one started slowly.", "Esa empezó despacio."], ["A soft miss for that one.", "Un fallo suave para esa."], ["The confetti missed that one.", "El confeti no llegó a esa."]],
    zero: [["A blank page of zero.", "Una página en blanco de cero."], ["Zero. The new year is pretending it didn't see.", "Cero. El año nuevo finge que no vio."], ["Nothing. Next category, fresh start first.", "Nada. En la siguiente, primero un comienzo nuevo."]]
  };
  var DAY = { ROAST: DAY_ROAST, TEMPLATES: DAY_TEMPLATES, CAT: DAY_CAT };
  function bank(variant) { return variant === "nye" ? NYE : DAY; }
  function poolFor(variant, band, ctx, practice, l) {
    var b = bank(variant), list = b.ROAST[band] || b.ROAST.mid, tag = variant === "nye" ? "nye" : "ny";
    var out = list.map(function (p, i) { return { id: tag + ":" + band + ":" + i, en: pick(p, l) }; });
    if (band !== "zero" && band !== "perfect") b.TEMPLATES.forEach(function (p, i) { if (templateReady(p[0], ctx || {}, practice)) out.push({ id: tag + ":tpl:" + i, en: pick(p, l), tpl: true }); });
    return out;
  }
  function catFor(variant, band, k, l) { var list = bank(variant).CAT[band] || bank(variant).CAT.mid; return pick(list[((k % list.length) + list.length) % list.length], l); }
  function hello(l, variant) {
    return pick(variant === "nye" ? ["Happy New Year's Eve", "Feliz víspera de Año Nuevo"] : ["Happy New Year · 2027", "Feliz Año Nuevo · 2027"], l);
  }
  function pool(band, ctx, practice, l) { return poolFor("newyear", band, ctx, practice, l); }
  function catQuipDay(band, k, l) { return catFor("newyear", band, k, l); }
  var api = {
    ROAST: DAY_ROAST, TEMPLATES: DAY_TEMPLATES, CAT: DAY_CAT,
    NYE: NYE, DAY: DAY, pool: pool, catQuip: catQuipDay, poolFor: poolFor, catFor: catFor,
    templateReady: templateReady, hello: hello
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var X = root.BCNewYear;
  if (!X) return;
  for (var k in api) X[k] = api[k];
  X.pool = function (band, ctx, practice, l) { return poolFor(X.variant === "nye" ? "nye" : "newyear", band, ctx, practice, l); };
  X.catQuip = function (band, k, l) { return catFor(X.variant === "nye" ? "nye" : "newyear", band, k, l); };
  X.hello = function (l) { return hello(l, X.variant === "nye" ? "nye" : "newyear"); };
  if (!X.on || !root.document) return;

  var doc = root.document, de = doc.documentElement;
  var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }
  function div(cls, style) { var d = doc.createElement("div"); d.className = cls; if (style) d.setAttribute("style", style); return d; }
  function boot() {
    var app = doc.getElementById("app"), body = doc.body;
    if (!app || !body) return;
    var eve = X.variant === "nye";
    var deco = div("ny-deco"); deco.id = "ny-deco"; deco.setAttribute("aria-hidden", "true");
    var orn = div("ny-orn-layer"); orn.setAttribute("aria-hidden", "true");
    // Two balloons on phones, two more only on wide screens, kept to the open edge.
    (eve
      ? [["gold", 86, 36, -4, 0, "ny-phone"], ["pink", 94, 58, 5, -1.1, "ny-phone"],
         ["gold", 90, 42, -4, 0, "ny-desk"], ["pink", 96, 68, 5, -1.2, "ny-desk"]]
      : [["gold", 88, 34, -3, 0, "ny-phone"], ["night", 95, 54, 4, -1.1, "ny-phone"],
         ["gold", 91, 40, -3, 0, "ny-desk"], ["night", 96, 62, 4, -1.2, "ny-desk"]]
    ).forEach(function (o) {
      var w = div("ny-orn-wrap " + o[5], "left:" + o[1] + "%;--len:" + o[2] + "px;--sw:" + o[3] + "deg;--dly:" + o[4] + "s");
      w.append(div("ny-orn-str"), div("ny-orn-ball ny-" + o[0])); orn.append(w);
    });
    if (eve) {
      deco.append(
        div("ny-clock ny-s-home"),
        div("ny-streamer ny-streamer-tl ny-s-home"), div("ny-streamer ny-streamer-tr ny-s-home"),
        div("ny-lights ny-s-intro"),
        div("ny-spark ny-f-tl ny-s-game"), div("ny-spark ny-f-tr ny-s-game"),
        div("ny-glasses ny-s-home ny-s-results"), div("ny-horn ny-s-results"),
        div("ny-stillburst ny-s-home ny-s-results")
      );
    } else {
      deco.append(
        div("ny-sun ny-s-home"),
        div("ny-bunting ny-s-home"),
        div("ny-star ny-f-tl ny-s-game"), div("ny-star ny-f-tr ny-s-game"),
        div("ny-popper ny-s-results"), div("ny-sun ny-sun-results ny-s-results")
      );
    }
    var first = body.querySelector(".bg-wrap");
    if (first && first.nextSibling) body.insertBefore(deco, first.nextSibling); else body.prepend(deco);
    body.insertBefore(orn, deco.nextSibling);
    if (!eve) {
      function bottle(side) {
        var b = div("ny-bottle ny-bottle-" + side);
        b.append(div("ny-cork"), div("ny-foam"), div("ny-spray"));
        for (var i = 0; i < 6; i++) b.append(div("ny-bub ny-bub-" + i));
        for (var j = 0; j < 5; j++) b.append(div("ny-bit ny-bit-" + j));
        return b;
      }
      function cluster(kind) {
        var c = div("ny-champ ny-champ-" + kind);
        c.id = "ny-champ-" + kind;
        c.setAttribute("aria-hidden", "true");
        c.append(bottle("l"), div("ny-clink"), bottle("r"));
        return c;
      }
      body.insertBefore(cluster("home"), orn.nextSibling);
      body.insertBefore(cluster("results"), orn.nextSibling);
    }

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
      var clock = deco.querySelector(".ny-clock") || deco.querySelector(".ny-sun");
      var info = heroInfo(logo), daily = info.daily; if (!daily) return;
      var vw = doc.documentElement.clientWidth;
      orn.querySelectorAll(".ny-orn-wrap").forEach(function (w) { w.style.top = vw < 900 ? "64px" : "0px"; });
      if (!clock) return;
      var dose = null, span = logo.querySelector("span");
      if (span) { var rr = doc.createRange(); rr.selectNodeContents(span); dose = rr.getBoundingClientRect(); }
      var hat = logo.querySelector(".ny-hat");
      var boxes = [];
      if (daily) boxes.push(daily);
      if (dose) boxes.push(dose);
      if (hat) boxes.push(hat.getBoundingClientRect());
      var tg = hero.querySelector(".tag"); if (tg) boxes.push(tg.getBoundingClientRect());
      var hello = hero.querySelector(".ny-hello"); if (hello) boxes.push(hello.getBoundingClientRect());
      var toggle = app.querySelector(".lang-toggle"); if (toggle) boxes.push(toggle.getBoundingClientRect());
      orn.querySelectorAll(".ny-orn-ball").forEach(function (b) { var r = b.getBoundingClientRect(); if (r.width) boxes.push(r); });
      function fits(spot) {
        if (!spot) return false;
        var sb = { l: spot.l, t: spot.t, r: spot.l + spot.w, b: spot.t + spot.w };
        if (sb.l < 6 || sb.t < 4 || sb.r > vw - 6) return false;
        for (var i = 0; i < boxes.length; i++) {
          var bx = boxes[i];
          if (!(sb.r + 8 <= bx.left || bx.right + 8 <= sb.l || sb.b + 8 <= bx.top || bx.bottom + 8 <= sb.t)) return false;
        }
        return true;
      }
      var spot = null, tries = [];
      if (vw >= 900) {
        tries.push({ l: 18, t: 16, w: 72 });
        tries.push({ l: Math.max(12, daily.left - 84), t: 14, w: 64 });
      } else {
        tries.push({ l: vw - 56, t: 8, w: 46 });
        tries.push({ l: vw - 54, t: 52, w: 42 });
      }
      for (var ti = 0; ti < tries.length && !spot; ti++) if (fits(tries[ti])) spot = tries[ti];
      if (!spot) { clock.classList.add("ny-hide"); return; }
      clock.classList.remove("ny-hide");
      clock.style.width = clock.style.height = Math.round(spot.w) + "px";
      clock.style.top = Math.round(spot.t) + "px";
      clock.style.left = Math.round(spot.l) + "px";
      clock.style.right = "auto";
    }
    var relayout = function () { app.querySelectorAll(".hero .logo").forEach(function (lg) { var i = lg.querySelector(".ny-hat,.ny-mark"); if (i && eve && X.placeHat) X.placeHat(lg, i); if (i && !eve && X.placeStar) X.placeStar(lg, i); layoutTop(lg); }); };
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
      b.textContent = hello(null, eve ? "nye" : "newyear");
      var count = hero.querySelector(".ny-count");
      if (eve) {
        if (!count) {
          count = doc.createElement("p");
          count.className = "ny-count";
          if (b.nextSibling) hero.insertBefore(count, b.nextSibling); else hero.append(count);
        }
        count.textContent = midnightLabel();
        if (!hero.querySelector(".ny-glasses-hero")) {
          var glasses = div("ny-glasses-hero");
          glasses.setAttribute("aria-hidden", "true");
          hero.append(glasses);
        }
        placeGlasses(hero);
      } else {
        if (count) count.remove();
        var oldGlasses = hero.querySelector(".ny-glasses-hero");
        if (oldGlasses) oldGlasses.remove();
      }
    }
    function placeGlasses(hero) {
      var g = hero.querySelector(".ny-glasses-hero");
      if (!g || getComputedStyle(g).display === "none") return;
      var date = hero.querySelector(".date"), hello = hero.querySelector(".ny-hello");
      var anchor = date || hello;
      if (!anchor) return;
      var hr = hero.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      var w = 58, gap = 8;
      if (ar.right + gap + w > hr.right - 2) { g.classList.add("ny-hide"); return; }
      g.classList.remove("ny-hide");
      g.style.width = w + "px";
      g.style.height = "44px";
      g.style.left = Math.round(ar.right + gap - hr.left) + "px";
      g.style.right = "auto";
      g.style.top = Math.round(ar.top - hr.top - 8) + "px";
    }
    function midnightLabel() {
      var now = Date.now(), left = msToMidnight(now), h = Math.floor(left / 3600000), m = Math.floor(left % 3600000 / 60000), s = Math.floor(left % 60000 / 1000);
      var clock = h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      return (lang() ? "Medianoche en " : "Midnight in ") + clock;
    }
    function msToMidnight(ms) {
      try {
        var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)), o = {};
        parts.forEach(function (x) { o[x.type] = x.value; });
        var passed = ((+o.hour) * 3600 + (+o.minute) * 60 + (+o.second)) * 1000;
        return (86400000 - passed) % 86400000;
      } catch (e) { return 0; }
    }

    function update() {
      var s = scene();
      if (s !== last) { last = s; de.setAttribute("data-ny-scene", s); if (X.fxScene) X.fxScene(s); }
      banner();
      app.querySelectorAll(".hero .logo").forEach(function (lg) {
        var i = lg.querySelector(".ny-hat,.ny-mark");
        if (!i) { i = doc.createElement("i"); i.className = eve ? "ny-hat" : "ny-mark ny-star-hat"; i.setAttribute("aria-hidden", "true"); lg.append(i); }
        if (eve && X.placeHat) X.placeHat(lg, i);
        if (!eve && X.placeStar) X.placeStar(lg, i);
        layoutTop(lg);
      });
      var board = app.querySelector(".day-board");
      if (s === "home" && board && !(board.previousElementSibling && board.previousElementSibling.classList.contains("ny-peek"))) {
        var pk = div("ny-peek"); pk.setAttribute("aria-hidden", "true");
        if (eve) { pk.append(div("ny-peek-glasses"), div("ny-peek-horn")); }
        else pk.append(div("ny-peek-star"));
        board.parentNode.insertBefore(pk, board);
      }
      if (s === "results") {
        var fin = app.querySelector(".final");
        if (eve && fin && scaled(fin) >= 3000 && burstOnce !== "results") { burstOnce = "results"; if (X.burst) X.burst(true); }
      }
      var cs = app.querySelector(".cat-score");
      if (cs && !cs.querySelector(":scope > .ny-mini")) {
        var n = cs.querySelector("[data-score]"), capm = /([\d,]+)\s*$/.exec((cs.querySelectorAll("small")[1] || {}).textContent || ""), cap = capm ? Number(capm[1].replace(/,/g, "")) : 1000;
        var good = n && cap && Number(n.getAttribute("data-score")) / cap >= 0.65;
        add(cs, "ny-mini " + (eve ? (good ? "ny-mini-horn ny-pop" : "ny-mini-clock") : (good ? "ny-mini-star ny-pop" : "ny-mini-sun")));
        if (eve && good && burstOnce !== "cat") { burstOnce = "cat"; if (X.burst) X.burst(false); }
      }
      var modal = doc.querySelector(".result-modal__card");
      if (modal) {
        add(modal, eve ? "ny-glasses-mini ny-modal" : "ny-star-mini ny-modal");
        if (eve && burstOnce !== "modal") { burstOnce = "modal"; if (X.burst) X.burst(true); }
      }
      if (s !== "results") burstOnce = s === "home" ? burstOnce : "";
    }
    function run() { if (obs) obs.disconnect(); try { update(); } finally { if (obs) { obs.observe(app, { childList: true, subtree: true }); obs.observe(body, { attributes: true, attributeFilter: ["class"], childList: true }); } } }
    obs = new root.MutationObserver(run);
    run();

    // One canvas: fireworks + confetti, ~30 fps, paused when hidden, never created for reduced motion.
    var cv = null, ctx = null, bits = [], sparks = [], rockets = [], raf = 0, lastT = 0, W = 0, H = 0, sceneNow = last, nextLaunch = 0, skyFlip = 0;
    var COLORS = eve ? ["#F2C230", "#FF4F8B", "#5CE1FF", "#FFF6E8", "#FF9A3D", "#C9A6FF", "#7CFFB2"] : ["#F2C230", "#FFE27A", "#123A8C", "#FF5A7A", "#1E56C8", "#FFF8EA", "#FF9A3D"];
    function confettiTarget() {
      if (sceneNow === "game" || sceneNow === "intro") return 0;
      var small = (root.innerWidth || 800) < 600;
      if (sceneNow === "results") return small ? (eve ? 64 : 72) : (eve ? 96 : 108);
      return small ? (eve ? 64 : 70) : (eve ? 110 : 120);
    }
    function size() { W = root.innerWidth || 800; H = root.innerHeight || 600; cv.width = W; cv.height = H; }
    function spawnBit(top) {
      return { x: Math.random() * W, y: top ? -16 : Math.random() * H, v: 36 + Math.random() * 48, w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 5, c: COLORS[Math.floor(Math.random() * COLORS.length)], ph: Math.random() * 6.28, ribbon: Math.random() > 0.55 };
    }
    function skySpot() {
      skyFlip++;
      var phone = W < 700;
      var logo = doc.querySelector("#app .hero .logo");
      var logoTop = logo ? logo.getBoundingClientRect().top : H * 0.18;
      var slots;
      if (sceneNow === "results") {
        slots = phone ? [[0.72, 0.135], [0.80, 0.155], [0.64, 0.125]] : [[0.70, 0.12], [0.82, 0.14], [0.58, 0.11]];
      } else if (phone) {
        slots = [[0.58, 0], [0.66, 0], [0.52, 0]];
      } else {
        slots = [[0.40, 0], [0.48, 0], [0.33, 0], [0.54, 0]];
      }
      var s = slots[skyFlip % slots.length];
      var y = s[1] ? H * s[1] : Math.max(36, Math.min(logoTop - 58, phone ? 52 : 46));
      return { x: W * s[0], y: y };
    }
    function launch(big) {
      var spot = skySpot();
      rockets.push({ x: spot.x, y: Math.min(H * 0.62, spot.y + H * 0.28), tx: spot.x, ty: spot.y, c: COLORS[skyFlip % 3], life: 0, trail: [] });
      if (big && eve) {
        var a = skySpot(), b = skySpot();
        rockets.push({ x: a.x, y: Math.min(H * 0.66, a.y + H * 0.3), tx: a.x, ty: a.y, c: "#F2C230", life: 0, trail: [] });
        rockets.push({ x: b.x, y: Math.min(H * 0.66, b.y + H * 0.3), tx: b.x, ty: b.y, c: "#FF4F8B", life: 0, trail: [] });
      }
    }
    function explode(r, big) {
      var n = big ? 56 : 42;
      var reach = (W < 700 ? 132 : 168) * (big ? 1 : 0.82);
      for (var i = 0; i < n; i++) {
        var a = (i / n) * 6.2832 + Math.random() * 0.08, sp = reach * (0.45 + Math.random() * 0.55);
        sparks.push({ x: r.tx, y: r.ty, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.7, c: i % 2 ? r.c : COLORS[i % COLORS.length], r: big ? 4.4 : 3.6, glow: true });
      }
      sparks.push({ x: r.tx, y: r.ty, vx: 0, vy: 0, life: 0.7, c: "#FFF6E8", r: big ? 18 : 13, glow: true, core: true });
      if (sparks.length > 520) sparks.splice(0, sparks.length - 520);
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
      doc.querySelectorAll("#app .tag, #app .date, #app .ny-hello, #app .step, #app .btn, #app .day-board, #app .final, #app .cat-score, #app .share, #app .share-card, #app .stats, #app .rules, #app p, #app h1, #app h2, #app .sg-card, #app .board-tab, #app .score-graph, #app .lang-toggle, #app .prompt, #app .opt, #app .game-head, #app .lmap, .result-modal__card, .brand, .rv-screen, .ny-hat, .ny-mark, .ny-clock, .ny-sun, .ny-glasses, .ny-horn, .ny-count, .ny-orn-ball").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width && r.height) blocks.push(r);
      });
      doc.querySelectorAll("#app .logo").forEach(function (logo) {
        var lr = logo.getBoundingClientRect();
        var lh = parseFloat(getComputedStyle(logo).lineHeight);
        if (!(lh > 0)) lh = lr.height / 2;
        function ink(rect, top, bottom) {
          var t = Math.max(rect.top, top), b = Math.min(rect.bottom, bottom);
          if (rect.width && b > t) blocks.push({ left: rect.left, right: rect.right, top: t, bottom: b, width: rect.right - rect.left, height: b - t });
        }
        var node = logo.firstChild;
        if (node && node.nodeType === 3 && node.textContent.trim()) {
          var daily = doc.createRange(); daily.selectNodeContents(node);
          ink(daily.getBoundingClientRect(), lr.top - 2, lr.top + lh + 2);
        }
        var dose = logo.querySelector("span");
        if (dose) {
          var rr = doc.createRange(); rr.selectNodeContents(dose);
          ink(rr.getBoundingClientRect(), lr.top + lh - 8, lr.bottom + 2);
        }
      });
      function covered(x, y) {
        for (var i = 0; i < blocks.length; i++) {
          var r = blocks[i];
          if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) return true;
        }
        return false;
      }
      if (sceneNow !== "game" && sceneNow !== "intro" && t > nextLaunch) {
        launch(eve);
        nextLaunch = t + (eve ? (sceneNow === "home" || sceneNow === "results" ? 720 : 1800) : (sceneNow === "home" || sceneNow === "results" ? 1400 : 2600));
      }
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i]; r.life += dt * 2.1;
        r.x += (r.tx - r.x) * 0.16; r.y += (r.ty - r.y) * 0.16;
        r.trail.push({ x: r.x, y: r.y }); if (r.trail.length > 10) r.trail.shift();
        if (!covered(r.x, r.y)) {
          ctx.lineCap = "round";
          for (var ti = 1; ti < r.trail.length; ti++) {
            var a0 = r.trail[ti - 1], a1 = r.trail[ti];
            ctx.globalAlpha = ti / r.trail.length * 0.9;
            ctx.strokeStyle = r.c; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
          }
          ctx.globalAlpha = 1; ctx.shadowColor = r.c; ctx.shadowBlur = 16;
          ctx.fillStyle = "#FFF6E8"; ctx.beginPath(); ctx.arc(r.x, r.y, 3.6, 0, 6.2832); ctx.fill();
          ctx.shadowBlur = 0;
        }
        if (r.life >= 1 || Math.abs(r.y - r.ty) < 8) { explode(r, true); rockets.splice(i, 1); }
      }
      for (var s = sparks.length - 1; s >= 0; s--) {
        var p = sparks[s];
        var px = p.x, py = p.y;
        if (!p.core) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 36 * dt; p.vx *= 0.982; }
        p.life -= dt * (p.core ? 1.35 : 0.62);
        if (p.life <= 0) { sparks.splice(s, 1); continue; }
        if (covered(p.x, p.y)) continue;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.shadowColor = p.c; ctx.shadowBlur = p.core ? 28 : 12;
        if (p.core) {
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 3.2, 0, 6.2832); ctx.fill();
        } else {
          ctx.strokeStyle = p.c; ctx.lineWidth = Math.max(2, (p.r || 3) * 0.7); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(p.x, p.y); ctx.stroke();
          ctx.fillStyle = "#FFF6E8"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, (p.r || 3) * 0.45), 0, 6.2832); ctx.fill();
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      }
      for (var b = 0; b < bits.length; b++) {
        var f = bits[b]; f.y += f.v * dt; f.ph += dt; f.rot += f.vr * dt;
        if (f.y > H + 16) bits[b] = f = spawnBit(true);
        var cx = f.x + Math.sin(f.ph) * 14;
        if (covered(cx, f.y)) continue;
        ctx.save(); ctx.translate(cx, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.c;
        if (f.ribbon) ctx.fillRect(-1.4, -f.h, 2.8, f.h * 1.6); else ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
        ctx.restore();
      }
      for (var k = 0; k < blocks.length; k++) {
        var box = blocks[k];
        ctx.clearRect(box.left - 6, box.top - 6, box.width + 12, box.height + 12);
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
    X.burst = function (big) { if (reduced() || !cv || !eve) return; launch(!!big); if (big) launch(true); };
    function sync() { if (reduced()) { de.classList.add("newyear-still"); stopFx(true); } else { de.classList.remove("newyear-still"); startFx(); } }
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stopFx(false); else sync(); });
    root.addEventListener("resize", function () { if (cv) size(); });
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", sync); else if (mq.addListener) mq.addListener(sync); }
    function scrolled() { de.classList.toggle("ny-scrolled", (root.pageYOffset || 0) > 120); }
    root.addEventListener("scroll", scrolled, { passive: true }); scrolled();
    sync();
    if (eve) setInterval(function () { var c = doc.querySelector(".ny-count"); if (c) c.textContent = midnightLabel(); }, 1000);
    if (eve && !reduced() && (sceneNow === "home" || sceneNow === "")) setTimeout(function () { if (X.burst) X.burst(true); }, 280);
  }
  if (doc.body) boot(); else doc.addEventListener("DOMContentLoaded", boot);
})(typeof window !== "undefined" ? window : globalThis);
