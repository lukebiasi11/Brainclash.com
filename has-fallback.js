/* :has() fallback for Safari before 15.4 and Chrome before 105 (Dec 17 device sweep 3).
   Browsers that support :has() do nothing here. Older ones get classes that mirror each :has() rule in style.css / xmas.css,
   so the layout matches modern browsers. Classes are kept in sync as the page changes. */
(function () {
  "use strict";
  var doc = document;
  try { if (window.CSS && CSS.supports && CSS.supports("selector(:has(*))")) return; } catch (e) { return; }
  if (!doc.querySelectorAll || !window.MutationObserver) return;
  function each(sel, fn) { var l = doc.querySelectorAll(sel); for (var i = 0; i < l.length; i++) fn(l[i]); }
  function kids(el, sel) { var c = el.children; for (var i = 0; i < c.length; i++) if (c[i].matches ? c[i].matches(sel) : false) return true; return false; }
  function mark(el, cls, on) { if (el.classList.contains(cls) !== !!on) el.classList.toggle(cls, !!on); }
  var q = function (el, sel) { try { return !!el.querySelector(sel); } catch (e) { return false; } };
  function sync() {
    each(".path .step .ic", function (el) { mark(el, "hx-icofb", q(el, ".ico-fb")); });
    each("#app", function (el) { mark(el, "hx-path", kids(el, ".path")); mark(el, "hx-cta", kids(el, ".cta")); });
    each(".hero .tag", function (el) { mark(el, "hx-nob", !q(el, "b")); });
    each(".hero", function (el) { mark(el, "hx-clashart", q(el, ".clash-art")); });
    mark(doc.body, "hx-homehero", q(doc.body, ".hero:not(.small)"));
    each(".row", function (el) { mark(el, "hx-skip", q(el, ".skip-btn")); });
    each(".game-body", function (el) {
      mark(el, "hx-slider-explain", q(el, ".slider-range") && kids(el, ".tf-explain"));
      mark(el, "hx-order-reveal", kids(el, ".order-reveal"));
      mark(el, "hx-match-reveal", kids(el, ".match-board") && kids(el, ".order-reveal"));
    });
    mark(doc.body, "hx-page-scroll", q(doc.body, ".page-scroll"));
    mark(doc.body, "hx-mm", q(doc.body, ".mm-play"));
  }
  var queued = false;
  function schedule() { if (queued) return; queued = true; setTimeout(function () { queued = false; sync(); }, 0); }
  function start() { sync(); new MutationObserver(schedule).observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
})();
