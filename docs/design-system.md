# AM Labs design system

## Intent

A small, approachable software studio with the care of a product company. Give owners space to understand, see evidence, and start a conversation. Use plain language. Sentence case only, except established brand names. Never use em dashes, inflated claims, fictional testimonials, stock photography, or invented project outcomes.

## Color

- Paper: #FAF9F6. Main canvas, warm and quiet.
- Limestone: #F0EEE9. Secondary surfaces.
- White: #FFFFFF. Small inset surfaces only.
- Ink: #292925. Primary text.
- Muted ink: #65645F. Supporting text.
- Line: #DDDAD3. Dividers and boundaries.
- Mulberry: #753C50. The sole chromatic accent, inspired by Qatar's maroon identity. Links, active controls, key illustrations.
- Pale mulberry: #F1E6EA. Tinted accent surface.
  Artwork-only material tones: stone #E7E0DE, sand #E9E5DC, clay #EAE2E5, fold #AD8493, watermark #E2CCD4. These extend the neutral paper material and must not be introduced as additional UI accents. Hover accent #603042 is the darker interaction state. SVG paper folds use tonal highlights and edges to explain depth.

All meaningful text must meet WCAG AA. Accent never carries information alone. No gradients or dark hero sections.

## Typography

Self-hosted variable Manrope for English, paired with Noto Sans Arabic for complete Arabic text. Both are SIL Open Font License fonts; include licenses. Body 400, navigational labels 500, headings 550. Main wordmark 600. System fallbacks remain usable during font loading. Use font-display: swap.
Sizes: 12, 14, 16, 18, 22, 28, 40, 56, 76 px. Fluid headings interpolate across these endpoints. English display line height 1.08; Arabic display 1.45. Body line height 1.7; Arabic 1.95. Display tracking -0.055em in English, normal in Arabic. Apply text-wrap: pretty globally. Limit prose to 62 characters; hero text 17 characters per line. Never uppercase headings.

## Space and layout

4 px base. Spacing tokens: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Max content width 1200 px, 24 px mobile gutters, 48 px desktop. Section padding 64 px mobile and 112 px desktop. Use whitespace and thin rules to group content. Breakpoints at 640, 900, 1200 px. Logical CSS properties define layout for both text directions.

## Shape and elevation

Radii: 8 px controls, 16 px cards, 24 px large artwork, 999 px badges and pills. No default card shadows. A single subtle shadow is allowed on a raised paper fold or device mockup where depth explains the material. Never animate shadows. No backdrop blur.

## Iconography and identity

Custom 24 px SVG icons, 1.5 px stroke, rounded ends and joins. A folded sheet suggests an A and a paper plane: ideas taking shape. The wordmark is always AM Labs. Published work uses the client's real marks and screens from their project folders. Do not redraw a logo, invent a screenshot, or present a placeholder as delivered work. Names stay as the client writes them.

## Components

Shell (header, navigation, language switch, footer), Section heading, Button/link (primary, secondary, text), Tag, Service row, Project card, Process journey, FAQ disclosure, Contact brief form. All variants consume shared tokens. One primary action per region. No ornamental component variants.

## Motion and interaction

160 ms controls, 320 ms transitions; easing cubic-bezier(.2,.7,.2,1). Hover moves arrows 3 px and subtly changes color. The homepage is one pinned camera move: the paper plane lifts out of its original drawing as the backing sheet moves aside, client marks arrive from depth, then the process steps come forward one at a time. The same plane follows a dotted curve around the content, gently turning with the route. A short dotted wake fades out behind the plane throughout the journey; completed laps and future guides are never left on screen. It settles just above the services heading and then scrolls away with that section. Reverse scrolling retraces the journey. The flight shares the camera’s smoothed scroll clock, with no autonomous loop or extra animation dependency. Route geometry is measured only on layout changes; each frame updates cached SVG transforms, trail reveal, and opacity. Arabic mirrors the route. The flight and cards share reserved outer margins, with a clearly visible plane sized for each screen. Bounded curves keep the trail outside the card area; the entire trail continuously erases as the plane advances. The route hugs the measured client-card area. Mobile hero artwork fits above a separate caption area. Mobile draws the short wake as direct SVG path segments to avoid mask repaint issues; desktop retains its masked trail. The route scrolls away with the outgoing scene during landing. Text stays readable and screen-aligned once a chapter settles. No cursor followers, looping decoration, or motion that hides essential text. Narrow screens run the same move with the copy stacked above the drawing and the client marks in a two-column grid. Reduced motion, and screens too short to fit the pinned hero (such as a phone in landscape), use the still, vertical layout. Use transforms and opacity for motion; the flight also reveals a single SVG stroke with dash offset. Fine pointers alone receive overscroll-behavior: none.

## Accessibility and localization

Native landmarks, one h1, skip link, visible keyboard focus, 44 px minimum touch targets, expanded-state menu, native FAQ disclosures. Fully rendered English and Arabic pages with correct html lang and dir, mirrored directional icons, same-page language links. Respect reduced motion. Content and navigation work without JavaScript; enhanced contact briefing requires JavaScript and has a visible WhatsApp link fallback.

## Evidence and content integrity

Only supplied client names are published. Case-study fields are structured placeholders until the founder supplies approved details. Testimonial slots remain unpublished until populated with consented quotes and attribution. Do not invent roles, results, dates, team size, phone numbers, addresses, or contact information. Contact details and canonical domain are centrally configured. Missing production contact and domain must fail the explicit launch readiness check.
