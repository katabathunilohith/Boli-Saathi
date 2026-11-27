import { modes } from "./locale.js";

// Keep the current page usable when the browser blocks session storage.
function tabList(key) {
  let rows;
  return {
    read() {
      if (!rows) {
        try {
          const stored = JSON.parse(sessionStorage.getItem(key));
          if (Array.isArray(stored)) rows = stored;
        } catch {}
        rows ??= [];
      }
      return rows;
    },
    write(updated) {
      rows = updated;
      try {
        sessionStorage.setItem(key, JSON.stringify(rows));
      } catch {}
    },
  };
}

export const demoReminders = tabList("boli-demo-reminders");
const practice = tabList("boli-demo-practice");
const indiaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function saveDemoPractice(event) {
  const rows = practice.read();
  if (!rows.some((row) => row?.eventId === event.eventId))
    practice.write([...rows, { ...event, completedAt: Date.now() }]);
}

const counts = () => ({ sessions: 0, correct: 0, total: 0 });
function addScore(counts, row) {
  counts.sessions++;
  counts.correct += row.correct;
  counts.total += row.total;
}

export function readDemoProgress() {
  const summary = counts();
  const byMode = new Map();
  const byDay = new Map();
  const firstDay = indiaDate.format(Date.now() - 29 * 86400000);
  for (const row of practice.read()) {
    if (
      !row ||
      !Object.hasOwn(modes, row.mode) ||
      !Number.isFinite(row.completedAt) ||
      !Number.isFinite(new Date(row.completedAt).getTime()) ||
      !Number.isInteger(row.total) || !Number.isInteger(row.correct) ||
      row.total < 1 || row.total > 100 || row.correct < 0 || row.correct > row.total
    )
      continue;
    addScore(summary, row);
    if (!byMode.has(row.mode)) byMode.set(row.mode, { mode: row.mode, ...counts() });
    addScore(byMode.get(row.mode), row);
    const date = indiaDate.format(row.completedAt);
    if (date >= firstDay) {
      if (!byDay.has(date)) byDay.set(date, { date, ...counts() });
      addScore(byDay.get(date), row);
    }
  }
  return {
    summary,
    modes: [...byMode.values()],
    days: [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)),
  };
}
