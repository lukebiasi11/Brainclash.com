/* Brain Clash holiday theme: the date gate. Loaded in <head> so html.xmas is set before first paint.
   On from the merge date through Dec 28, 2026 (America/New_York); off automatically from Dec 29 ET.
   Preview any time with ?theme=xmas (force on) or ?theme=off (force off). No network, no storage, no game state. */
(function (root) {
  "use strict";
  var START = "2026-12-01", END = "2026-12-28"; // inclusive ET date keys
  function etKey(ms) {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms)), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day;
    } catch (e) { var d = new Date(ms - 5 * 36e5); return d.toISOString().slice(0, 10); }
  }
  function param(search) { var m = /[?&]theme=(xmas|off)\b/.exec(String(search || "")); return m ? m[1] : ""; }
  function isOn(ms, search) {
    var p = param(search);
    if (p === "off") return false;
    if (p === "xmas") return true;
    var k = etKey(ms);
    return k >= START && k <= END;
  }
  // Snow (and every moving decoration) is only ever allowed when the theme is on AND motion is not reduced.
  function motionOn(on, reduced) { return !!on && !reduced; }
  function reducedNow() { try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
  var api = { START: START, END: END, etKey: etKey, param: param, isOn: isOn, motionOn: motionOn, on: false, forced: false };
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
