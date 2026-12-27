import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { migrate } from "../../src/domains/admin/migrate.ts";
import { hashPassword } from "../../src/domains/admin/auth/password.ts";

export default async function globalSetup() {
  const directory = path.join(process.cwd(), "tests/.data");
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  mkdirSync(path.join(process.cwd(), "docs/admin"), { recursive: true });
  const databaseUrl = `file:${directory}/admin.db`;
  const password = "correct horse battery";
  writeFileSync(
    path.join(directory, "e2e-env.json"),
    JSON.stringify({
      TURSO_DATABASE_URL: databaseUrl,
      TURSO_AUTH_TOKEN: "",
      ADMIN_PASSWORD_HASH: await hashPassword(password),
      ADMIN_SESSION_SECRET: "e2e-session-secret-that-is-long-enough",
      ADMIN_API_KEY: "e2e-admin-api-key",
      E2E_PASSWORD: password,
    }),
  );
  const client = createClient({
    url: databaseUrl,
    intMode: "number",
    concurrency: 1,
  });
  await migrate(client);
  client.close();
}
