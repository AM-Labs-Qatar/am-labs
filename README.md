# AM Labs

A complete English/Arabic website for a Qatar-based software studio. Next.js App Router, React, TypeScript, and plain CSS. Custom artwork and locally hosted fonts are included.

## Run and build

Requires Node.js 22+ and pnpm 11.19.0.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. English is at `/`; Arabic is at `/ar/`. The language switch preserves the current page.

```sh
pnpm build
pnpm check:launch
pnpm preview
```

`pnpm preview` serves the production build with `next start`, including the custom 404. `pnpm typecheck` is also available; the production build already checks types.

## Deploy to Vercel

1. Initialize Git in this folder, commit, and push to a new GitHub repository.
2. Import that repository into Vercel. Choose the Next.js preset and Node.js 22 or newer. Build with `pnpm build`.
3. Add `amlabs.com` as a custom domain and follow Vercel’s DNS instructions.

The default domain is **https://amlabs.com**; override it with `NEXT_PUBLIC_SITE_URL` (see `.env.example`). All contact goes through a WhatsApp link (`site.whatsapp` in `src/domains/marketing/content/site.ts`); the number itself is not displayed on the site. Rebuild after changes. The public pages do not need a database or a third-party form service. Page views are recorded with Vercel Web Analytics. This project has not been published.

## Admin desk

`/admin/` is a password-gated desk for client records. It uses Turso and is not part of the public site. Setup, the migration, and the agent API are in [docs/admin-api.md](docs/admin-api.md).

## Edit content

- `src/domains/marketing/content/site.ts`: all bilingual copy, services, and contact settings.
- `src/domains/marketing/content/projects.ts`: client records with translated summaries, briefs, solutions, outcomes, images, and testimonials. Image entries require `src`, translated `alt`, and their original pixel `width` and `height`.
- `src/app/globals.css`: design tokens, shared styling, responsive layouts, and RTL rules.
- `public/brand/`: logo mark, outlined wordmark, and bilingual social images.

Client pages use the real marks and screens copied from each client's project folder. Testimonials render only when a quote exists in both languages and `approved` is true. Outcomes stay unpublished until a result is verified. See [the content handoff](docs/content-checklist.md).

## Contact behavior

The form opens WhatsApp (wa.me) with the visitor’s message prefilled. The visitor reviews and sends it. It does not submit or store messages. The WhatsApp number is shown as a direct link, including without JavaScript.

## Design and verification

See the [locked design system](docs/design-system.md), [verification notes](docs/verification.md), [desktop preview](docs/preview-desktop.jpg), and [Arabic phone preview](docs/preview-arabic-mobile.jpg). Font licenses are in `public/fonts/`.

The site is a Next.js server build. Pages are still prerendered at build time. The bilingual 404 uses Next.js’s experimental `globalNotFound` option; review that option when upgrading the framework.
