# Verification

Verified locally on 11 October 2026.

- Production build and TypeScript compilation passed.
- All 18 localized content pages have one h1, correct document language/direction, page metadata, canonicals, and language alternates.
- Export validation passed for 572 local links and asset references.
- All 18 pages were checked at 390 px wide with no horizontal page overflow. Representative home, services, contact, and project pages also passed at 320 px.
- English desktop, English mobile, Arabic mobile, and Arabic contact layouts were visually reviewed.
- Mobile menu opens, moves focus to the first link, closes with Escape, and returns focus to its button.
- A case-study language switch reached the matching case study in the other language.
- English contact fields produced the expected readable email draft. No email was sent. Actual delivery depends on the visitor's email application and the destination mailbox.
- FAQ disclosure opens and exposes its answer.
- Scroll-linked paper-plane movement was observed. Reduced-motion handling is implemented in both JavaScript and CSS, and reviewed in source.
- Custom bilingual 404 renders for an unknown URL in the included static preview.
- No browser console warnings or errors appeared during the initial home-page review. The expected unknown-URL 404 is a separate test.
- Both social images were visually inspected and corrected before the final build.

Production DNS, mailbox delivery, social-platform caching, and real-user Core Web Vitals cannot be established from a local build. Check these after Vercel deployment. No Lighthouse or field-performance score is claimed.
