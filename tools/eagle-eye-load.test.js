// node tools/eagle-eye-load.test.js — teaser module must attach to the page
// even when a CommonJS `module` object is present, and the loader must not
// silently fall through to regular Think Fast on a cups/dots day.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const src = fs.readFileSync(path.join(root, "eagle-eye.js"), "utf8");
const fakeRoot = {};
const fakeModule = { exports: {} };
const sandbox = { window: fakeRoot, globalThis: fakeRoot, module: fakeModule, console, setTimeout, clearTimeout, setInterval, clearInterval };
vm.runInNewContext(src, sandbox);
t("attaches EagleEye to root when module.exports exists", !!fakeRoot.EagleEye && typeof fakeRoot.EagleEye.on === "function");
t("still exports for node tests", typeof fakeModule.exports.on === "function");
t("root and module are the same api", fakeRoot.EagleEye === fakeModule.exports);

const onlyRoot = {};
vm.runInNewContext(src, { window: onlyRoot, globalThis: onlyRoot, console, setTimeout, clearTimeout });
t("attaches EagleEye when module is absent", !!onlyRoot.EagleEye && onlyRoot.EagleEye.on("2026-11-28"));
t("Dec 2 is scheduled on the attached API", !!onlyRoot.EagleEye && onlyRoot.EagleEye.on("2026-12-02") && !onlyRoot.EagleEye.on("2026-12-01"));

t("waitFrame is exported", typeof fakeRoot.EagleEye.waitFrame === "function");
const t0 = Date.now();
Promise.resolve(fakeRoot.EagleEye.waitFrame(50)).then(() => {
  const dt = Date.now() - t0;
  t("waitFrame resolves without rAF", dt < 500, dt);

  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  t("loader retries missing slot-5 scripts", app.indexOf("ensureSlot5Modules") >= 0 && app.indexOf("loadScriptOnce") >= 0);
  t("visible fallback exists", app.indexOf("showSlot5Fallback") >= 0 && app.indexOf("This game didn't load") >= 0);
  t("thinkFast does not only fall through when EagleEye is missing on 11/28", /slot5Wanted/.test(app) && /2026-11-28/.test(app) && /showSlot5Fallback/.test(app));
  t("UMD no longer uses else root.EagleEye", !/else root\.EagleEye = api/.test(src) && /root\.EagleEye = api/.test(src));

  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("all eagle-eye-load tests passed");
}).catch(err => { console.error(err); process.exit(1); });
