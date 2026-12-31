// Dec 9: stray "null" line under the share box on the results screen. results() appended the leaderboard name bar,
// and DailyBoard.nameBar() returns null when there is nothing to show (no saved name, stayed off, tester, ...).
// Element.append(null) turns null into the text "null". The name-bar argument must fall back to "".
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const lb = fs.readFileSync(path.join(root, "leaderboard.js"), "utf8");
let pass = 0, fail = 0;
const t = (n, ok) => { if (ok) pass++; else { fail++; console.log("FAIL", n); } };

const start = app.indexOf("app.append(\n    h(\"div\", { class: \"hero small\" }");
const res = app.slice(start, app.indexOf("app.append(statBoxes())", start));
t("found results() app.append block", start > 0 && res.length > 100);
const line = (res.split("\n").find(l => l.includes("DailyBoard.nameBar(")) || "");
t("results() has the name-bar argument", line.length > 0);
// The whole conditional (including nameBar's own return value) must be coalesced to "".
t("name-bar argument falls back to \"\" when nameBar returns null", /^\s*\(\(.*DailyBoard\.nameBar\(\{ placement: "results"[^\n]*\) : ""\) \|\| "",/.test(line));
t("no bare null passed to app.append in results()", !/:\s*null\s*,/.test(res));
t("results() does not append a bare recapButton null", /recapButton\("results"\) \|\| ""/.test(res) && !/recapButton\("results"\),/.test(res));

// nameBar really can return null (so the fallback is needed).
const nb = lb.slice(lb.indexOf("function nameBar(opts)"), lb.indexOf("function decorate("));
t("nameBar can return null", /return null;/.test(nb));

// Behaviour check with a tiny DOM-like append: null becomes the text "null", "" adds nothing.
function fakeAppend(args) { return args.map(a => (a == null ? String(a) : typeof a === "string" ? a : "[node]")).join(""); }
const nameBarNull = () => null;
const before = (!false && nameBarNull) ? nameBarNull() : "";
const after = ((!false && nameBarNull) ? nameBarNull() : "") || "";
t("old expression rendered 'null'", fakeAppend([before]) === "null");
t("new expression renders nothing", fakeAppend([after]) === "");
const nameBarNode = () => ({ node: 1 });
t("a real name bar is still passed through", typeof (((!false && nameBarNode) ? nameBarNode() : "") || "") === "object");

console.log(fail ? "FAILED " + fail : "all " + pass + " passed");
process.exit(fail ? 1 : 0);
