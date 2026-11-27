import {
  randomUUID,
  randomBytes,
  createHash,
  timingSafeEqual,
  scrypt,
} from "node:crypto";
import { promisify } from "node:util";
import { validProgress, saveProgress, readProgress } from "./progress.mjs";

const hashPassword = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const sessionKey = "boli_session";
const languages = new Set(["en", "hi", "te", "ta", "kn"]);
const routes = new Set([
  "/api/session",
  "/api/register",
  "/api/login",
  "/api/logout",
  "/api/account",
  "/api/progress",
]);
const err = (status, error) => Response.json({ error }, { status });
function token(request) {
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(sessionKey + "="))
    ?.slice(sessionKey.length + 1);
}
export async function getUser(request, db) {
  const current = token(request);
  if (!current || !/^[0-9a-f]{64}$/.test(current)) return null;
  const r = await db.query(
    "SELECT a.id,a.username,a.language FROM accounts a JOIN account_sessions s ON s.user_id=a.id WHERE s.token_hash=$1 AND s.expires_at>now()",
    [digest(current)],
  );
  return r.rows[0] || null;
}
function cookie(value, age, env) {
  return (
    sessionKey +
    "=" +
    value +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
    age +
    (env.NODE_ENV === "production" ? "; Secure" : "")
  );
}
async function issue(client, user, env, status) {
  const value = randomBytes(32).toString("hex");
  await client.query(
    "INSERT INTO account_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '14 days')",
    [digest(value), user.id],
  );
  return Response.json(
    { user: { id: user.id, username: user.username, language: user.language } },
    { status, headers: { "Set-Cookie": cookie(value, 1209600, env) } },
  );
}
async function allowance(db, key, limit) {
  const r = await db.query(
    `INSERT INTO auth_attempts(bucket,requests,reset_at) VALUES($1,1,now()+interval '10 minutes')
    ON CONFLICT(bucket) DO UPDATE SET requests=CASE WHEN auth_attempts.reset_at<=now() THEN 1 ELSE auth_attempts.requests+1 END,
    reset_at=CASE WHEN auth_attempts.reset_at<=now() THEN excluded.reset_at ELSE auth_attempts.reset_at END
    WHERE auth_attempts.reset_at<=now() OR auth_attempts.requests<$2 RETURNING requests`,
    [digest(key), limit],
  );
  return r.rowCount > 0;
}
async function authenticate(path, b, ctx) {
  const { db, env, ip } = ctx;
  const signup = path === "/api/register";
  const username =
    typeof b.username === "string" ? b.username.normalize("NFKC").trim() : "";
  if (!/^[\p{L}\p{M}\p{N} ._-]{2,50}$/u.test(username))
    return err(400, "invalid_username");
  const pw = b.password;
  if (typeof pw !== "string" || pw.length > 128 || pw.length < (signup ? 8 : 1))
    return err(400, "invalid_password");
  if (signup && (!languages.has(b.language) || b.agreeTerms !== true))
    return err(
      400,
      b.agreeTerms !== true ? "terms_required" : "invalid_language",
    );
  const key = username.toLowerCase();
  if (
    !(await allowance(db, path + (ip || "local"), signup ? 60 : 240)) ||
    !(await allowance(db, path + key, 16))
  )
    return err(429, "rate_limited");
  if (!signup) {
    const r = await db.query("SELECT * FROM accounts WHERE username_key=$1", [
      key,
    ]);
    const u = r.rows[0];
    const [salt, hash] = u
      ? u.password_hash.split(":")
      : ["0".repeat(32), "0".repeat(128)];
    const candidate = await hashPassword(pw, salt, 64);
    if (!timingSafeEqual(candidate, Buffer.from(hash, "hex")) || !u)
      return err(401, "invalid_credentials");
    return issue(db, u, env, 200);
  }
  const salt = randomBytes(16).toString("hex");
  const hashed =
    salt + ":" + (await hashPassword(pw, salt, 64)).toString("hex");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const user = { id: randomUUID(), username, language: b.language };
    await client.query(
      "INSERT INTO accounts(id,username,username_key,password_hash,language,terms_version) VALUES($1,$2,$3,$4,$5,'1')",
      [user.id, username, key, hashed, b.language],
    );
    const resp = await issue(client, user, env, 201);
    await client.query("COMMIT");
    return resp;
  } catch (e) {
    await client.query("ROLLBACK");
    if (e.code === "23505") return err(409, "username_taken");
    throw e;
  } finally {
    client.release();
  }
}
export async function handleAccount(request, path, ctx) {
  if (!routes.has(path)) return null;
  const { db, user, env } = ctx;
  const method = request.method;
  if (path === "/api/session")
    return method === "GET"
      ? Response.json({ user })
      : err(405, "method_not_allowed");
  if (path === "/api/logout" && method === "POST") {
    const value = token(request);
    if (value)
      await db.query("DELETE FROM account_sessions WHERE token_hash=$1", [
        digest(value),
      ]);
    return Response.json(
      { ok: true },
      { headers: { "Set-Cookie": cookie("", 0, env) } },
    );
  }
  if (path === "/api/progress" && method === "GET")
    return user
      ? Response.json(await readProgress(db, user.id))
      : err(401, "unauthorized");
  if (method !== (path === "/api/account" ? "PATCH" : "POST"))
    return err(405, "method_not_allowed");
  let b;
  try {
    b = await request.json();
  } catch {
    return err(400, "invalid_json");
  }
  if (!b || typeof b !== "object" || Array.isArray(b))
    return err(400, "invalid_json");
  if (path === "/api/login" || path === "/api/register")
    return authenticate(path, b, ctx);
  if (!user) return err(401, "unauthorized");
  if (path === "/api/account") {
    if (!languages.has(b.language)) return err(400, "invalid_language");
    await db.query("UPDATE accounts SET language=$1 WHERE id=$2", [
      b.language,
      user.id,
    ]);
    return Response.json({ user: { ...user, language: b.language } });
  }
  if (!validProgress(b)) return err(400, "invalid_progress");
  const state = await saveProgress(db, user.id, b);
  return state === "conflict"
    ? err(409, "event_conflict")
    : Response.json({ saved: state === "created" });
}
