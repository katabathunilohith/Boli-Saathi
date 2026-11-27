import { appServer } from "./http.mjs";
import { createDatabase, migrate } from "./db.mjs";
import { pathToFileURL } from "node:url";

export async function start(env = process.env) {
  const db = env.DATABASE_URL?.trim() ? await createDatabase(env.DATABASE_URL) : null;
  let server;
  try {
    if (db) {
      const direct = env.DATABASE_URL_UNPOOLED?.trim();
      const migrationPool = direct ? await createDatabase(direct) : db;
      try {
        await migrate(migrationPool);
      } finally {
        if (migrationPool !== db) await migrationPool.end();
      }
    }
    server = appServer(db, env);
    await new Promise((done, fail) =>
      server
        .once("error", fail)
        .listen(Number(env.PORT || 3000), env.HOST || "0.0.0.0", done),
    );
  } catch (error) {
    await db?.end();
    throw error;
  }
  console.log(
    "Boli Saathi ready at http://" +
      (env.HOST || "localhost") +
      ":" +
      server.address().port +
      (db ? " (PostgreSQL connected)" : " (guest mode)"),
  );
  return async () => {
    await new Promise((done) => server.close(done));
    await db?.end();
  };
}

export async function serve(env = process.env) {
  const close = await start(env);
  function stop() {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    return close();
  }
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, stop);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await serve();
}
