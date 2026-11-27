import { test } from "node:test";
import assert from "node:assert/strict";
import { spokenTime } from "../public/reminder-time.js";

test("spoken reminder weekdays work across languages and year boundary", () => {
  const now = new Date(2025, 11, 31, 20);
  for (const said of ["Thursday evening", "गुरुवार शाम", "గురువారం సాయంత్రం", "வியாழன் மாலை", "ಗುರುವಾರ ಸಂಜೆ"]) {
    const date = spokenTime(said, now);
    assert.equal(date.getFullYear(), 2026);
    assert.equal(date.getDate(), 1);
    assert.equal(date.getHours(), 18);
  }
  assert.equal(spokenTime("రేపు ఉదయం", now).getHours(), 9);
  assert.equal(spokenTime("today afternoon", now), null);
  assert.equal(spokenTime("some time", now), null);
});
