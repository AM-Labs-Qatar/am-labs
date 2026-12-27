import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const moves = [
  ["src/content/site.ts", "src/domains/marketing/content/site.ts"],
  ["src/content/projects.ts", "src/domains/marketing/content/projects.ts"],
  ["src/content/metadata.ts", "src/domains/marketing/content/metadata.ts"],
  ["src/content/intake.ts", "src/domains/intake/intake.ts"],
  ["src/components/site.tsx", "src/domains/marketing/ui/site.tsx"],
  [
    "src/components/home-studio.tsx",
    "src/domains/marketing/ui/home-studio.tsx",
  ],
  ["src/components/navigation.tsx", "src/domains/marketing/ui/navigation.tsx"],
  ["src/components/journey.tsx", "src/domains/marketing/ui/journey.tsx"],
  [
    "src/components/illustrations.tsx",
    "src/domains/marketing/ui/illustrations.tsx",
  ],
  ["src/components/icons.tsx", "src/domains/marketing/ui/icons.tsx"],
  [
    "src/components/paper-flight.tsx",
    "src/domains/marketing/ui/paper-flight.tsx",
  ],
  ["src/components/intake", "src/domains/intake/ui"],
  ["src/server/intake/submit.ts", "src/domains/intake/submit.ts"],
  ["src/server/intake/telegram.ts", "src/domains/intake/telegram.ts"],
  ["src/server/intake/validate.ts", "src/domains/intake/validate.ts"],
  ["src/server/admin/model.ts", "src/domains/admin/model.ts"],
  ["src/server/admin/validate.ts", "src/domains/admin/validate.ts"],
  ["src/server/admin/repository.ts", "src/domains/admin/repository.ts"],
  ["src/server/admin/overview.ts", "src/domains/admin/overview.ts"],
  ["src/server/admin/format.ts", "src/domains/admin/format.ts"],
  ["src/server/admin/load.ts", "src/domains/admin/load.ts"],
  ["src/server/admin/db.ts", "src/domains/admin/db.ts"],
  ["src/server/admin/migrate.ts", "src/domains/admin/migrate.ts"],
  ["src/server/admin/http.ts", "src/domains/admin/http.ts"],
  ["src/server/admin/rate-limit.ts", "src/domains/admin/rate-limit.ts"],
  ["src/server/admin/session.ts", "src/domains/admin/auth/session.ts"],
  ["src/server/admin/password.ts", "src/domains/admin/auth/password.ts"],
  ["src/server/admin/guard.ts", "src/domains/admin/auth/guard.ts"],
  ["src/components/admin", "src/domains/admin/ui"],
  ["src/lib/utils.ts", "src/shared/lib/utils.ts"],
  ["src/components/ui/button.tsx", "src/shared/ui/button.tsx"],
  ["src/components/ui/card.tsx", "src/shared/ui/card.tsx"],
  ["src/components/ui/input.tsx", "src/shared/ui/input.tsx"],
  ["src/components/ui/label.tsx", "src/shared/ui/label.tsx"],
  ["src/components/ui/textarea.tsx", "src/shared/ui/textarea.tsx"],
  ["src/components/ui/select.tsx", "src/shared/ui/select.tsx"],
  ["src/components/ui/badge.tsx", "src/shared/ui/badge.tsx"],
  ["src/components/ui/sheet.tsx", "src/shared/ui/sheet.tsx"],
  ["src/components/ui/sonner.tsx", "src/shared/ui/sonner.tsx"],
];

