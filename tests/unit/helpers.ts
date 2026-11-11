import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db, resetDbForTests } from "@/domains/admin/db";
import { migrate } from "@/domains/admin/migrate";

export async function useTestDb() {
  const directory = mkdtempSync(join(tmpdir(), "am-admin-"));
  process.env.TURSO_DATABASE_URL = `file:${directory}/admin.db`;
  delete process.env.TURSO_AUTH_TOKEN;
  resetDbForTests();
  await migrate(db());
}
