/* Brain Clash holiday theme: decorations, light snow, and the Christmas score lines.
   Everything here is cosmetic. It never touches scoring, timers, saved results, the leaderboard or Supabase.
   Runs only when xmas.js turned the theme on (html.xmas). The Christmas lines are [English, Spanish] pairs.
   app.js asks BCXmas.catQuip / BCXmas.pool for them only while the theme is on; otherwise the originals are used. */
(function (root) {
  "use strict";
  // ---------- Christmas score lines: [EN, ES]. Final-score bands match scoreBand() in app.js. ----------
  var ROAST = {
    zero: [
      ["Zero. Santa checked his list twice and found nothing.", "Cero. Santa revisó su lista dos veces y no encontró nada."],
      ["A perfect zero. Not even a snowflake of a point.", "Un cero perfecto. Ni un copito de punto."],
      ["Zero points. Tomorrow's gift is a fresh start.", "Cero puntos. El regalo de mañana es empezar de nuevo."]
    ],
    meltdown: [
      ["Coal in the stocking. At least it keeps you warm.", "Carbón en la media. Al menos te da calor."],
      ["Your brain left for winter break early.", "Tu cerebro se fue de vacaciones de invierno antes de tiempo."],
      ["That was a blizzard of wrong answers.", "Eso fue una tormenta de nieve de respuestas equivocadas."],
      ["Even the reindeer looked away. Gently.", "Hasta los renos miraron hacia otro lado. Con cariño."],
      ["Tomorrow is a brand-new sleigh ride.", "Mañana es un paseo en trineo totalmente nuevo."]
    ],
    rough: [
      ["A few presents made it under the tree. The rest got lost in the snow.", "Unos cuantos regalos llegaron al árbol. El resto se perdió en la nieve."],
      ["The lights are on, but a few bulbs are out.", "Las luces están prendidas, pero faltan unos focos."],
      ["Not your best Clash. Hot cocoa will help.", "No fue tu mejor Clash. Un chocolate caliente ayuda."],
      ["Santa looked twice. You're still on the nice list.", "Santa miró dos veces. Sigues en la lista de los buenos."],
      ["A little frosty out there. Thaw out and try again tomorrow.", "Está haciendo un poco de frío. Descongélate y vuelve mañana."]
    ],
    mid: [
      ["Merry and bright. Okay, merry.", "Alegre y brillante. Bueno, alegre."],
      ["A solid stocking-stuffer of a score.", "Un puntaje digno de una media navideña."],
      ["Not naughty, not nice. Right in the middle of the list.", "Ni travieso ni bueno. Justo a la mitad de la lista."],
      ["Lukewarm cocoa. Drinkable, not legendary.", "Chocolate tibio. Se deja tomar, pero no es leyenda."],
      ["The grandma sweater of scores. Comfortable.", "El suéter de la abuela de los puntajes. Cómodo."]
    ],
    solid: [
      ["Jolly good. The elves are taking notes.", "Muy bien. Los elfos están tomando nota."],
      ["That score comes gift-wrapped.", "Ese puntaje viene envuelto para regalo."],
      ["Santa just moved you up the nice list.", "Santa te acaba de subir en la lista de los buenos."],
      ["Sleigh bells are ringing for you. Softly.", "Los cascabeles suenan para ti. Suavecito."],
      ["Almost a star for the top of the tree.", "Casi una estrella para la punta del árbol."]
    ],
    great: [
      ["Ho ho hold on, that's a big score!", "¡Jo jo jo, qué gran puntaje!"],
      ["The reindeer are doing victory laps.", "Los renos están dando vueltas de victoria."],
      ["You're the star on top of the tree.", "Eres la estrella de la punta del árbol."],
      ["Santa wants you for trivia night at the North Pole.", "Santa te quiere para la noche de trivia en el Polo Norte."],
      ["Cookies for you. The big plate.", "Galletas para ti. Del plato grande."]
    ],
    legend: [
      ["Legend of the North Pole.", "Leyenda del Polo Norte."],
      ["The elves are chanting your name.", "Los elfos están cantando tu nombre."],
      ["You didn't play. You delivered.", "No jugaste. Entregaste."],
      ["That's a sleigh-full of points.", "Eso es un trineo lleno de puntos."],
      ["Santa wants to know your secret.", "Santa quiere saber tu secreto."]
    ],
    perfect: [
      ["Perfect! Santa is giving you the whole sleigh.", "¡Perfecto! Santa te regala todo el trineo."],
      ["5,000. Every present, every chimney.", "5,000. Todos los regalos, todas las chimeneas."],
      ["Flawless. The North Pole is sending a medal.", "Impecable. El Polo Norte te manda una medalla."]
    ]
  };
  var TEMPLATES = [
    ["{score} points and a {streak}-day streak. Santa is impressed.", "{score} puntos y una racha de {streak} días. Santa está impresionado."],
    ["Your {best} was a gift. Your {worst}? A lump of coal.", "Tu {best} fue un regalo. ¿Tu {worst}? Un trozo de carbón."],
    ["Better than {pct}% today. Santa saw that.", "Mejor que el {pct}% hoy. Santa lo vio."]
  ];
  // Category-score lines (per 1,000-point category), bands as in catQuip().
  var CAT = {
    top: [["Nailed it. Santa is impressed.", "Perfecto. Santa quedó impresionado."], ["Ho ho whoa. Clean sweep.", "¡Jo jo jo! Barrida total."], ["Wrapped up with a bow.", "Listo y con moño."]],
    good: [["Nice! Cookies for you.", "¡Bien! Galletas para ti."], ["Jingle all the way. Keep going.", "Con cascabeles y todo. Sigue así."], ["Warm and toasty work.", "Trabajo calientito."]],
    mid: [["Half nice, half naughty.", "Mitad bueno, mitad travieso."], ["Still hanging on the tree.", "Todavía cuelgas del árbol."], ["Could be worse. Could be better. Could be cocoa.", "Podría ser peor. Podría ser mejor. Podría ser chocolate."]],
    low: [["Brr. That one was frosty.", "Brr. Esa estuvo helada."], ["Coal for that one.", "Carbón para esa."], ["The snow got that one.", "La nieve se llevó esa."]],
    zero: [["A snowball of zero.", "Una bola de nieve de cero."], ["Zero. Santa is pretending he didn't see.", "Cero. Santa finge que no vio."], ["Nothing. Next category, hot cocoa first.", "Nada. En la siguiente, primero un chocolate caliente."]]
  };
  function lang() { try { return (root.BC_I18N && root.BC_I18N.LANG) === "es" ? 1 : 0; } catch (e) { return 0; } }
  function pick(pair, l) { return pair[l == null ? lang() : l]; }
  function templateReady(s, ctx, practice) {
    if (s.indexOf("{pct}") >= 0 && ctx.pct == null) return false;
    if (s.indexOf("{streak}") >= 0 && (!(ctx.streak >= 2) || practice)) return false;
    if ((s.indexOf("{best}") >= 0 || s.indexOf("{worst}") >= 0) && !ctx.unique) return false;
    return true;
  }
  // Candidates for the final-score line, same shape as snarkLine()'s pool: {id, en, tpl?}.
  function pool(band, ctx, practice, l) {
    var list = ROAST[band] || ROAST.mid, out = list.map(function (p, i) { return { id: "xm:" + band + ":" + i, en: pick(p, l) }; });
    if (band !== "zero" && band !== "perfect") TEMPLATES.forEach(function (p, i) { if (templateReady(p[0], ctx || {}, practice)) out.push({ id: "xm:tpl:" + i, en: pick(p, l), tpl: true }); });
    return out;
  }
  function catQuip(band, k, l) { var list = CAT[band] || CAT.mid; return pick(list[((k % list.length) + list.length) % list.length], l); }
  var api = { ROAST: ROAST, TEMPLATES: TEMPLATES, CAT: CAT, pool: pool, catQuip: catQuip, templateReady: templateReady };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var X = root.BCXmas;
  if (!X) return;
  for (var k in api) X[k] = api[k];
  if (!X.on || !root.document) return;

  // ---------- decorations (all aria-hidden, pointer-events none, art in assets/xmas/*.svg) ----------
  var doc = root.document, de = doc.documentElement;
  var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }
  function div(cls, style) { var d = doc.createElement("div"); d.className = cls; if (style) d.setAttribute("style", style); return d; }
  function boot() {
    var app = doc.getElementById("app"), body = doc.body;
    if (!app || !body) return;
    var deco = div("xm-deco"); deco.id = "xm-deco"; deco.setAttribute("aria-hidden", "true");
    // top: hanging ornaments (home), string lights (intros), frost + icicles (games), sleigh, snowy ground, tree and gifts
    var orn = div("xm-orn-layer"); orn.setAttribute("aria-hidden", "true"); // hangs from the top of the page and scrolls away with it
    [["red", 66, 34, -5, 0, 0], ["gold", 77, 96, 6, -1.2, 0], ["green", 88, 56, -7, -2.1, 0], ["gold", 5, 70, 5, -0.6, 1], ["red", 12, 30, -6, -1.8, 1]].forEach(function (o) {
      var w = div("xm-orn-wrap" + (o[5] ? " xm-wide" : ""), "left:" + o[1] + "%;--len:" + o[2] + "px;--sw:" + o[3] + "deg;--dly:" + o[4] + "s");
      w.append(div("xm-orn-str"), div("xm-orn-ball xm-" + o[0])); orn.append(w);
    });
    deco.append(div("xm-sleigh xm-s-home"), div("xm-lights xm-lights-a xm-s-intro xm-s-results"), div("xm-lights xm-lights-b xm-s-intro xm-s-results"),
      div("xm-frost xm-f-tl xm-s-game"), div("xm-frost xm-f-tr xm-s-game"), div("xm-frost xm-f-bl xm-s-game"), div("xm-frost xm-f-br xm-s-game"), div("xm-icicles xm-s-game"),
      div("xm-ground xm-s-home xm-s-intro xm-s-results xm-s-other"), div("xm-tree xm-s-intro"), div("xm-gifts xm-s-intro"));
    var first = body.querySelector(".bg-wrap");
    if (first && first.nextSibling) body.insertBefore(deco, first.nextSibling); else body.prepend(deco);
    body.insertBefore(orn, deco.nextSibling);

    // ---- per-screen scene + injected, absolutely positioned decorations ----
    var obs = null, last = "";
    function scene() {
      if (body.classList.contains("in-game")) return app.querySelector(".intro,.wg-intro") ? "intro" : "game";
      if (app.querySelector(".final")) return "results";
      if (app.querySelector(".path")) return "home";
      return "other";
    }
    function add(host, cls, ref) { if (!host || host.querySelector(":scope > ." + cls.split(" ")[0])) return null; var d = div(cls); d.setAttribute("aria-hidden", "true"); if (ref) host.insertBefore(d, ref); else host.append(d); return d; }
    function scaled(el) {
      // final-card ratio on the 5,000 scale from the rendered number and its "/ 5,000" caption
      var n = el.querySelector("[data-score]"), caps = el.querySelectorAll("small"), tot = n ? Number(n.getAttribute("data-score")) : 0, cap = 5000;
      if (caps.length) { var m = /([\d,]+)\s*$/.exec(caps[caps.length - 1].textContent || ""); if (m) cap = Number(m[1].replace(/,/g, "")) || 5000; }
      return cap ? tot / cap * 5000 : 0;
    }
    // Top area: keep the hat, the ornaments and the sleigh off every word.
    function rect(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }
    function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
    function glyphBox(logo, from, to) {
      var t = logo.firstChild; if (!t || t.nodeType !== 3) return null;
      var rg = doc.createRange(); rg.setStart(t, from); rg.setEnd(t, to); return rg.getBoundingClientRect();
    }
    function heroInfo(logo) {
      var lr = rect(logo);
      var dtop = parseFloat(logo.style.getPropertyValue("--xm-dtop")) || 0, ext = parseFloat(logo.style.getPropertyValue("--xm-hat-ext")) || 0;
      return { letterTop: lr.t + dtop, hatTop: lr.t + dtop - ext, daily: glyphBox(logo, 0, 5) };
    }
    // Phones: the EN/ES toggle sits in the top-left corner, right where the hat goes. Push the hero down just enough for the hat.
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
      if (!hero || hero.classList.contains("small")) return; // home hero only
      if (getComputedStyle(logo).position === "static") logo.style.position = "relative";
      headroom(logo);
      var sleigh = deco.querySelector(".xm-sleigh");
      if (!sleigh) return;
      var info = heroInfo(logo), daily = info.daily; if (!daily) return;
      var vw = doc.documentElement.clientWidth, ratio = 500 / 170;
      var fa = root.getComputedStyle(hero, "::after"), fightersTop = null;
      if (fa && fa.content && fa.content !== "none") { var hr = rect(hero); fightersTop = hr.b - num(fa.marginBottom) - num(fa.height); }
      var date = hero.querySelector(".date");
      var spot = null;
      if (vw >= 900) {
        // open sky to the left of DAILY, under the left ornaments, above the fighters
        var left = 8, right = daily.left - 14, top = 6, bottom = fightersTop != null ? fightersTop - 10 : daily.b;
        orn.querySelectorAll(".xm-orn-ball").forEach(function (b) { var r = b.getBoundingClientRect(); if (r.width && r.right < daily.left && r.left < vw * 0.4) top = Math.max(top, r.bottom + 10); });
        var wpx = Math.min(right - left, (bottom - top) * ratio, 250);
        if (wpx >= 110) spot = { l: left + (right - left - wpx) / 2, t: top + (bottom - top - wpx / ratio) / 2, w: wpx };
      } else {
        // phones/tablets: the open red panel to the right of DOSE, below the hanging ornaments
        var dose = glyphBox(logo, 5, 5) , span = logo.querySelector("span");
        if (span) { var rr = doc.createRange(); rr.selectNodeContents(span); dose = rr.getBoundingClientRect(); }
        if (dose) {
          var left3 = dose.right + 12, right3 = vw - 8;
          var top3 = 6;
          orn.querySelectorAll(".xm-orn-ball").forEach(function (b) { var r = b.getBoundingClientRect(); if (r.width && r.right > left3 - 20) top3 = Math.max(top3, r.bottom + 10); });
          var bottom3 = dose.bottom - 6;
          var wpx3 = Math.min(right3 - left3, (bottom3 - top3) * ratio);
          if (wpx3 >= 70) spot = { l: left3 + (right3 - left3 - wpx3) / 2, t: top3 + (bottom3 - top3 - wpx3 / ratio) / 2, w: wpx3 };
        }
      }
      if (spot && vw < 900) {
        // safety: hide if the spot would touch the DOSE word or the tagline (the jagged red panel edge cuts in)
        var span2 = logo.querySelector("span"), boxes = [];
        if (span2) { var r2 = doc.createRange(); r2.selectNodeContents(span2); boxes.push(r2.getBoundingClientRect()); }
        var tg = hero.querySelector(".tag"); if (tg) boxes.push(tg.getBoundingClientRect());
        var sb = { l: spot.l, t: spot.t, r: spot.l + spot.w, b: spot.t + spot.w / ratio };
        boxes.forEach(function (bx) { if (!(sb.r + 6 <= bx.left || bx.right + 6 <= sb.l || sb.b + 6 <= bx.top || bx.bottom + 6 <= sb.t)) spot = null; });
      }
      if (!spot) { sleigh.classList.add("xm-hide"); return; }
      sleigh.classList.remove("xm-hide");
      sleigh.style.width = Math.round(spot.w) + "px";
      sleigh.style.height = Math.round(spot.w / ratio) + "px";
      sleigh.style.top = Math.round(spot.t) + "px";
      sleigh.style.left = Math.round(spot.l) + "px";
    }
    var relayout = function () { app.querySelectorAll(".hero .logo").forEach(function (lg) { var i = lg.querySelector(".xm-hat"); if (i && X.placeHat) X.placeHat(lg, i); layoutTop(lg); }); };
    root.addEventListener("resize", relayout);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
    function update() {
      var s = scene();
      if (s !== last) { last = s; de.setAttribute("data-xm-scene", s); if (X.snowScene) X.snowScene(s); }
      app.querySelectorAll(".hero .logo").forEach(function (lg) {
        var i = lg.querySelector(".xm-hat");
        if (!i) { i = doc.createElement("i"); i.className = "xm-hat"; i.setAttribute("aria-hidden", "true"); lg.append(i); }
        if (X.placeHat) X.placeHat(lg, i);
        layoutTop(lg);
      });
      var board = app.querySelector(".day-board");
      if (s === "home" && board && !(board.previousElementSibling && board.previousElementSibling.classList.contains("xm-peek"))) {
        var pk = div("xm-peek"); pk.setAttribute("aria-hidden", "true"); pk.append(div("xm-peek-deer")); board.parentNode.insertBefore(pk, board);
      }
      if (s === "results") {
        var fin = app.querySelector(".final"), hero = app.querySelector(".hero.small");
        if (hero) add(hero, "xm-santa");
        if (fin) { var d = add(fin, "xm-deer"); if (d && scaled(fin) > 3000) d.classList.add("xm-hop"); }
      }
      var cs = app.querySelector(".cat-score");
      if (cs && !cs.querySelector(":scope > .xm-mini")) {
        var n = cs.querySelector("[data-score]"), capm = /([\d,]+)\s*$/.exec((cs.querySelectorAll("small")[1] || {}).textContent || ""), cap = capm ? Number(capm[1].replace(/,/g, "")) : 1000;
        var good = n && cap && Number(n.getAttribute("data-score")) / cap >= 0.65;
        add(cs, "xm-mini " + (good ? "xm-mini-deer xm-hop" : "xm-mini-santa"));
      }
      var modal = doc.querySelector(".result-modal__card");
      if (modal) add(modal, "xm-santa xm-santa-modal");
    }
    function run() { if (obs) obs.disconnect(); try { update(); } finally { if (obs) { obs.observe(app, { childList: true, subtree: true }); obs.observe(body, { attributes: true, attributeFilter: ["class"], childList: true }); } } }
    obs = new root.MutationObserver(run);
    run();

    // ---------- light snow: one small canvas, ~30 fps, paused when the tab is hidden, never created for reduced motion ----------
    var cv = null, ctx = null, flakes = [], raf = 0, lastT = 0, W = 0, H = 0, sprites = [], sceneNow = last;
    function target() {
      var small = (root.innerWidth || 800) < 600, base = small ? 26 : 56;
      return Math.round(base * (sceneNow === "game" ? 0.6 : 1));
    }
    function makeSprites() {
      sprites = [2.5, 4, 6].map(function (r) { var c = doc.createElement("canvas"); c.width = c.height = r * 2 + 4; var g = c.getContext("2d"), q = g.createRadialGradient(r + 2, r + 2, 0, r + 2, r + 2, r + 1.5); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(0.6, "rgba(255,255,255,.75)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(r + 2, r + 2, r + 1.5, 0, 6.2832); g.fill(); return c; });
    }
    function size() { W = root.innerWidth || 800; H = root.innerHeight || 600; cv.width = W; cv.height = H; }
    function spawn(top) { return { x: Math.random() * W, y: top ? -10 : Math.random() * H, v: 18 + Math.random() * 26, s: Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2, ph: Math.random() * 6.28, f: 0.4 + Math.random() * 0.8, a: 6 + Math.random() * 10 }; }
    function frame(t) {
      raf = root.requestAnimationFrame(frame);
      if (t - lastT < 33) return;
      var dt = Math.min(0.1, (t - lastT) / 1000); lastT = t;
      var want = target();
      while (flakes.length < want) flakes.push(spawn(false));
      if (flakes.length > want) flakes.length = want;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.y += f.v * dt; f.ph += f.f * dt;
        if (f.y > H + 10) { flakes[i] = f = spawn(true); }
        var sp = sprites[f.s]; ctx.drawImage(sp, f.x + Math.sin(f.ph) * f.a - sp.width / 2, f.y - sp.height / 2);
      }
    }
    function startSnow() {
      if (reduced() || doc.hidden || raf) return;
      if (!cv) { cv = doc.createElement("canvas"); cv.id = "xm-snow"; cv.setAttribute("aria-hidden", "true"); makeSprites(); ctx = cv.getContext("2d"); size(); doc.body.insertBefore(cv, deco.nextSibling); }
      lastT = 0; raf = root.requestAnimationFrame(frame);
    }
    function stopSnow(remove) { if (raf) root.cancelAnimationFrame(raf); raf = 0; if (remove && cv) { cv.remove(); cv = null; ctx = null; flakes = []; } }
    X.snowScene = function (s) { sceneNow = s; };
    X.snowCount = function () { return flakes.length; };
    function sync() { if (reduced()) { de.classList.add("xmas-still"); stopSnow(true); } else { de.classList.remove("xmas-still"); startSnow(); } }
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stopSnow(false); else sync(); });
    root.addEventListener("resize", function () { if (cv) { size(); flakes.forEach(function (f) { if (f.x > W) f.x = Math.random() * W; }); } });
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", sync); else if (mq.addListener) mq.addListener(sync); }
    root.addEventListener("xmas-off", function () { stopSnow(true); obs.disconnect(); deco.remove(); orn.remove(); de.removeAttribute("data-xm-scene"); de.classList.remove("xm-scrolled"); app.querySelectorAll(".xm-hat,.xm-peek,.xm-santa,.xm-deer,.xm-mini").forEach(function (e) { e.remove(); }); });
    function scrolled() { de.classList.toggle("xm-scrolled", (root.pageYOffset || 0) > 120); }
    root.addEventListener("scroll", scrolled, { passive: true }); scrolled();
    sync();
  }
  if (doc.body) boot(); else doc.addEventListener("DOMContentLoaded", boot);
})(typeof window !== "undefined" ? window : globalThis);
