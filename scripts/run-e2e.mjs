import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";

const runtime = process.execPath;
const setupRunner = "node_modules/tsx/dist/cli.mjs";
const nextRunner = "node_modules/next/dist/bin/next";
const playwrightRunner = "node_modules/playwright/cli.js";
const env = { ...process.env, DATABASE_URL: `./data/e2e-${process.pid}-${Date.now()}.sqlite`, OLLAMA_MODEL: "" };

for (const file of [setupRunner, nextRunner, playwrightRunner]) {
  if (!existsSync(file)) {
    console.error(`Missing local runtime file: ${file}. Run npm install first.`);
    process.exit(1);
  }
}

function run(args) {
  const result = spawnSync(runtime, args, { stdio: "inherit", env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run([setupRunner, "scripts/db-setup.ts"]);
run([nextRunner, "build"]);

const port = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once("error", reject);
  probe.listen(0, "127.0.0.1", () => {
    const selected = probe.address().port;
    probe.close((error) => error ? reject(error) : resolve(selected));
  });
});
env.UPDRAFT_E2E_PORT = String(port);
const server = spawn(runtime, [nextRunner, "start", "--port", String(port)], { stdio: "inherit", env });
let testExitCode = 1;

try {
  const deadline = Date.now() + 90_000;
  let ready = false;
  while (Date.now() < deadline && !ready) {
    if (server.exitCode !== null) throw new Error(`Next.js exited early with code ${server.exitCode}.`);
    try {
      const response = await fetch(`http://localhost:${port}`);
      ready = response.ok;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  if (!ready) throw new Error(`The local production server did not become ready on port ${port}.`);

  const tests = spawnSync(runtime, [playwrightRunner, "test"], { stdio: "inherit", env });
  if (tests.error) throw tests.error;
  testExitCode = tests.status ?? 1;
} catch (error) {
  console.error(error);
  testExitCode = 1;
} finally {
  if (process.platform === "win32" && server.pid) {
    spawnSync("taskkill.exe", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  } else if (server.exitCode === null) {
    server.kill("SIGTERM");
  }
}

process.exit(testExitCode);
