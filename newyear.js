/* Daily Dose New Year's theme gate. Loaded in <head> so html.newyear is set before first paint.
   Preview: ?theme=newyear. Off: ?theme=off. No automatic start or end date.
   LIVE is the one manual switch: leave it false while this is a preview; set it true to make New Year the live theme.
   No network, no storage, no game state. */
(function (root) {
  "use strict";
  var LIVE = false; // manual switch: set true to make New Year the live theme
  function param(search) {
    var s = String(search || "");
    if (/[?&]theme=off\b/.test(s)) return "off";
    if (/[?&]theme=newyear\b/.test(s)) return "newyear";
    if (/[?&]theme=xmas\b/.test(s)) return "xmas";
    return "";
  }
  function isOn(search) {
    var p = param(search);
    if (p === "off" || p === "xmas") return false;
    if (p === "newyear") return true;
    return !!LIVE;
  }
  function motionOn(on, reduced) { return !!on && !reduced; }
  function reducedNow() { try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
  // Anton glyph metrics in em, same D as the Christmas hat placement.
  var D_GLYPH = { left: 0.0381, right: 0.4609, top: 0.8594, width: 0.4229, topLeft: 0.0381, topRight: 0.2744 };
  // hat.svg canvas 140x124. Gold brim bottom y ≈ 116, brim centre x = 70, brim width ≈ 108.
  var HAT = { aspect: 124 / 140, brimFrac: 116 / 124, brimCx: 70 / 140, brimW: 108 / 140 };
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function placeHat(logo, hat) {
    var doc = logo.ownerDocument, win = doc.defaultView, cs = win.getComputedStyle(logo), fs = num(cs.fontSize);
    if (!fs) return false;
    if (win.getComputedStyle(logo).position === "static") logo.style.position = "relative";
    var ctx = placeHat._ctx || (placeHat._ctx = doc.createElement("canvas").getContext("2d"));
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
    var hw = D_GLYPH.width * 1.12 / HAT.brimW * fs;
    var hh = hw * HAT.aspect;
    hat.style.width = hw.toFixed(2) + "px";
    hat.style.height = hh.toFixed(2) + "px";
    hat.style.left = (inkLeft + cx - HAT.brimCx * hw).toFixed(2) + "px";
    hat.style.top = (glyphTop - HAT.brimFrac * hh + 0.012 * hh).toFixed(2) + "px";
    var ext = HAT.brimFrac * hh + 0.02 * hh;
    logo.style.setProperty("--ny-hat-ext", Math.ceil(ext) + "px");
    logo.style.setProperty("--ny-dtop", Math.round(glyphTop) + "px");
    return { ext: ext, glyphTop: glyphTop };
  }
  var api = { LIVE: LIVE, D_GLYPH: D_GLYPH, placeHat: placeHat, param: param, isOn: isOn, motionOn: motionOn, on: false, forced: false, live: LIVE };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  var search = root.location ? root.location.search : "";
  api.forced = param(search) === "newyear";
  api.on = isOn(search);
  root.BCNewYear = api;
  var de = root.document && root.document.documentElement;
  if (api.on && de) {
    de.classList.add("newyear");
    var meta = root.document.querySelector && root.document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", "#0E1738");
    if (reducedNow()) de.classList.add("newyear-still");
  }
})(typeof window !== "undefined" ? window : globalThis);
