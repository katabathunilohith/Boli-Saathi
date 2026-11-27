import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";

for (const dir of ["server", "public", "scripts", "test", "e2e"]) {
  const files = await readdir(dir, { recursive: true });
  for (const file of files.filter((name) => /\.[cm]?js$/.test(name))) {
    const result = spawnSync(process.execPath, ["--check", dir + "/" + file], {
      stdio: "inherit",
    });
    if (result.status !== 0) process.exit(1);
  }
}
