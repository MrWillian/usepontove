// @vitest-environment node
import { execFile } from "node:child_process";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPT = path.join(process.cwd(), "scripts/supabase-keepalive.sh");
const WORKFLOW = path.join(process.cwd(), ".github/workflows/supabase-keepalive.yml");
const KEY = "test-publishable-key";

type Seen = { path: string; apikey: string | undefined };

// execFile (async) instead of spawnSync: the test's HTTP server runs in this
// process, so a blocking child call would stop it from answering.
function runScript(env: Record<string, string | undefined>) {
  return new Promise<{ code: number; stderr: string }>((resolve) => {
    execFile("bash", [SCRIPT], { env: { ...process.env, ...env } }, (error, _stdout, stderr) => {
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, stderr });
    });
  });
}

describe("keepalive script", () => {
  let server: Server;
  let baseUrl: string;
  let status: number;
  let seen: Seen[];

  beforeEach(async () => {
    status = 200;
    seen = [];
    server = createServer((req: IncomingMessage, res: ServerResponse) => {
      seen.push({ path: req.url ?? "", apikey: req.headers["apikey"] as string | undefined });
      res.writeHead(status, { "content-type": "application/json" });
      res.end("[]");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("exits 0 and sends the key when Supabase answers", async () => {
    const result = await runScript({ SUPABASE_URL: baseUrl, SUPABASE_PUBLISHABLE_KEY: KEY });
    expect(result.code).toBe(0);
    expect(seen).toHaveLength(1);
    expect(seen[0].path).toBe("/rest/v1/pecas?select=id&limit=1");
    expect(seen[0].apikey).toBe(KEY);
  });

  it("fails on an error answer or an unreachable URL", async () => {
    status = 500;
    const serverError = await runScript({ SUPABASE_URL: baseUrl, SUPABASE_PUBLISHABLE_KEY: KEY });
    expect(serverError.code).not.toBe(0);

    const closed = createServer();
    await new Promise<void>((resolve) => closed.listen(0, "127.0.0.1", resolve));
    const { port } = closed.address() as AddressInfo;
    await new Promise<void>((resolve) => closed.close(() => resolve()));
    const unreachable = await runScript({
      SUPABASE_URL: `http://127.0.0.1:${port}`,
      SUPABASE_PUBLISHABLE_KEY: KEY,
    });
    expect(unreachable.code).not.toBe(0);
  });

  it("fails with a message when a variable is missing", async () => {
    const missingUrl = await runScript({ SUPABASE_URL: undefined, SUPABASE_PUBLISHABLE_KEY: KEY });
    expect(missingUrl.code).not.toBe(0);
    expect(missingUrl.stderr).toContain("SUPABASE_URL");
    const missingKey = await runScript({ SUPABASE_URL: baseUrl, SUPABASE_PUBLISHABLE_KEY: undefined });
    expect(missingKey.code).not.toBe(0);
    expect(missingKey.stderr).toContain("SUPABASE_PUBLISHABLE_KEY");
    expect(seen).toHaveLength(0);
  });
});

describe("keepalive workflow", () => {
  it("runs every 3 days with both secrets", () => {
    const yml = readFileSync(WORKFLOW, "utf8");
    expect(yml).toContain('- cron: "0 12 */3 * *"');
    expect(yml).toContain("workflow_dispatch:");
    expect(yml).toContain("run: bash scripts/supabase-keepalive.sh");
    expect(yml).toContain("SUPABASE_URL: ${{ secrets.SUPABASE_URL }}");
    expect(yml).toContain("SUPABASE_PUBLISHABLE_KEY: ${{ secrets.SUPABASE_PUBLISHABLE_KEY }}");
  });
});
