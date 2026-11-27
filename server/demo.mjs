import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { modes } from "./progress.mjs";

// Only counts and opaque tokens live here. Learners' exercises stay in their browser tab.
export function createDemoSessions({
  dailyLimit = 120,
  visitorLimit = 24,
  now = Date.now,
} = {}) {
  const secret = randomBytes(32);
  let day,
    used = 0;
  const visitors = new Map();
  const sign = (id) => createHmac("sha256", secret).update(id).digest("hex");
  function identify(request) {
    const match =
      /(?:^|;\s*)boli_demo=([a-f0-9]{32})\.([a-f0-9]{64})(?:;|$)/.exec(
        request.headers.get("cookie") || "",
      );
    if (
      !match ||
      !timingSafeEqual(
        Buffer.from(match[2], "hex"),
        Buffer.from(sign(match[1]), "hex"),
      )
    )
      return null;
    return match[1];
  }
  return {
    identify,
    session(request, secure) {
      const result = { user: null, demo: true };
      if (identify(request)) return Response.json(result);
      const id = randomBytes(16).toString("hex");
      return Response.json(result, {
        headers: {
          "Set-Cookie":
            "boli_demo=" +
            id +
            "." +
            sign(id) +
            "; Path=/; HttpOnly; SameSite=Strict" +
            (secure ? "; Secure" : ""),
        },
      });
    },
    reserve(id) {
      const today = Math.floor(now() / 86400000);
      if (today !== day) {
        day = today;
        used = 0;
        visitors.clear();
      }
      const count = visitors.get(id) || 0;
      if (used >= dailyLimit || count >= visitorLimit) return false;
      used++;
      visitors.set(id, count + 1);
      return true;
    },
  };
}

function counts(row) {
  if (
    !row ||
    !["sessions", "correct", "total"].every(
      (k) => Number.isSafeInteger(row[k]) && row[k] >= 0 && row[k] <= 1_000_000,
    )
  )
    return null;
  if (row.correct > row.total) return null;
  return { sessions: row.sessions, correct: row.correct, total: row.total };
}

export function readDemoProgress(data) {
  if (data === undefined)
    return {
      summary: { sessions: 0, correct: 0, total: 0 },
      modes: [],
      days: [],
    };
  const summary = counts(data?.summary);
  if (
    !summary ||
    !Array.isArray(data.modes) ||
    data.modes.length > modes.size ||
    !Array.isArray(data.days) ||
    data.days.length > 30
  )
    return null;
  const result = { summary, modes: [], days: [] };
  for (const row of data.modes) {
    const values = counts(row);
    if (!values || !modes.has(row.mode)) return null;
    result.modes.push({ mode: row.mode, ...values });
  }
  for (const row of data.days) {
    const values = counts(row);
    if (
      !values ||
      typeof row.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.date)
    )
      return null;
    result.days.push({ date: row.date, ...values });
  }
  return result;
}
