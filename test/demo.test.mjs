import assert from "node:assert/strict";
import test from "node:test";
import { createDemoSessions, readDemoProgress } from "../server/demo.mjs";
import { appServer } from "../server/http.mjs";

test("guest tokens are signed, survive page refresh, and have visitor and process limits", () => {
  let time = 0;
  const sessions = createDemoSessions({
    now: () => time,
    dailyLimit: 3,
    visitorLimit: 2,
  });
  const req = new Request("https://demo.example/api/session");
  function issued() {
    const res = sessions.session(req, true);
    const cookie = res.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly; SameSite=Strict; Secure/);
    return new Request(req, { headers: { cookie: cookie.split(";")[0] } });
  }
  const first = issued(),
    second = issued();
  const id = sessions.identify(first),
    other = sessions.identify(second);
  assert.ok(id && other && id !== other);
  assert.equal(sessions.session(first, true).headers.has("set-cookie"), false);
  assert.equal(
    sessions.identify(
      new Request(req, {
        headers: { cookie: first.headers.get("cookie").replace(/.$/, "x") },
      }),
    ),
    null,
  );
  assert.equal(sessions.reserve(id), true);
  assert.equal(sessions.reserve(id), true);
  assert.equal(sessions.reserve(id), false);
  assert.equal(sessions.reserve(other), true);
  assert.equal(sessions.reserve(other), false);
  time = 86400000;
  assert.equal(sessions.reserve(id), true);
});
test("demo suggestions take only bounded scores, never arbitrary tab data", () => {
  const summary = { sessions: 1, correct: 2, total: 3 };
  assert.deepEqual(
    readDemoProgress({
      summary: { ...summary, private: "discard" },
      days: [],
      modes: [{ mode: "book", ...summary, private: "discard" }],
    }),
    { summary, days: [], modes: [{ mode: "book", ...summary }] },
  );
  for (const data of [
    null,
    {},
    { summary: { ...summary, correct: 10 }, days: [], modes: [] },
    { summary, days: Array(31).fill({}), modes: [] },
    { summary, days: [], modes: [{ ...summary, mode: "unknown" }] },
  ])
    assert.equal(readDemoProgress(data), null);
});

test("database-free server starts an anonymous session and cleanly handles unavailable accounts or credentials", async () => {
  const server = appServer(null, { NODE_ENV: "test" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  try {
    assert.deepEqual(await (await fetch(base + "/healthz")).json(), {
      ok: true,
      mode: "demo",
    });
    const session = await fetch(base + "/api/session");
    assert.deepEqual(await session.json(), { user: null, demo: true });
    const cookie = session.headers.get("set-cookie").split(";")[0];
    const call = (path, headers = {}) =>
      fetch(base + path, {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify({
          mode: "question",
          language: "en",
          prompt: "Why does it rain?",
        }),
      });
    assert.equal((await call("/api/login")).status, 503);
    assert.equal((await call("/api/ai")).status, 401);
    assert.equal(
      (
        await call("/api/ai", {
          cookie,
          "x-expected-account": "previous-account",
        })
      ).status,
      409,
    );
    assert.equal(
      (await (await call("/api/ai", { cookie })).json()).code,
      "ai_unconfigured",
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
