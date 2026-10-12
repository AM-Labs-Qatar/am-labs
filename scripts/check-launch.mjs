import { existsSync, readFileSync } from "node:fs";
const url = process.env.NEXT_PUBLIC_SITE_URL || "https://amlabs.com";
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@amlabs.com";
const failures = [];
if (!/^https:\/\/[^/]+\.[^/]+\/?$/.test(url) || /example|localhost/.test(url))
  failures.push("Set a valid HTTPS production origin in NEXT_PUBLIC_SITE_URL.");
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.includes("example."))
  failures.push("Set a real contact email in NEXT_PUBLIC_CONTACT_EMAIL.");
if (
  process.env.NEXT_PUBLIC_WHATSAPP &&
  !/^[1-9]\d{6,14}$/.test(process.env.NEXT_PUBLIC_WHATSAPP)
)
  failures.push("WhatsApp must contain international digits only.");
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
for (const path of [
  "index.html",
  "ar/index.html",
  "contact/index.html",
  "ar/contact/index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
]) {
  if (!existsSync(`out/${path}`))
    failures.push(`Build before launch: out/${path} is missing.`);
}
if (existsSync("out/ar/index.html")) {
  const html = readFileSync("out/ar/index.html", "utf8");
  if (!/<html[^>]+lang="ar"[^>]+dir="rtl"/.test(html))
    failures.push("Arabic document language/direction is incorrect.");
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Launch configuration ready: ${url} · ${email}`);
  console.log(
    "Project stories are intentionally marked as previews. Publish only client-approved content.",
  );
}
