# AM Labs

A complete English/Arabic website for a Qatar-based software studio. Next.js App Router, React, TypeScript, plain CSS, and a static export. Custom artwork and locally hosted fonts are included.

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

The production site is generated in `out/`. The local preview includes the custom 404 handler. `pnpm typecheck` is also available; the production build already checks types.

## Deploy to Vercel

1. Initialize Git in this folder, commit, and push to a new GitHub repository.
2. Import that repository into Vercel. Choose the Next.js preset and Node.js 22 or newer. Build with `pnpm build`; the static export is `out/`.
3. Add `amlabs.com` as a custom domain and follow Vercel’s DNS instructions.

The default domain is **https://amlabs.com**; override it with `NEXT_PUBLIC_SITE_URL` (see `.env.example`). All contact goes through a WhatsApp link (`site.whatsapp` in `src/content/site.ts`); the number itself is not displayed on the site. Rebuild after changes. No server, database, or third-party form service is needed. Page views are recorded with Vercel Web Analytics. This project has not been published.

## Edit content

- `src/content/site.ts`: all bilingual copy, services, and contact settings.
- `src/content/projects.ts`: client records with translated summaries, briefs, solutions, outcomes, images, and testimonials. Image entries require `src`, translated `alt`, and their original pixel `width` and `height`.
- `src/app/globals.css`: design tokens, shared styling, responsive layouts, and RTL rules.
- `public/brand/`: logo mark, outlined wordmark, and bilingual social images.

Client pages use the real marks and screens copied from each client's project folder. Testimonials render only when a quote exists in both languages and `approved` is true. Outcomes stay unpublished until a result is verified. See [the content handoff](docs/content-checklist.md).

## Contact behavior

The form opens WhatsApp (wa.me) with the visitor’s message prefilled. The visitor reviews and sends it. It does not submit or store messages. The WhatsApp number is shown as a direct link, including without JavaScript.

## Design and verification

See the [locked design system](docs/design-system.md), [verification notes](docs/verification.md), [desktop preview](docs/preview-desktop.jpg), and [Arabic phone preview](docs/preview-arabic-mobile.jpg). Font licenses are in `public/fonts/`.

Static export follows the [Next.js documentation](https://nextjs.org/docs/app/guides/static-exports). The bilingual 404 uses Next.js’s experimental `globalNotFound` option; review that option when upgrading the framework.
