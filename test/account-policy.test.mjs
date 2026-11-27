import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createDatabase, migrate } from "../server/db.mjs";
import { handleAccount, getUser } from "../server/accounts.mjs";

test(
  "terms, Unicode usernames, duplicate sign-ups, cookies, logout, expiry and invalid inputs",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const db = await createDatabase(process.env.TEST_DATABASE_URL);
    const env = { NODE_ENV: "production" },
      ip = "test-" + randomUUID(),
      username = "విద్య " + randomUUID().slice(0, 8);
    const values = {
      username,
      password: "Family practice pass",
      language: "ta",
      agreeTerms: true,
    };
    const post = async (path, data, cookie = "") => {
      const r = new Request("https://saathi.example" + path, {
        method: "POST",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return handleAccount(r, path, {
        db,
        env,
        ip,
        user: await getUser(r, db),
      });
    };
    let id;
    try {
      await migrate(db);
      for (const fields of [
        { agreeTerms: false },
        { password: "no" },
        { username: " " },
        { language: "xx" },
      ])
        assert.ok(
          (await post("/api/register", { ...values, ...fields })).status >= 400,
        );
      const all = await Promise.all([
        post("/api/register", values),
        post("/api/register", values),
      ]);
      const success = all.find((r) => r.ok);
      assert.ok(success);
      assert.equal(all.filter((r) => r.status === 409).length, 1);
      const session = success.headers.get("set-cookie");
      assert.match(session, /HttpOnly/i);
      assert.match(session, /SameSite=/i);
      assert.match(session, /Secure/i);
      id = (await success.json()).user.id;
      const request = new Request("https://saathi.example", {
        headers: { cookie: session.split(";")[0] },
      });
      assert.equal((await getUser(request, db)).id, id);
      const update = new Request("https://saathi.example/api/account", {
        method: "PATCH",
        headers: { cookie: session.split(";")[0], "Content-Type": "application/json" },
        body: JSON.stringify({ language: "kn" }),
      });
      assert.ok((await handleAccount(update, "/api/account", { db, env, ip, user: await getUser(update, db) })).ok);
      assert.equal((await getUser(request, db)).language, "kn");
      const wrong = await post("/api/login", {
        ...values,
        password: "not the right password",
      });
      assert.equal(wrong.status, 401);
      assert.ok((await post("/api/logout", {}, session.split(";")[0])).ok);
      assert.equal(await getUser(request, db), null);
      const login = await post("/api/login", values);
      assert.ok(login.ok);
      await db.query(
        "UPDATE account_sessions SET expires_at=now()-interval '1 minute' WHERE user_id=$1",
        [id],
      );
      assert.equal(
        await getUser(
          new Request("https://saathi.example", {
            headers: { cookie: login.headers.get("set-cookie").split(";")[0] },
          }),
          db,
        ),
        null,
      );
    } finally {
      if (id) await db.query("DELETE FROM accounts WHERE id=$1", [id]);
      await db.end();
    }
  },
);
