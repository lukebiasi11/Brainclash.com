/* Shared helpers for the Brain Teaser prototypes (Count Flash, Color Clash, Slide Path).
   PROTOTYPE ONLY: loaded on demand by ?proto=countflash|colorclash|slidepath. Not scheduled on any day.
   Same clock, frame, toast and seeded-RNG behavior as reaction-tap.js. */
(function (root) {
  "use strict";
  const FREEZE_MS = 1500;
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function rngFor(seed, name) { return mulberry32(xmur3(String(seed) + "|" + name)()); }
  function rawNow() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
  function pageHidden() { return typeof document !== "undefined" && document.visibilityState === "hidden"; }
  // A clock that stops while the tab is hidden, so a phone lock does not eat the timer.
  function makeClock() {
    let off = 0, hidAt = null, last = rawNow();
    if (pageHidden()) hidAt = last;
    function sync() {
      const t = rawNow();
      if (pageHidden()) { if (hidAt == null) hidAt = t; }
      else if (hidAt != null) { off += t - hidAt; hidAt = null; }
      last = t;
    }
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", sync);
    return {
      now() {
        const t = rawNow();
        if (hidAt != null) { if (pageHidden()) return hidAt - off; sync(); return t - off; }
        if (pageHidden()) { sync(); return t - off; }
        if (t - last > FREEZE_MS) off += t - last - 50;
        last = t;
        return t - off;
      },
      paused() { return hidAt != null || pageHidden(); },
      stop() { if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("visibilitychange", sync); }
    };
  }
  function playSleep(clock, ms) {
    const end = clock.now() + ms;
    return new Promise(res => {
      const check = () => {
        const left = end - clock.now();
        if (left <= 0) { res(); return; }
        setTimeout(check, Math.min(100, Math.max(16, left)));
      };
      setTimeout(check, Math.min(100, Math.max(16, ms)));
    });
  }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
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
  function node(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function connected(el) { return !!(el && el.isConnected !== false); }
  function showToast(text) {
    if (typeof document === "undefined") return;
    const el = node("div", "toast rt-toast" + (reducedMotion() ? " rt-still" : ""));
    el.setAttribute("role", "status");
    el.textContent = text;
    document.body.append(el);
    setTimeout(() => { if (el.isConnected) el.classList.add("out"); }, 1100);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1500);
  }
  // pointerdown answers at once (no 300 ms click delay); the click that follows is swallowed.
  function bindTap(el, fn) {
    const pending = [];
    const onPointer = ev => { if (ev && ev.button > 0) return; pending.push(rawNow()); fn(ev); };
    const onClick = ev => {
      const t = rawNow();
      const i = pending.findIndex(at => t - at < 400);
      if (i >= 0) { pending.splice(i, 1); if (ev && ev.preventDefault) ev.preventDefault(); return; }
      fn(ev);
    };
    el.addEventListener("pointerdown", onPointer);
    el.addEventListener("click", onClick);
    return () => { el.removeEventListener("pointerdown", onPointer); el.removeEventListener("click", onClick); };
  }
  async function countdown(box, clock, step) {
    const count = node("div", "rt-count");
    count.setAttribute("aria-live", "polite");
    box.append(count);
    for (const n of ["3", "2", "1"]) {
      if (!connected(box)) return;
      count.textContent = n;
      await (clock ? playSleep(clock, step || 550) : sleep(step || 550));
    }
    count.remove();
  }
  // Legacy rules screen (tester/preview intro mode). The first-time intro card skips this.
  async function howto(env, name, lines) {
    if (env && env.skipHowto) return null;
    const body = env.screen(env.tr(name), env.tr("Up to {0} points", "1,000"));
    const p = node("p", "prompt");
    p.textContent = lines.map(line => env.tr(line)).join(" ");
    body.append(p);
    if (env.scheduleFit) env.scheduleFit();
    await new Promise(res => env.nextBtn(env.actionBar(body), env.tr("Start"), res));
    return body;
  }
  function setSub(text) {
    if (typeof document === "undefined") return;
    const sub = document.querySelector(".game-head .muted");
    if (sub) sub.textContent = text;
  }
  // Module Spanish strings join the shared dictionary without editing i18n.js.
  function addEs(dict) {
    const I = root.BC_I18N;
    if (!I || !I.ES) return;
    Object.keys(dict).forEach(k => { if (!Object.prototype.hasOwnProperty.call(I.ES, k)) I.ES[k] = dict[k]; });
  }
  function fmtN(n) {
    const lang = root.BC_I18N && root.BC_I18N.LANG === "es" ? "es" : "en";
    const s = String(Math.round(n));
    return s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",") : s;
  }
  const api = { rngFor, makeClock, playSleep, sleep, nextFrame, reducedMotion, node, connected, showToast, bindTap, countdown, howto, setSub, addEs, fmtN, rawNow };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TeaserKit = api;
})(typeof window !== "undefined" ? window : globalThis);
