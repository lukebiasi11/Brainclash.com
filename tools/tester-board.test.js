// node tools/tester-board.test.js — tester devices must not post to the board.
const bag = {};
global.localStorage = {
  getItem: k => (k in bag ? bag[k] : null),
  setItem: (k, v) => { bag[k] = String(v); },
  removeItem: k => { delete bag[k]; }
};
global.location = { pathname: "/index.html", search: "" };
function setNav(nav) {
  Object.defineProperty(global, "navigator", { configurable: true, enumerable: true, writable: true, value: nav });
}
setNav({ webdriver: false, userAgent: "Mozilla/5.0" });
global.LEADERBOARD_ENABLED = true;
global.LEADERBOARD = { url: "https://example.supabase.co", publishableKey: "pk" };
global.NameFilter = { checkName: name => ({ ok: true, skip: false, name }) };
global.BC_NO_BOOT = false;

const Board = require("../leaderboard.js");

let bad = 0;
const t = (name, ok, extra) => { if (!ok) { bad++; console.log("FAIL", name, extra == null ? "" : extra); } else console.log("ok", name); };

const posts = [];
global.fetch = (url, init) => {
  posts.push({ url: String(url), method: init && init.method, body: init && init.body ? JSON.parse(init.body) : null, headers: init && init.headers });
  return Promise.resolve({ ok: true, async json() { return { ok: true, token: "tok" }; } });
};
// tokenFor will try supabase auth; stub clientFor path by making enabled send after a fake token.
// noteFinish -> send -> tokenFor -> clientFor uses createClient. Provide it.
global.LEADERBOARD.createClient = () => ({
  auth: {
    getSession: async () => ({ data: { session: { access_token: "tok" } } }),
    signInAnonymously: async () => ({ data: { session: { access_token: "tok" } } })
  }
});

function resetDevice() {
  Object.keys(bag).forEach(k => delete bag[k]);
  global.location = { pathname: "/index.html", search: "" };
  setNav({ webdriver: false, userAgent: "Mozilla/5.0" });
  global.BC_NO_BOOT = false;
  posts.length = 0;
  bag["bc-board-eligible"] = "yes";
  bag["bc-board-name"] = "Luna";
}
const live = { key: "2026-11-30", practice: false, scores: [100, 100, 100, 100, 100] };

(async () => {
  t("tester key is the sticky flag", Board.testerKey === "bc-board-tester");

  resetDevice();
  t("a normal daily run is not a tester run", Board.isTester(live) === false);

  global.location = { pathname: "/index.html", search: "?preview=2026-12-01" };
  t("preview is a tester run", Board.isTester(live) === true);
  await Board.noteFinish(live);
  t("preview does not post", posts.length === 0);

  resetDevice();
  global.location = { pathname: "/index.html", search: "?dgtest" };
  t("dgtest is a tester run", Board.isTester(live) === true);
  await Board.noteFinish(live);
  t("dgtest does not post", posts.length === 0);

  resetDevice();
  await Board.noteFinish({ key: "2026-11-30", practice: true, scores: live.scores.slice() });
  t("practice does not post", posts.length === 0);

  resetDevice();
  global.location = { pathname: "/index.html", search: "?tester=1" };
  t("tester=1 is a tester run", Board.isTester(live) === true);
  t("tester=1 sticks on the device", bag["bc-board-tester"] === "1");
  await Board.noteFinish(live);
  t("tester=1 does not post", posts.length === 0);

  global.location = { pathname: "/index.html", search: "" };
  t("the sticky flag still counts after the param is gone", Board.isTester(live) === true && bag["bc-board-tester"] === "1");
  await Board.noteFinish(live);
  t("a later visit on a flagged device does not post", posts.length === 0);

  global.location = { pathname: "/index.html", search: "?foo=1&tester=0" };
  t("tester=0 clears the device", Board.isTester(live) === false && !bag["bc-board-tester"]);
  await Board.noteFinish(live);
  const cleared = posts.filter(p => /\/leaderboard\/post\b/.test(p.url));
  t("after tester=0 a normal device posts", cleared.length === 1 && cleared[0].body && cleared[0].body.name === "Luna" && cleared[0].body.eligible === true && !cleared[0].body.tester);

  resetDevice();
  setNav({ webdriver: true, userAgent: "Mozilla/5.0" });
  t("webdriver is a tester run", Board.isTester(live) === true);
  await Board.noteFinish(live);
  t("webdriver does not post", posts.length === 0);

  resetDevice();
  setNav({ webdriver: false, userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36" });
  t("HeadlessChrome is a tester run", Board.isTester(live) === true);
  await Board.noteFinish(live);
  t("HeadlessChrome does not post", posts.length === 0);

  resetDevice();
  global.location = { pathname: "/index.html", search: "?cb=1" };
  await Board.noteFinish(live);
  const normal = posts.filter(p => /\/leaderboard\/post\b/.test(p.url));
  t("a normal device still posts", normal.length === 1 && normal[0].method === "POST" && normal[0].body.name === "Luna" && JSON.stringify(normal[0].body.scores) === JSON.stringify(live.scores));

  resetDevice();
  bag["bc-board-name"] = "";
  bag["bc-board-name-skip"] = "1";
  global.location = { pathname: "/index.html", search: "?tester=1" };
  await Board.noteFinish(live);
  t("a skipped-name tester does not post", posts.length === 0);

  if (bad) { console.log(bad + " failed"); process.exit(1); }
  console.log("tester-board.test.js: all pass");
})().catch(err => { console.error(err); process.exit(1); });
