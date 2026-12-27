import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Client } from "@libsql/client";

export async function migrate(
  client: Client,
  directory = join(process.cwd(), "migrations"),
) {
  await client.execute("PRAGMA foreign_keys = ON");
  await client.execute(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const applied = await client.execute("SELECT version FROM schema_migrations");
  const have = new Set(applied.rows.map((row) => String(row.version)));
  for (const file of files) {
    const version = file.slice(0, -".sql".length);
    if (have.has(version)) continue;
    const sql = readFileSync(join(directory, file), "utf8");
    await client.executeMultiple(sql);
    await client.execute({
      sql: "INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)",
      args: [version, new Date().toISOString()],
    });
  }
}
