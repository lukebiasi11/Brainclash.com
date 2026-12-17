// Deployable entry for the Phase 0 social function (DRAFT, not deployed). Local tests load handler.js without bundling.
// SOCIAL_DB_URL must log in as social_runtime. That role has no password in git and can only execute
// private.usage_record, private.challenge_create, private.challenge_get and private.retain_social.
// SOCIAL_PUBLIC must be the string "on". Anything else keeps every route closed.
import postgres from "npm:postgres@3.4.5";
import { createSocialHandler, PUBLIC_ORIGINS } from "./handler.js";
import { reportDbFailure } from "./db-log.js";

const allowedEnv = (Deno.env.get("SOCIAL_ALLOWED_ORIGINS") ?? "").split(",").map((s: string) => s.trim()).filter(Boolean);
const allowed = allowedEnv.length ? allowedEnv : PUBLIC_ORIGINS;
const sql = postgres(Deno.env.get("SOCIAL_DB_URL") ?? "", { max: 1, prepare: false, ssl: "require" });

type SqlArg = string | number[] | null;
const NAMES = new Set(["usage_record", "challenge_create", "challenge_get"]);

async function call(name: string, args: SqlArg[]) {
  if (!NAMES.has(name)) return { ok: false, error: "db_unavailable" };
  try {
    const rows = await sql.begin(async (tx) => {
      const who = await tx`select session_user as role`;
      if (who[0]?.role !== "social_runtime") throw new Error("session role was not the runtime login");
      if (name === "usage_record") return await tx`select private.usage_record(${args[0]}::text, ${args[1]}::date, ${args[2]}::text) as result`;
      if (name === "challenge_create") return await tx`select private.challenge_create(${args[0]}::text, ${args[1]}::date, ${args[2]}::text, ${args[3]}::int[]) as result`;
      return await tx`select private.challenge_get(${args[0]}::text) as result`;
    });
    const result = rows[0]?.result;
    if (!result || typeof result !== "object") { reportDbFailure(name, new Error("empty database result")); return { ok: false, error: "db_unavailable" }; }
    return result;
  } catch (error) {
    reportDbFailure(name, error);
    return { ok: false, error: "db_unavailable" };
  }
}

Deno.serve(createSocialHandler({
  socialPublic: Deno.env.get("SOCIAL_PUBLIC") === "on" ? "on" : "off",
  allowedOrigins: allowed,
  db: { call }
}));
