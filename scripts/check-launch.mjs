import { existsSync } from "node:fs";

const url = process.env.NEXT_PUBLIC_SITE_URL || "https://amlabs.com";
const failures = [];
if (!/^https:\/\/[^/]+\.[^/]+\/?$/.test(url) || /example|localhost/.test(url))
  failures.push("Set a valid HTTPS production origin in NEXT_PUBLIC_SITE_URL.");
for (const file of [
  "public/favicon.svg",
  "public/favicon-32.png",
  "public/apple-touch-icon.png",
  "public/brand/logo-mark.svg",
  "public/brand/wordmark.svg",
  "public/brand/og-en.png",
  "public/brand/og-ar.png",
  "public/fonts/manrope-latin.woff2",
  "public/fonts/noto-sans-arabic.woff2",
]) {
  if (!existsSync(file)) failures.push(`Missing asset: ${file}`);
}
if (!existsSync(".next/BUILD_ID"))
  failures.push("Build before launch: .next/BUILD_ID is missing.");
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Launch configuration ready: ${url} · WhatsApp contact link`);
  console.log(
    "Project stories are intentionally marked as previews. Publish only client-approved content.",
  );
}
