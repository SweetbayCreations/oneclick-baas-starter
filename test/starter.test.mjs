import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import test from "node:test";

const execute = promisify(execFile);
const demo = fileURLToPath(new URL("../src/demo.ts", import.meta.url));
const loader = import.meta.resolve("tsx");

test("starter check with isolated configuration and mock API", async (t) => {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push([req.method, req.url, req.headers.authorization]);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "authenticated", project_id: "local-fixture" }));
  });
  const dir = await mkdtemp(join(tmpdir(), "oneclick-starter-"));
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const env = { ...process.env };
  // Windows treats environment variable names case-insensitively.
  for (const key of Object.keys(env)) {
    if (["ONECLICK_API_KEY", "ONECLICK_API_URL", "TEST_EMAIL_TO", "NODE_OPTIONS"].includes(key.toUpperCase())) delete env[key];
  }
  // Always constrain the target to a mock, even if .env loading regresses.
  env.ONECLICK_API_URL = "http://127.0.0.1:" + server.address().port;
  const run = (extra = {}) => execute(process.execPath, ["--import", loader, demo], {
    cwd: dir, env: { ...env, ...extra }, timeout: 10_000,
  });
  const file = join(dir, ".env");
  const expected = (key) => [["GET", "/v1/project/ping", "Bearer " + key]];
  try {
    await t.test("loads .env and makes only an authenticated ping", async () => {
      await writeFile(file, "ONECLICK_API_KEY=pk_live_fixture_file\nTEST_EMAIL_TO=\n");
      const { stdout } = await run();
      assert.match(stdout, /authenticated/);
      assert.deepEqual(requests.splice(0), expected("pk_live_fixture_file"));
    });
    await t.test("shell key takes precedence", async () => {
      await run({ ONECLICK_API_KEY: "pk_live_fixture_override" });
      assert.deepEqual(requests.splice(0), expected("pk_live_fixture_override"));
    });
    await t.test("shell-only configuration works without .env", async () => {
      await rm(file);
      await run({ ONECLICK_API_KEY: "pk_live_fixture_shell" });
      assert.deepEqual(requests.splice(0), expected("pk_live_fixture_shell"));
    });
    await t.test("missing key fails before making an HTTP request", async () => {
      await assert.rejects(run(), (error) => {
        assert.equal(error.code, 1);
        assert.match(error.stderr, /Missing ONECLICK_API_KEY/);
        return true;
      });
      assert.deepEqual(requests, []);
    });
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  }
});
