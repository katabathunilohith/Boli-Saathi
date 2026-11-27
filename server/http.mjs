import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleAccount, getUser } from "./accounts.mjs";
import { createDemoSessions, readDemoProgress } from "./demo.mjs";
import { handleAI } from "./ai.mjs";

import { handleReminders } from "./reminders.mjs";

const publicRoot = fileURLToPath(new URL("../public/", import.meta.url));
const media = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const pageAliases = new Set(["/", "/login", "/terms", "/progress"]);
const json = (status, error) =>
  Response.json({ error, code: error }, { status });
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  "Permissions-Policy": "microphone=(self), camera=(self), geolocation=()",
};

async function staticFile(pathname) {
  const path = resolve(
    publicRoot,
    "." + (pageAliases.has(pathname) ? "/index.html" : pathname),
  );
  if (!path.startsWith(resolve(publicRoot) + sep) || !media[extname(path)])
    return json(404, "not_found");
  try {
    return new Response(await readFile(path), {
      headers: {
        "Content-Type": media[extname(path)],
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    if (["ENOENT", "EISDIR", "ENOTDIR"].includes(error.code))
      return json(404, "not_found");
    throw error;
  }
}

async function readBody(req, limit) {
  if (Number(req.headers["content-length"]) > limit) throw new RangeError();
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new RangeError();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function route(req, db, env, demo) {
  if (!req.url?.startsWith("/") || req.url.startsWith("//"))
    return json(400, "invalid_url");
  let url, pathname;
  try {
    url = new URL(req.url, env.APP_ORIGIN || "http://" + req.headers.host);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return json(400, "invalid_url");
  }
  if (pathname.includes("\0") || pathname.includes("\\"))
    return json(400, "invalid_url");
  if (pathname === "/healthz") {
    if (!db) return Response.json({ ok: true, mode: "demo" });
    await db.query("SELECT 1");
    return Response.json({ ok: true });
  }
  if (!pathname.startsWith("/api/")) {
    return ["HEAD", "GET"].includes(req.method)
      ? staticFile(pathname)
      : json(405, "method_not_allowed");
  }
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined)
      headers.set(key, Array.isArray(value) ? value.join(", ") : value);
  }
  const mutates = !["GET", "HEAD"].includes(req.method);
  let body;
  if (mutates) {
    const origin = headers.get("origin");
    if (headers.get("sec-fetch-site") === "cross-site")
      return json(403, "origin_denied");
    if (origin) {
      let valid = false;
      try {
        const from = new URL(origin);
        valid = env.APP_ORIGIN
          ? from.origin === new URL(env.APP_ORIGIN).origin
          : from.host === headers.get("host") &&
            ["http:", "https:"].includes(from.protocol);
      } catch {}
      if (!valid) return json(403, "origin_denied");
    }
    if (
      !headers.get("content-type")?.match(/^application\/json(?:\s*;|$)/i) &&
      pathname !== "/api/logout"
    )
      return json(415, "json_required");
    try {
      body = await readBody(
        req,
        pathname === "/api/ai" ? 8 * 1024 * 1024 : 16 * 1024,
      );
    } catch (e) {
      if (e instanceof RangeError) return json(413, "request_too_large");
      throw e;
    }
  }
  const request = new Request(url, { method: req.method, headers, body });
  if (!db) {
    if (pathname === "/api/session" && req.method === "GET")
      return demo.session(request, env.NODE_ENV === "production");
    if (headers.get("x-expected-account")) return json(409, "account_changed");
    if (pathname === "/api/ai") {
      const id = demo.identify(request);
      if (!id) return json(401, "demo_session_required");
      return handleAI(request, pathname, {
        env,
        user: { id },
        reserveAI: () => demo.reserve(id),
        readDemoProgress,
      });
    }
    if (
      [
        "/api/register",
        "/api/login",
        "/api/logout",
        "/api/account",
        "/api/progress",
        "/api/reminders",
      ].includes(pathname)
    )
      return json(503, "accounts_unavailable");
    return json(404, "not_found");
  }
  const user = await getUser(request, db);
  const expectedAccount = headers.get("x-expected-account");
  if (expectedAccount && expectedAccount !== user?.id)
    return json(409, "account_changed");
  const context = { db, env, user, ip: req.socket.remoteAddress };
  return (
    (await handleAccount(request, pathname, context)) ??
    (await handleAI(request, pathname, context)) ??
    (await handleReminders(request, pathname, context)) ??
    json(404, "not_found")
  );
}

export function appServer(db, env = process.env) {
  const demo = db ? null : createDemoSessions();
  return createServer(
    { requestTimeout: 30_000, headersTimeout: 15_000 },
    async (req, res) => {
      let result;
      try {
        result = await route(req, db, env, demo);
      } catch (error) {
        // Log only an error class/code. Requests may contain children's work or credentials.
        console.error("Request failed", error.code || error.name);
        result = json(503, "service_unavailable");
      }
      res.writeHead(result.status, {
        ...securityHeaders,
        "Cache-Control": "no-store",
        ...Object.fromEntries(result.headers),
      });
      res.end(
        req.method === "HEAD"
          ? undefined
          : Buffer.from(await result.arrayBuffer()),
      );
    },
  );
}
