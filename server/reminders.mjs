const error = (status, code) => Response.json({ error: code }, { status });
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function handleReminders(request, pathname, { user, db }) {
  if (pathname !== "/api/reminders") return null;
  if (!user) return error(401, "login_required");
  if (request.method === "GET") {
    const { rows } = await db.query(
      'SELECT id,label,due_at AS "dueAt" FROM notice_reminders WHERE user_id=$1 ORDER BY due_at',
      [user.id],
    );
    return Response.json({ reminders: rows });
  }
  if (!["POST", "DELETE"].includes(request.method))
    return error(405, "method_not_allowed");
  let body;
  try {
    body = await request.json();
  } catch {
    return error(400, "invalid_json");
  }
  if (!body || typeof body.id !== "string" || !uuid.test(body.id))
    return error(400, "invalid_id");
  if (request.method === "DELETE") {
    await db.query("DELETE FROM notice_reminders WHERE user_id=$1 AND id=$2", [
      user.id,
      body.id,
    ]);
    return Response.json({ ok: true });
  }
  const label = typeof body.label === "string" && body.label.trim();
  const when = typeof body.dueAt === "string" && Date.parse(body.dueAt);
  if (
    !label ||
    label.length > 160 ||
    label.includes("\0") ||
    !Number.isFinite(when) ||
    when <= Date.now() ||
    when > Date.now() + 366 * 86400000
  )
    return error(400, "invalid_reminder");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT id FROM accounts WHERE id=$1 FOR UPDATE", [
      user.id,
    ]);
    const prior = await client.query(
      "SELECT 1 FROM notice_reminders WHERE user_id=$1 AND id=$2",
      [user.id, body.id],
    );
    if (!prior.rowCount) {
      const count = await client.query(
        "SELECT count(*)::int AS n FROM notice_reminders WHERE user_id=$1",
        [user.id],
      );
      if (count.rows[0].n >= 50) {
        await client.query("ROLLBACK");
        return error(409, "reminder_limit");
      }
      await client.query(
        "INSERT INTO notice_reminders(user_id,id,label,due_at) VALUES($1,$2,$3,$4)",
        [user.id, body.id, label, new Date(when)],
      );
    }
    await client.query("COMMIT");
    return Response.json({ ok: true });
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}