const replacements = [
  ["@/server/admin/session", "@/domains/admin/auth/session"],
  ["@/server/admin/password", "@/domains/admin/auth/password"],
  ["@/server/admin/guard", "@/domains/admin/auth/guard"],
  ["@/server/admin/", "@/domains/admin/"],
  ["@/server/intake/", "@/domains/intake/"],
  ["@/content/intake", "@/domains/intake/intake"],
  ["@/content/", "@/domains/marketing/content/"],
  ["@/components/admin/", "@/domains/admin/ui/"],
  ["@/components/intake", "@/domains/intake/ui"],
  ["@/components/home-studio", "@/domains/marketing/ui/home-studio"],
  ["@/components/navigation", "@/domains/marketing/ui/navigation"],
  ["@/components/illustrations", "@/domains/marketing/ui/illustrations"],
  ["@/components/paper-flight", "@/domains/marketing/ui/paper-flight"],
  ["@/components/journey", "@/domains/marketing/ui/journey"],
  ["@/components/icons", "@/domains/marketing/ui/icons"],
  ["@/components/site", "@/domains/marketing/ui/site"],
  ["@/components/ui/button", "@/shared/ui/button"],
  ["@/components/ui/card", "@/shared/ui/card"],
  ["@/components/ui/input", "@/shared/ui/input"],
  ["@/components/ui/label", "@/shared/ui/label"],
  ["@/components/ui/textarea", "@/shared/ui/textarea"],
  ["@/components/ui/select", "@/shared/ui/select"],
  ["@/components/ui/badge", "@/shared/ui/badge"],
  ["@/components/ui/sheet", "@/shared/ui/sheet"],
  ["@/components/ui/sonner", "@/shared/ui/sonner"],
  ["@/lib/utils", "@/shared/lib/utils"],
  ["src/server/admin/session", "src/domains/admin/auth/session"],
  ["src/server/admin/password", "src/domains/admin/auth/password"],
  ["src/server/admin/guard", "src/domains/admin/auth/guard"],
  ["src/server/admin/", "src/domains/admin/"],
  ["src/server/intake/", "src/domains/intake/"],
  ["src/content/intake", "src/domains/intake/intake"],
  ["src/content/", "src/domains/marketing/content/"],
  ["src/components/admin/", "src/domains/admin/ui/"],
  ["src/components/site.tsx", "src/domains/marketing/ui/site.tsx"],
  ["src/lib/utils", "src/shared/lib/utils"],
];

const skipDirs = new Set(["node_modules", ".next", ".git", "out"]);
const textExt = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".md",
  ".json",
  ".css",
]);

function gitMv(from, to) {
  const src = path.join(root, from);
  const dest = path.join(root, to);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    execFileSync("git", ["mv", from, to], { cwd: root, stdio: "inherit" });
    return "moved";
  }
  if (fs.existsSync(dest)) return "already";
  if (
    from === "src/content/intake.ts" &&
    fs.existsSync(path.join(root, "src/domains/intake/copy.ts"))
  ) {
    return "already";
  }
  throw new Error(`missing both ${from} and ${to}`);
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (textExt.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

function rewrite(file) {
  if (file.endsWith(`${path.sep}scripts${path.sep}move-to-domains.mjs`))
    return false;
  const original = fs.readFileSync(file, "utf8");
  let next = original;
  for (const [from, to] of replacements) next = next.split(from).join(to);
  if (file.endsWith(`${path.sep}components.json`)) {
    next = next.replace('"ui": "@/components/ui"', '"ui": "@/shared/ui"');
    next = next.replace('"lib": "@/lib"', '"lib": "@/shared/lib"');
  }
  if (
    file.endsWith(`${path.sep}site.tsx`) &&
    file.includes(`${path.sep}marketing${path.sep}ui${path.sep}`)
  ) {
    next = next.replace('from "./intake"', 'from "@/domains/intake/ui"');
  }
  if (file.endsWith(`${path.sep}auth${path.sep}guard.ts`)) {
    next = next.replace('from "./http"', 'from "../http"');
    next = next.replace('from "./rate-limit"', 'from "../rate-limit"');
  }
  if (next === original) return false;
  fs.writeFileSync(file, next);
  return true;
}

const self = path.join(root, "scripts/move-to-domains.mjs");
let moved = 0;
let already = 0;
for (const [from, to] of moves) {
  const result = gitMv(from, to);
  if (result === "moved") moved += 1;
  else already += 1;
}

let rewritten = 0;
for (const file of walk(root)) {
  if (file === self) continue;
  if (rewrite(file)) rewritten += 1;
}

const leftovers = [];
const forbidden = [
  "@/server/",
  "@/content/",
  "@/components/admin",
  "@/components/intake",
  "@/components/site",
  "@/components/icons",
  "@/components/home-studio",
  "@/components/navigation",
  "@/components/journey",
  "@/components/illustrations",
  "@/components/paper-flight",
  "@/components/ui/button",
  "@/components/ui/card",
  "@/components/ui/input",
  "@/components/ui/label",
  "@/components/ui/textarea",
  "@/components/ui/select",
  "@/components/ui/badge",
  "@/components/ui/sheet",
  "@/components/ui/sonner",
  "@/lib/utils",
  "src/server/",
  "src/content/",
  'from "./intake"',
];
for (const file of walk(root)) {
  if (file === self) continue;
  const text = fs.readFileSync(file, "utf8");
  for (const needle of forbidden) {
    if (text.includes(needle))
      leftovers.push(`${path.relative(root, file)} :: ${needle}`);
  }
}

console.log(
  `moved ${moved}, already ${already}, rewritten ${rewritten}, leftovers ${leftovers.length}`,
);
if (leftovers.length) {
  console.error(leftovers.join("\n"));
  process.exit(1);
}
