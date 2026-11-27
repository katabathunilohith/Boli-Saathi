import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createDatabase, migrate } from "../server/db.mjs";
import { saveProgress, readProgress } from "../server/progress.mjs";
const url = process.env.TEST_DATABASE_URL;

test(
  "restarted connections recover the same ledger of practice events and isolate daily, lifetime and per-tool totals",
  { skip: !url },
  async () => {
    let db = await createDatabase(url);
    const account = randomUUID(),
      eventId = randomUUID();
    try {
      await migrate(db);
      await db.query(
        "INSERT INTO accounts (id,username,username_key,password_hash,language,terms_version) VALUES($1,'local learner',$2,'fixture','te','test')",
        [account, account],
      );
      const event = { eventId, mode: "reading", correct: 0, total: 3 };
      assert.equal(await saveProgress(db, account, event), "created");
      const concurrent = await Promise.all(
        Array.from({ length: 10 }, () => saveProgress(db, account, event)),
      );
      assert.deepEqual(new Set(concurrent), new Set(["duplicate"]));
      assert.equal(
        await saveProgress(db, account, { ...event, correct: 3 }),
        "conflict",
      );
      await db.query(
        "UPDATE progress_events SET completed_at = now() - interval '36 days' WHERE user_id=$1",
        [account],
      );
      await saveProgress(db, account, {
        ...event,
        eventId: randomUUID(),
        correct: 3,
        total: 3,
      });
      await db.end();
      db = await createDatabase(url);
      const data = await readProgress(db, account);
      assert.deepEqual(data.summary, { sessions: 2, correct: 3, total: 6 });
      assert.equal(data.days.length, 1);
      assert.equal(data.days[0].correct, 3);
      assert.equal(data.days[0].sessions, 1);
      assert.deepEqual(data.modes, [
        { mode: "reading", sessions: 2, correct: 3, total: 6 },
      ]);
      assert.deepEqual((await readProgress(db, randomUUID())).summary, {
        sessions: 0,
        correct: 0,
        total: 0,
      });
    } finally {
      await db.query("DELETE FROM accounts WHERE id=$1", [account]);
      await db.end();
    }
  },
);
