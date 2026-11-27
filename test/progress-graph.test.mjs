import { test } from "node:test";
import assert from "node:assert/strict";
import { progressScreen } from "../public/progress.js";
import { tr, pick, modes } from "../public/locale.js";

test("graph shows a fall as well as a gain, counts zero-correct days, and skips unscored days", async (t) => {
  const result = {
    summary: { sessions: 4, correct: 3, total: 6 },
    days: [
      { date: "2026-11-23", sessions: 1, correct: 0, total: 0 },
      { date: "2026-11-24", sessions: 1, correct: 3, total: 3 },
      { date: "2026-11-26", sessions: 1, correct: 0, total: 3 },
    ],
    modes: [
      { mode: "notice", correct: 3, total: 3 },
      { mode: "reading", correct: 0, total: 3 },
    ],
  };
  t.mock.method(globalThis, "fetch", async () => Response.json(result));
  const el = { innerHTML: "", querySelector: () => ({}) };
  await progressScreen(el, {
    lang: "en",
    user: { id: 1 },
    t: (k) => tr("en", k),
    title: (k) => pick("en", modes[k][0]),
    isCurrent: () => true,
  });
  assert.match(el.innerHTML, /-100 percentage points/);
  assert.match(el.innerHTML, /50%/);
  assert.match(el.innerHTML, /Kaam Se Padhai/);
  assert.doesNotMatch(el.innerHTML, /23 Nov/);
});

test("leaving the progress page while fetching never writes another user’s results into the new view", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({}));
  const el = { innerHTML: "", querySelector: () => ({}) };
  await progressScreen(el, {
    lang: "en",
    user: { id: 1 },
    t: (k) => tr("en", k),
    isCurrent: () => false,
  });
  assert.doesNotMatch(el.innerHTML, /chart-col|metric panel/);
});
