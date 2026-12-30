/* Brain Clash holiday theme: the date gate. Loaded in <head> so html.xmas is set before first paint.
   On from the merge date through Dec 29, 2026 (America/New_York); off automatically from Dec 30 ET.
   Preview any time with ?theme=xmas (force on) or ?theme=off (force off). No network, no storage, no game state. */
(function (root) {
  "use strict";
  var START = "2026-12-01", END = "2026-12-29"; // inclusive ET date keys
  function etKey(ms) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms)), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day;
    } catch (e) { var d = new Date(ms - 5 * 36e5); return d.toISOString().slice(0, 10); }
  }
  function param(search) { var m = /[?&]theme=(xmas|off|newyear)\b/.exec(String(search || "")); return m ? m[1] : ""; }
  function isOn(ms, search) {
    var p = param(search);
    if (p === "off" || p === "newyear" || /[?&]theme=newyear\b/.test(String(search || ""))) return false;
    if (p === "xmas") return true;
    try { if (root.BCNewYear && root.BCNewYear.on) return false; } catch (e) {}
    var k = etKey(ms);
    return k >= START && k <= END;
  }
  // Snow (and every moving decoration) is only ever allowed when the theme is on AND motion is not reduced.
  function motionOn(on, reduced) { return !!on && !reduced; }
  function reducedNow() { try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
  // Anton glyph metrics in em (font units / 1000), measured from the font file: ink box of the capital D,
  // and the x position of the top corners of the D's flat top edge.
  var D_GLYPH = { left: 0.0381, right: 0.4609, top: 0.8594, width: 0.4229, topLeft: 0.0381, topRight: 0.2744 };
  // hat.svg canvas 128x102. The white brim is level; the red body leans. Outer edge of the brim's bottom (incl. stroke) y = 95.7,
  // outer brim spans x 10.3..115.7 (centre 63).
  var HAT = { aspect: 102 / 128, brimFrac: 95.7 / 102, brimCx: 63 / 128, brimW: 105.4 / 128 };
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  // Place the Santa hat so the bottom edge of its brim rests on the flat top of the D, tilted slightly.
  // Everything is in em of the logo's own font, so it scales with the letter at every width.
  function placeHat(logo, hat) {
    var doc = logo.ownerDocument, win = doc.defaultView, cs = win.getComputedStyle(logo), fs = num(cs.fontSize);
    if (!fs) return false;
    if (win.getComputedStyle(logo).position === "static") logo.style.position = "relative";
    var ctx = placeHat._ctx || (placeHat._ctx = doc.createElement("canvas").getContext("2d"));
    ctx.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    var probe = ctx.measureText("x"), asc = probe.fontBoundingBoxAscent, desc = probe.fontBoundingBoxDescent;
    var node = logo.firstChild; if (!node || node.nodeType !== 3) return false;
    var rg = doc.createRange(); rg.setStart(node, 0); rg.setEnd(node, 1);
    var r = rg.getBoundingClientRect(), lr = logo.getBoundingClientRect();
    if (!r.width) return false;
    var baseline = r.top - lr.top + asc - num(cs.borderTopWidth) - num(cs.paddingTop);
    var inkLeft = r.left - lr.left + ctx.measureText("D").actualBoundingBoxLeft - num(cs.borderLeftWidth) - num(cs.paddingLeft);
    var glyphTop = baseline - D_GLYPH.top * fs;
    var cx = (D_GLYPH.left + D_GLYPH.right) / 2 * fs;                 // centre of the D's ink, from its ink left edge
    var hw = D_GLYPH.width * 1.12 / HAT.brimW * fs;                  // hat canvas width: the brim is a little wider than the letter
    var hh = hw * HAT.aspect;
    hat.style.width = hw.toFixed(2) + "px";
    hat.style.height = hh.toFixed(2) + "px";
    hat.style.left = (inkLeft + cx - HAT.brimCx * hw).toFixed(2) + "px";
    // the brim's bottom edge rests on the D's top edge, sunk a hair so it reads as resting on it
    hat.style.top = (glyphTop - HAT.brimFrac * hh + 0.012 * hh).toFixed(2) + "px";
    // room the hat needs above the letter
    var ext = HAT.brimFrac * hh + 0.02 * hh;
    logo.style.setProperty("--xm-hat-ext", Math.ceil(ext) + "px");
    logo.style.setProperty("--xm-dtop", Math.round(glyphTop) + "px");
    return { ext: ext, glyphTop: glyphTop };
  }
  var api = { D_GLYPH: D_GLYPH, placeHat: placeHat, START: START, END: END, etKey: etKey, param: param, isOn: isOn, motionOn: motionOn, on: false, forced: false };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var search = root.location ? root.location.search : "";
  api.forced = !!param(search);
  api.on = isOn(Date.now(), search);
  root.BCXmas = api;
  var de = root.document && root.document.documentElement;
  if (api.on && de) {
    de.classList.add("xmas");
    var meta = root.document.querySelector && root.document.querySelector('meta[name="theme-color"]'), was = meta && meta.getAttribute("content");
    if (meta) meta.setAttribute("content", "#B3D6EE");
    if (reducedNow()) de.classList.add("xmas-still");
    // Left open past midnight on the last day: switch everything off by itself (previews with ?theme=xmas stay on).
    if (!api.forced) {
      var tick = function () {
        if (!isOn(Date.now(), "")) { de.classList.remove("xmas", "xmas-still"); if (meta && was) meta.setAttribute("content", was); api.on = false; root.dispatchEvent(new Event("xmas-off")); clearInterval(t); }
      };
      var t = setInterval(tick, 60000);
      root.addEventListener("visibilitychange", function () { if (!root.document.hidden) tick(); });
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
