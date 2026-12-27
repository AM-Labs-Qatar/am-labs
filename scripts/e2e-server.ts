import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import setup from "../tests/e2e/global-setup.ts";

await setup();
const extra = JSON.parse(
  readFileSync(new URL("../tests/.data/e2e-env.json", import.meta.url), "utf8"),
) as Record<string, string>;
delete extra.E2E_PASSWORD;

const child = spawn(
  "pnpm",
  ["exec", "next", "start", "--hostname", "127.0.0.1", "--port", "3100"],
  {
    stdio: "inherit",
    env: { ...process.env, ...extra },
  },
);
const stop = () => child.kill("SIGTERM");
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
child.on("exit", (code, signal) => {
  if (signal) process.exit(1);
  process.exit(code ?? 0);
});
