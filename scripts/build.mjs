import { cp, mkdir } from "node:fs/promises";

const output = new URL("../dist/", import.meta.url);
await mkdir(output, { recursive: true });
for (const name of ["public", "server", "migrations", "package.json", "package-lock.json"]) {
  await cp(new URL("../" + name, import.meta.url), new URL(name, output), { recursive: true });
}
console.log("Built dist/ with the Node server, browser assets and SQL migrations.");
