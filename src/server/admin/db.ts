import { createClient, type Client, type InValue, type Row } from "@libsql/client";

let singleton: Client | undefined;
let ready: Promise<void> | undefined;

export function resetDbForTests() {
  singleton?.close();
  singleton = undefined;
  ready = undefined;
}

export function db(): Client {
  if (!singleton) {
    const url = process.env.TURSO_DATABASE_URL;
    if (!url) throw new Error("TURSO_DATABASE_URL is not set.");
    const authToken = process.env.TURSO_AUTH_TOKEN;
    const local = url.startsWith("file:") || url === ":memory:";
    singleton = createClient({
      url,
      authToken: authToken || undefined,
      intMode: "number",
      concurrency: local ? 1 : undefined,
      timeout: local ? 5000 : undefined,
    });
    ready = singleton.execute("PRAGMA foreign_keys = ON").then(() => undefined);
  }
  return singleton;
}

export async function database(): Promise<Client> {
  const client = db();
  await ready;
  return client;
}

export function text(row: Row, key: string): string {
  const value = row[key];
  if (typeof value !== "string") throw new Error(`Expected text in ${key}.`);
  return value;
}

export function nullableText(row: Row, key: string): string | null {
  const value = row[key];
  if (value == null) return null;
  if (typeof value !== "string") throw new Error(`Expected text in ${key}.`);
  return value;
}

export function integer(row: Row, key: string): number {
  const value = row[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "bigint") return Number(value);
  if (value == null) return 0;
  throw new Error(`Expected integer in ${key}.`);
}

export type SqlValue = InValue;
