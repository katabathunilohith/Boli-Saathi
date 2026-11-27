import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { appServer } from "../server/http.mjs";
let server, url;
before(async () => {
  server = appServer(null, {});
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  url = "http://127.0.0.1:" + server.address().port;
});
after(() => new Promise((done) => server.close(done)));

test("login and terms are directly addressable; static paths cannot expose server configuration", async () => {
  for (const path of ["/login", "/terms", "/"]) {
    const r = await fetch(url + path);
    assert.equal(r.status, 200);
    assert.match(r.headers.get("content-type"), /html/);
    assert.ok(
      r.headers
        .get("content-security-policy")
        .includes("frame-ancestors 'none'"),
    );
  }
  for (const path of [
    "/.env",
    "/server/accounts.mjs",
    "/../.local/db-password",
    "/assets/%2e%2e%2f%2e%2e%2fpackage.json",
  ])
    assert.equal((await fetch(url + path)).status, 404, path);
  assert.equal((await fetch(url + "/%ff")).status, 400);
  for (const name of ["cheriyal-family", "cheriyal-family-small", "cheriyal-activities"]) {
    const image = await fetch(url + "/assets/" + name + ".webp");
    assert.equal(image.status, 200);
    assert.equal(image.headers.get("content-type"), "image/webp");
  }
});

test("Demo API handles omitted database configuration, cross-origin mutations, wrong media and oversized payloads", async () => {
  const post = (path, headers, body = "{}") =>
    fetch(url + path, { method: "POST", headers, body });
  assert.equal((await fetch(url + "/healthz")).status, 200);
  assert.equal((await fetch(url + "/api/session")).status, 200);
  assert.equal(
    (
      await post("/api/login", {
        "Content-Type": "application/json",
        Origin: "https://other.example",
      })
    ).status,
    403,
  );
  assert.equal(
    (await post("/api/logout", { "Sec-Fetch-Site": "cross-site" })).status,
    403,
  );
  assert.equal(
    (await post("/api/register", { "Content-Type": "text/plain" })).status,
    415,
  );
  assert.equal(
    (
      await post(
        "/api/progress",
        { "Content-Type": "application/json" },
        "a".repeat(17000),
      )
    ).status,
    413,
  );
});
