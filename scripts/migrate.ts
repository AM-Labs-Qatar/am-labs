import { createClient } from "@libsql/client";
import { migrate } from "../src/domains/admin/migrate.ts";

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("Set TURSO_DATABASE_URL before running the migration.");
  process.exit(1);
}
const client = createClient({
  url,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  intMode: "number",
});
try {
  await migrate(client);
  console.log("Migrations are up to date.");
} finally {
  client.close();
}
