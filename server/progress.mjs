export const modes = new Set([
  "notice",
  "homework",
  "question",
  "book",
  "reading",
  "practical",
]);
const uuidPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export function validProgress(event) {
  return (
    event &&
    modes.has(event.mode) &&
    typeof event.eventId === "string" &&
    uuidPattern.test(event.eventId) &&
    Number.isInteger(event.correct) &&
    Number.isInteger(event.total) &&
    event.correct >= 0 &&
    event.correct <= event.total &&
    event.total <= 100
  );
}

export async function saveProgress(db, userId, event) {
  const values = [
    userId,
    event.eventId,
    event.mode,
    event.correct,
    event.total,
  ];
  const inserted = await db.query(
    "INSERT INTO progress_events(user_id,event_id,mode,correct,total) VALUES($1,$2,$3,$4,$5) ON CONFLICT(user_id,event_id) DO NOTHING",
    values,
  );
  if (inserted.rowCount) return "created";
  const { rows } = await db.query(
    "SELECT mode,correct,total FROM progress_events WHERE user_id=$1 AND event_id=$2",
    [userId, event.eventId],
  );
  const original = rows[0];
  return original &&
    original.mode === event.mode &&
    original.correct === event.correct &&
    original.total === event.total
    ? "duplicate"
    : "conflict";
}

export async function readProgress(db, userId) {
  // Group the same snapshot into lifetime totals, mode summaries and daily chart points.
  // Convert to the learner's India calendar date before aggregating midnight sessions.
  const { rows } = await db.query(
    `
    WITH events AS (
      SELECT mode, correct, total, (completed_at AT TIME ZONE 'Asia/Kolkata')::date AS day
      FROM progress_events WHERE user_id=$1
    )
    SELECT mode, to_char(day, 'YYYY-MM-DD') AS date, count(*) AS sessions,
           coalesce(sum(correct),0) AS correct, coalesce(sum(total),0) AS total
    FROM events GROUP BY GROUPING SETS ((),(mode),(day))
    HAVING GROUPING(day)=1 OR day >= (now() AT TIME ZONE 'Asia/Kolkata')::date - 29
    ORDER BY day ASC NULLS LAST, mode ASC NULLS LAST`,
    [userId],
  );
  const result = {
    summary: { sessions: 0, correct: 0, total: 0 },
    days: [],
    modes: [],
  };
  for (const row of rows) {
    const counts = {
      sessions: Number(row.sessions),
      correct: Number(row.correct),
      total: Number(row.total),
    };
    if (row.date) result.days.push({ date: row.date, ...counts });
    else if (row.mode) result.modes.push({ mode: row.mode, ...counts });
    else result.summary = counts;
  }
  return result;
}
