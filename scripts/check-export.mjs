import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const routes = [
  "",
  "services",
  "work",
  "about",
  "contact",
  "privacy",
  "work/icacon-2026",
  "work/sushinaa",
  "work/giggles-lab",
];
const port = Number(process.env.CHECK_PORT || 4173);
const origin = `http://127.0.0.1:${port}`;

if (!existsSync(".next/BUILD_ID")) {
  console.error("Run pnpm build before checking pages.");
  process.exit(1);
}

const server = spawn(
  "pnpm",
  ["exec", "next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let logs = "";
const stop = () => {
  if (!server.killed) server.kill("SIGTERM");
};
server.stdout.on("data", (chunk) => {
  logs += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  logs += chunk.toString();
});
process.on("exit", stop);

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (server.exitCode != null) {
      throw new Error(`next start exited early.\n${logs}`);
    }
    try {
      const response = await fetch(`${origin}/`);
      if (response.ok || response.status === 308) return;
    } catch {
      // The server is still binding the port.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Timed out waiting for ${origin}.\n${logs}`);
}

const failures = [];
let linksChecked = 0;

try {
  await waitForServer();
  const seen = new Set();
  for (const locale of ["en", "ar"]) {
    for (const route of routes) {
      const path = `${locale === "ar" ? "/ar" : ""}/${route ? `${route}/` : ""}`;
      const response = await fetch(`${origin}${path}`);
      if (!response.ok) {
        failures.push(`Missing page: ${path} (${response.status})`);
        continue;
      }
      const html = await response.text();
      const expectedDirection = locale === "ar" ? "rtl" : "ltr";
      if (!html.includes(`lang="${locale}" dir="${expectedDirection}"`))
        failures.push(`Wrong language or direction: ${path}`);
      if ((html.match(/<h1(?:\s|>)/g) || []).length !== 1)
        failures.push(`Expected one h1: ${path}`);
      for (const expected of [
        "<title>",
        'name="description"',
        'rel="canonical"',
        'hrefLang="en"',
        'hrefLang="ar"',
        'property="og:image"',
        'name="twitter:card"',
      ]) {
        if (!html.includes(expected))
          failures.push(`Missing ${expected}: ${path}`);
      }
      for (const match of html.matchAll(
        /(?:href|src)="([^"#]+)(?:#[^"]*)?"/g,
      )) {
        const url = match[1].split("?")[0];
        if (!url.startsWith("/") || url.startsWith("//") || seen.has(url))
          continue;
        seen.add(url);
        const target = await fetch(`${origin}${url}`, { method: "HEAD" });
        if (target.status === 405) {
          const get = await fetch(`${origin}${url}`);
          if (!get.ok) failures.push(`Broken local link in ${path}: ${url}`);
        } else if (!target.ok && target.status !== 308) {
          failures.push(`Broken local link in ${path}: ${url}`);
        }
        linksChecked++;
      }
      if (html.includes("—")) failures.push(`Forbidden em dash: ${path}`);
    }
  }

  const unknown = await fetch(`${origin}/work/not-a-real-project/`);
  if (unknown.status !== 404)
    failures.push(
      `Unknown project slug should 404, got ${unknown.status}.`,
    );
  const bare = await fetch(`${origin}/about`, { redirect: "manual" });
  if (![308, 301].includes(bare.status))
    failures.push(`Expected /about to keep the trailing slash, got ${bare.status}.`);

  const sitemap = await fetch(`${origin}/sitemap.xml`);
  const robots = await fetch(`${origin}/robots.txt`);
  if (!sitemap.ok) failures.push("sitemap.xml did not render.");
  if (!robots.ok) failures.push("robots.txt did not render.");
} catch (error) {
  failures.push(error instanceof Error ? error.message : String(error));
} finally {
  stop();
}

if (failures.length) {
  console.error([...new Set(failures)].join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Verified 18 localized pages and ${linksChecked} local links/assets, plus headings and SEO metadata.`,
  );
}
