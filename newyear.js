/* Daily Dose New Year theme gate. Loaded in <head> so the theme class is set before first paint.
   Live schedule uses the America/New_York day key: New Year's Eve on 2026-12-31, then New Year's Day
   from 2027-01-01 onward with no end date. Preview: ?theme=nye or ?theme=newyear. Off: ?theme=off.
   ?theme=xmas leaves both New Year variants off so the Christmas preview can show.
   No network, no storage, no game state. */
(function (root) {
  "use strict";
  var NYE_DAY = "2026-12-31";
  var DAY_START = "2027-01-01";
  function etKey(ms) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms)), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day;
    } catch (e) { var d = new Date(ms - 5 * 36e5); return d.toISOString().slice(0, 10); }
  }
  function themes(search) {
    var s = String(search || ""), out = [], re = /[?&]theme=(off|xmas|nye|newyear)\b/g, m;
    while ((m = re.exec(s))) out.push(m[1]);
    return out;
  }
  function param(search) {
    var list = themes(search);
    if (list.indexOf("off") >= 0) return "off";
    var v = "";
    list.forEach(function (p) { if (p === "nye" || p === "newyear") v = p; });
    if (v) return v;
    if (list.indexOf("xmas") >= 0) return "xmas";
    return "";
  }
  function scheduled(ms) {
    var day = etKey(ms == null ? Date.now() : ms);
    if (day === NYE_DAY) return "nye";
    if (day >= DAY_START) return "newyear";
    return "";
  }
  function variantOf(search, ms) {
    var p = param(search);
    if (p === "off" || p === "xmas") return "";
    if (p === "nye" || p === "newyear") return p;
    return scheduled(ms);
  }
  function isOn(search, ms) { return !!variantOf(search, ms); }
  function motionOn(on, reduced) { return !!on && !reduced; }
  function reducedNow() { try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
  // Anton glyph metrics in em, same D as the Christmas hat placement.
  var D_GLYPH = { left: 0.0381, right: 0.4609, top: 0.8594, width: 0.4229, topLeft: 0.0381, topRight: 0.2744 };
  // hat.svg canvas 140x124. Gold brim bottom y ≈ 116, brim centre x = 70, brim width ≈ 108.
  var HAT = { aspect: 124 / 140, brimFrac: 116 / 124, brimCx: 70 / 140, brimW: 108 / 140 };
  // star.svg canvas 120x120. Bottom point y ≈ 112, centre x = 60, width ≈ 104.
  var STAR = { aspect: 1, brimFrac: 112 / 120, brimCx: 60 / 120, brimW: 104 / 120 };
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function placeMark(logo, mark, spec) {
    var doc = logo.ownerDocument, win = doc.defaultView, cs = win.getComputedStyle(logo), fs = num(cs.fontSize);
    if (!fs) return false;
    if (win.getComputedStyle(logo).position === "static") logo.style.position = "relative";
    var ctx = placeMark._ctx || (placeMark._ctx = doc.createElement("canvas").getContext("2d"));
    ctx.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    var probe = ctx.measureText("x"), asc = probe.fontBoundingBoxAscent;
    var node = logo.firstChild; if (!node || node.nodeType !== 3) return false;
    var rg = doc.createRange(); rg.setStart(node, 0); rg.setEnd(node, 1);
    var r = rg.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    if (!r.width) return false;
    var baseline = r.top - lr.top + asc - num(cs.borderTopWidth) - num(cs.paddingTop);
    var inkLeft = r.left - lr.left + ctx.measureText("D").actualBoundingBoxLeft - num(cs.borderLeftWidth) - num(cs.paddingLeft);
    var glyphTop = baseline - D_GLYPH.top * fs;
    var cx = (D_GLYPH.left + D_GLYPH.right) / 2 * fs;
    var hw = D_GLYPH.width * 1.12 / spec.brimW * fs;
    var hh = hw * spec.aspect;
    mark.style.width = hw.toFixed(2) + "px";
    mark.style.height = hh.toFixed(2) + "px";
    mark.style.left = (inkLeft + cx - spec.brimCx * hw).toFixed(2) + "px";
    mark.style.top = (glyphTop - spec.brimFrac * hh + 0.012 * hh).toFixed(2) + "px";
    var ext = spec.brimFrac * hh + 0.02 * hh;
    logo.style.setProperty("--ny-hat-ext", Math.ceil(ext) + "px");
    logo.style.setProperty("--ny-dtop", Math.round(glyphTop) + "px");
    return { ext: ext, glyphTop: glyphTop };
  }
  function placeHat(logo, hat) { return placeMark(logo, hat, HAT); }
  function placeStar(logo, star) { return placeMark(logo, star, STAR); }
  var api = {
    NYE_DAY: NYE_DAY, DAY_START: DAY_START, etKey: etKey, scheduled: scheduled,
    D_GLYPH: D_GLYPH, placeHat: placeHat, placeStar: placeStar,
    param: param, variantOf: variantOf, isOn: isOn, motionOn: motionOn,
    on: false, forced: false, variant: "", live: false
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var search = root.location ? root.location.search : "";
  api.variant = variantOf(search, Date.now());
  api.on = !!api.variant;
  api.forced = param(search) === "nye" || param(search) === "newyear";
  api.live = api.on && !api.forced;
  root.BCNewYear = api;
  var de = root.document && root.document.documentElement;
  if (api.on && de) {
    de.classList.add("newyear");
    de.classList.add(api.variant === "nye" ? "nye" : "nyday");
    de.setAttribute("data-ny-variant", api.variant);
    var meta = root.document.querySelector && root.document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", api.variant === "nye" ? "#0E1738" : "#F6E7C1");
    if (reducedNow()) de.classList.add("newyear-still");
  }
})(typeof window !== "undefined" ? window : globalThis);
