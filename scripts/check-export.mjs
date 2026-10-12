import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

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
const failures = [];
let linksChecked = 0;
for (const locale of ["en", "ar"]) {
  for (const route of routes) {
    const path = `${locale === "ar" ? "ar/" : ""}${route ? `${route}/` : ""}`;
    const file = join("out", path, "index.html");
    if (!existsSync(file)) {
      failures.push(`Missing page: ${path}`);
      continue;
    }
    const html = readFileSync(file, "utf8");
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
    for (const match of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      const url = match[1].split("?")[0];
      if (!url.startsWith("/") || url.startsWith("//")) continue;
      const target = join("out", decodeURIComponent(url));
      const present =
        existsSync(target) &&
        (statSync(target).isFile() || existsSync(join(target, "index.html")));
      if (!present) failures.push(`Broken local link in ${path}: ${url}`);
      linksChecked++;
    }
    if (html.includes("—")) failures.push(`Forbidden em dash: ${path}`);
  }
}
if (failures.length) {
  console.error([...new Set(failures)].join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Verified 18 localized pages and ${linksChecked} local links/assets, plus headings and SEO metadata.`,
  );
