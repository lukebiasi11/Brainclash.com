/* Phase 0 social function (DRAFT, not deployed).
   POST /event      {event, day, detail}            -> daily counter +1 (no ID, IP, or user agent is stored)
   POST /challenge  {day, scores, name, challenger} -> {ok, code}
   GET  /challenge?c=CODE                           -> {ok, day, name, score, scores}  (never the challenger ID)
   Bodies may be text/plain so the browser sends a simple CORS request (no preflight) and sendBeacon works.
   SOCIAL_PUBLIC must be the string "on". Anything else keeps every route closed. */
import { reportDbFailure } from "./db-log.js";

const MAX_BODY = 1024;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const CODE = /^[0-9A-HJKMNP-TV-Z]{7}$/;
const CHALLENGER = /^[0-9a-f]{32}$/;
const EVENTS = {
  finish: /^(solo|challenge)$/,
  share: /^(x|copy|sheet|sendback)$/,
  challenge_open: /^(today|past|missing)$/,
  challenge_finish: /^(win|lose|tie)$/,
  "return": /^(d1|d2_6|d7_29|d30p)$/
};

export const PUBLIC_ORIGINS = [
  "https://lukebiasi11.github.io",
  "https://dailydosetrivia.com",
  "https://www.dailydosetrivia.com"
];

function cors(origin, allowed) {
  if (!origin || !allowed.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Max-Age": "600"
  };
}
function json(status, body, headers, extra) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers, ...(extra || {}) } });
}
export function validDay(day) {
  if (typeof day !== "string" || !DAY.test(day)) return false;
  const p = day.split("-").map(Number);
  const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
}
export function validScores(scores) {
  if (!Array.isArray(scores) || scores.length !== 5) return null;
  for (const n of scores) if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > 1000) return null;
  return scores.slice();
}
function cleanName(n) {
  if (n == null || n === "") return null;
  if (typeof n !== "string") return undefined;
  const t = n.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();
  return t.length >= 1 && t.length <= 24 ? t : null;
}

async function readBody(request) {
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > MAX_BODY)) {
    if (request.body) await request.body.cancel().catch(() => {});
    return { error: "body_too_large" };
  }
  let text;
  try { text = await request.text(); } catch { return { error: "invalid_input" }; }
  if (new TextEncoder().encode(text).byteLength > MAX_BODY) return { error: "body_too_large" };
  try { const v = JSON.parse(text || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? { body: v } : { error: "invalid_input" }; } catch { return { error: "invalid_input" }; }
}

async function callDb(db, name, args) {
  let result;
  try { result = await db.call(name, args); } catch (error) { reportDbFailure(name, error); return { kind: "down" }; }
  if (!result || typeof result !== "object" || result.error === "db_error" || result.error === "db_unavailable") return { kind: "down" };
  if (result.error === "rate_limited") return { kind: "limited" };
  return { kind: "ok", result };
}

function opOf(pathname, method) {
  if (pathname.endsWith("/event") && method === "POST") return "event";
  if (pathname.endsWith("/challenge") && method === "POST") return "create";
  if (pathname.endsWith("/challenge") && method === "GET") return "get";
  return "";
}

export function createSocialHandler(options = {}) {
  const allowed = new Set(options.allowedOrigins || []);
  const open = options.socialPublic === "on";
  const db = options.db || null;
  return async function handle(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    const headers = cors(origin, allowed);
    if (!origin || !allowed.has(origin)) return json(403, { ok: false, error: "origin_denied" }, headers);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const op = opOf(url.pathname, request.method);
    if (!op) return json(405, { ok: false, error: "method_not_allowed" }, headers);
    if (!open) return json(503, { ok: false, error: "social_off" }, headers);
    if (!db) return json(503, { ok: false, error: "not_configured" }, headers);
    if (op === "get") {
      const code = String(url.searchParams.get("c") || "").toUpperCase();
      if (!CODE.test(code)) return json(404, { ok: false, error: "not_found" }, headers);
      const got = await callDb(db, "challenge_get", [code]);
      if (got.kind === "down") return json(503, { ok: false, error: "db_unavailable" }, headers);
      if (got.kind === "limited") return json(429, { ok: false, error: "rate_limited" }, headers);
      const r = got.result;
      if (r.ok !== true) return json(404, { ok: false, error: "not_found" }, headers);
      // Whitelist the response fields so nothing else can leak even if the SQL changes.
      return json(200, { ok: true, day: r.day, name: typeof r.name === "string" ? r.name : null, score: r.score, scores: r.scores }, headers, { "cache-control": "public, max-age=60" });
    }
    const raw = await readBody(request);
    if (raw.error) return json(raw.error === "body_too_large" ? 413 : 400, { ok: false, error: raw.error }, headers);
    const body = raw.body;
    if (op === "event") {
      const ev = typeof body.event === "string" && Object.prototype.hasOwnProperty.call(EVENTS, body.event) ? body.event : "";
      if (!ev || !validDay(body.day)) return json(400, { ok: false, error: "invalid_input" }, headers);
      const detail = typeof body.detail === "string" && EVENTS[ev].test(body.detail) ? body.detail : "";
      const rec = await callDb(db, "usage_record", [ev, body.day, detail]);
      if (rec.kind === "down") return json(503, { ok: false, error: "db_unavailable" }, headers);
      if (rec.kind === "limited") return json(429, { ok: false, error: "rate_limited" }, headers);
      return json(rec.result.ok === true ? 200 : 400, rec.result.ok === true ? { ok: true } : { ok: false, error: "invalid_input" }, headers);
    }
    const scores = validScores(body.scores);
    const name = cleanName(body.name);
    if (!validDay(body.day) || !scores || name === undefined || typeof body.challenger !== "string" || !CHALLENGER.test(body.challenger)) {
      return json(400, { ok: false, error: "invalid_input" }, headers);
    }
    const made = await callDb(db, "challenge_create", [body.challenger, body.day, name, scores]);
    if (made.kind === "down") return json(503, { ok: false, error: "db_unavailable" }, headers);
    if (made.kind === "limited") return json(429, { ok: false, error: "rate_limited" }, headers);
    const r = made.result;
    if (r.ok !== true || typeof r.code !== "string" || !CODE.test(r.code)) return json(400, { ok: false, error: "invalid_input" }, headers);
    return json(200, { ok: true, code: r.code }, headers);
  };
}
