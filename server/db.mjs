import { readdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export async function createDatabase(
  connectionString = process.env.DATABASE_URL,
) {
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  const neon = new URL(connectionString).hostname.endsWith(".neon.tech");
  const { Pool } = neon ? await import("@neondatabase/serverless") : await import("pg");
  const pool = new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  });
  pool.on("error", () => console.error("Idle PostgreSQL connection failed."));
  return pool;
}

export async function migrate(db) {
  const folder = new URL("../migrations/", import.meta.url);
  const files = (await readdir(folder))
    .filter((name) => /^\d+_[a-z0-9_]+\.sql$/.test(name))
    .sort();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(441901, 1)");
    await client.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const { rows } = await client.query("SELECT name FROM schema_migrations");
    const applied = new Set(rows.map((row) => row.name));
    for (const file of files) {
      if (applied.has(file)) continue;
      await client.query(await readFile(new URL(file, folder), "utf8"));
      await client.query("INSERT INTO schema_migrations(name) VALUES($1)", [
        file,
      ]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const db = await createDatabase();
  try {
    await migrate(db);
  } finally {
    await db.end();
  }
}
