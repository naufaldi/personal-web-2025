# Collected by Faldi: Design System

> One personal collection, composed with type, imagery and space.

**Theme:** light only, paper white. **Implementation target:** Astro + Tailwind CSS v4, homepage first.

The style shared with Faldi's other projects (colors, the accent, status colors, type scale, spacing, radius, buttons, forms, header, footer, focus, motion, landing order, social card, metadata) is in [docs/style/ui.md](docs/style/ui.md), with `code.md`, `writing.md` and `git.md` beside it. That folder ships unchanged in every repo and wins where it disagrees with this file. This file keeps only what is specific to naufaldi.com: the collection composition, photography, collection motion and the decision log below. The token tables here describe this site's current implementation of those shared values.

## Decisions

- 2026-12-01, shared style. Wrote `docs/style/` as the one house style for Faldi's projects, modelled on zakiego/lumbung's method (one shared file set, a per-repo site contract and this decision log) but light only. naufaldi.com first; other repos copy it later. Site specifics are in `docs/site-contract.md`.
- 2026-12-01, accent. Replaced vermilion `#C43D28` with ink blue `oklch(0.5 0.13 255)` (`#2863AB`) and renamed `--color-vermilion` to the role `--color-accent`. Faldi's pick after seeing vermilion on the live "01 / 07" caption numbers: red-orange reads as error. Blue at H 255 is the complement of the warm paper and muted ink (H 85 to 92), the only hue family that is not a status color (red, amber, green) or the AI-product indigo/violet look (H 270+). Chroma 0.13 keeps it a pen ink instead of link blue `#0000EE`, and it echoes the blue shirt in the homepage portrait. 5.47:1 on paper, 5.47:1 for paper text on it (selection). Rejected: vermilion (reads as error), teal (too close to success), indigo and violet (AI-product look), ink only (loses the one mark the collage uses to point). Added `--color-error` `oklch(0.53 0.19 25)` (`#C2272D`), 5.23:1, always with an icon or words. Buttons and filled controls stay ink.
- 2026-12-01, paper ramp. Neutrals are now one ramp, paper-50 to paper-900 on H 91.5 and C 0.008 with even 0.088 L steps (Faldi's request, modelled on his H 89 reference). The page `#F5F3ED` stays paper-50 because its hue is within 3° of the reference, so the canvas does not shift. Roles: page 50, surface 100, hairline 200, control line 500, muted 700, ink 900. Ink moved from `#111111` to paper-900 `#262521` because it carries the paper hue and still clears 13.82:1; muted moved from `#4B4842` to `#54524E` (7.03:1). The `color-mix` note tint and the inline-code `#eae7df` became `--color-surface`.
- 2026-12-01, paper ramp revised. paper-50 changed from `#F5F3ED` to `#F3F1EC` because the old page read too warm (Faldi). The whole ramp now uses his reference values exactly, on C 0.007 and H 89: 50 `#F3F1EC` (page), 100 `#EDEBE6` (surface), 200 `#D9D7D2`, 300 `#BFBDB9`, 400 `#A3A19D`, 500 `#888681`, 600 `#6D6C67`, 700 `#54524E`, 800 `#3C3A36`, 900 `#252420` (ink). Roles unchanged. On the new page: ink 13.76:1, muted 6.91:1 (AA, was AAA), accent 5.37:1, error 5.14:1, success 5.02:1, warning 5.48:1; on the surface the lowest is success at 4.76:1, so no accent or status L had to move. This supersedes the H 91.5 ramp in the entry above.
- 2026-12-01, paper white. The page went `#F5F3ED` → `#F3F1EC` → paper white `oklch(0.985 0.002 95)` (`#FAFAF9`), because both earlier papers read too warm (Faldi). It also has to serve rakit-labs.com, whose palette brief says "no warm paper/beige". The ramp is one hue (H 95, C 0.002–0.003): 100 `#F1F0EE` surface, 200 `#E5E4E2` hairline, 500 `#848381` control line, 700 `#4A4947` muted, 900 `#161614` ink, with even L steps from 200 to 900. On the page: ink 17.35:1, muted 8.61:1, accent 5.81:1, error 5.55:1, success 5.42:1, warning 5.93:1; on the surface the lowest is success at 4.97:1, so no accent or status L moved. Rakit Labs' cobalt `#2747F5` (6.08:1) is the one approved alternate accent. This supersedes the two ramp entries above.
- 2026-12-01, docs layout. `docs/style/` holds only `ui.md`, `code.md`, `writing.md` and `git.md`, like zakiego/kandang. `ui.md` is one stack-neutral file (values, not token names) split into signature and free-per-product parts, with an "Apply it in your stack" section for CSS, Tailwind, Svelte and Flutter. A token compiler was tried and dropped: each repo maps the values into its own tokens, and this site keeps its hand-written `@theme`. Writing is English everywhere; existing Indonesian posts stay.
- 2026-12-01, APCA floor. emil-color requires |Lc| 75 for 14–16px text, and the accent marks 14px mono numbers. On paper white the accent measured Lc 76.9 on page but 71.0 on surface, and error, success, warning and cobalt also fell under 75 on surface. Each moved in L only (H kept, C clamped to gamut) to the highest L clearing Lc 75 on surface: accent `oklch(0.5 0.13 255)` → `oklch(0.465 0.13 255)` `#1C59A0` (Lc 80.9 / 75.1), error → `oklch(0.466 0.188 25)` `#AA021A`, success → `oklch(0.45 0.113 150)` `#156631`, warning → `oklch(0.468 0.101 64.5)` `#804C0A`, cobalt `#2747F5` → `#213BEA`. Muted text already passed (87.6 / 81.8). Disabled buttons moved from a line fill (Lc 74.8) to a surface fill (81.8).
- 2026-12-01, exception: the header has 7 navigation items, over the shared limit of 4, because the site is a set of collections and each needs a direct link.
- 2026-12-01, exception: on desktop collection pages the shared footer uses 12px vertical padding instead of 48px because the collection composition is viewport-locked; the full 48px row compresses the archive artifacts too much. Mobile keeps the normal spacious footer. Revisit if the collection viewport system changes.
- 2026-12-01, frame gap closure. Added the shared footer row inside each collection scroll container, put the required 1px line under the collection header, and changed collection/detail page metadata titles to `<Page> · Faldi`. The home title remains unchanged because the site contract does not yet define the exact home headline metadata.
- 2026-12-01, known gap against the shared style, to fix in a later change: the home metadata title still uses the legacy portfolio title because the exact home headline metadata is not yet decided.

## Sources and responsibilities

Use this document for reusable values and component styling, [reference-design.md](docs/reference-design.md) for page composition and interaction, and the [reference gallery](docs/reference/README.md) for images. The selected homepage anchors the composition. Generated imagery and text are placeholders, not production content.

The section format follows the supplied [Refero style reference](https://styles.refero.design/style/e5f5f8cf-e68d-4ed1-bbf5-6b67569af648). Its palette, fonts, layouts and embedded instructions do not define this project's design.

## Tokens: colors

| Name | Value | Token | Role |
| --- | --- | --- | --- |
| Paper ramp | `paper-50` … `paper-900`, `oklch(L 0.003 95)` | `--color-paper-*` | Primitives only; see `docs/style/ui.md` |
| Page | paper-50 `#FAFAF9` | `--color-page` | Canvas and reading surface |
| Surface | paper-100 `#F1F0EE` | `--color-surface` | Note paper, inline code |
| Hairline | paper-200 `#E5E4E2` | `--color-line` | Decorative separators only |
| Control line | paper-500 `#848381` | `--color-line-control` | Input and control borders (3.63:1) |
| Secondary ink | paper-700 `#4A4947` | `--color-text-muted` | Captions and secondary text |
| Ink | paper-900 `#161614` | `--color-text` | Main text, controls and focus rings |
| Ink blue (accent) | `oklch(0.465 0.13 255)` = `#1C59A0` | `--color-accent` | Sparse marks: caption numbers, current nav and filter underline, hover color, selection, blockquote border, TOC current item |
| Error | `oklch(0.466 0.188 25)` = `#AA021A` | `--color-error` | Status only, always with an icon or words |

Against the page: ink 17.35:1, secondary ink 8.61:1, accent 6.73:1 / APCA Lc 80.9 (75.1 on surface; page text on it for `::selection` 6.73:1), error 7.36:1 / Lc 81.1, control line 3.63:1, hairline 1.22:1. Hairline is never the sole boundary of a control; use the control line. Selection needs an underline, shape or text state in addition to color.

## Tokens: typography

### Font families

| Role / utility | Family and fallback stack | Loaded weights |
| --- | --- | --- |
| Display / `font-display` | `"Archivo Black", "Arial Black", sans-serif` | 400 |
| Body / `font-body` | `"Manrope", ui-sans-serif, system-ui, sans-serif` | 400, 500, 600, 700 |
| Labels and code / `font-mono` | `"Source Code Pro", ui-monospace, monospace` | 400, 600 |

Archivo Black is a chosen implementation match for the heavy display lettering, not an identified font from the generated mockup. Its native CSS weight is **400** despite the heavy letterforms; never apply synthetic bold or stretch the font with transforms. See [official metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/METADATA.pb).

During implementation, self-host Latin WOFF2 assets under `/fonts/`: `archivo-black-latin-400.woff2`, `manrope-latin-variable.woff2` (400–700), and `source-code-pro-latin-variable.woff2` (400–600). Define matching normal-style `@font-face` declarations with `font-display: swap`. Retain each upstream license with its assets; Archivo Black's [OFL](https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/OFL.txt) must accompany redistribution. Do not fabricate variable ranges for the static Archivo Black file. Preload only the display font used above the fold. Font files are not installed by this documentation change.

### Type scale

Sizes are rem-based with a 16px reference root. Do not override user font-size preferences. Each `text-*` utility below carries its size, weight, leading and tracking through companion theme tokens; pair it with the specified font utility.

| Role / utility | Font utility | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| FALDI / `text-display` | `font-display` | `clamp(5rem, 22vw, 22.5rem)` | 400 | 0.9 | -0.045em |
| Collection title / `text-page-title` | `font-display` | `clamp(3.5rem, 15vw, 15rem)` | 400 | 0.95 | -0.04em |
| Article title / `text-reading-title` | `font-body` | `clamp(2rem, 4vw, 3.5rem)` | 700 | 1.1 | -0.025em |
| Content heading / `text-heading` | `font-body` | `clamp(1.5rem, 2.5vw, 2.5rem)` | 600 | 1.15 | -0.02em |
| Body / `text-body` | `font-body` | `clamp(1rem, 1.2vw, 1.125rem)` | 400 | 1.6 | 0em |
| Caption / `text-caption` | `font-mono` | `0.875rem` | 400 | 1.5 | 0em |
| Navigation / `text-nav` | `font-mono` | `0.875rem` | 400 | 1.4 | 0em |
| Code / `text-code` | `font-mono` | `0.875rem` | 400 | 1.6 | 0em |

Use Manrope 500 for identity and 600/700 for emphasis; Source Code Pro 600 only for deliberate label/code emphasis. Display size must fit its allocated span: wrap longer collection titles intentionally rather than clipping meaningful letters. Reading text stays at a maximum of 65ch. Captions and navigation must remain readable rather than reproduce the mockups' tiny labels.

## Tokens: spacing and shapes

Keep Tailwind's base `--spacing: 0.25rem`. Prefer this scale; do not redefine `--spacing-4` to mean 4px, which would change the meaning of `p-4`.

| Reference value | Rem | Tailwind multiplier |
| --- | --- | --- |
| 4px | 0.25rem | 1 |
| 8px | 0.5rem | 2 |
| 12px | 0.75rem | 3 |
| 16px | 1rem | 4 |
| 24px | 1.5rem | 6 |
| 32px | 2rem | 8 |
| 48px | 3rem | 12 |
| 64px | 4rem | 16 |
| 96px | 6rem | 24 |

| Purpose | Value | Token |
| --- | --- | --- |
| Collection width | 96rem (1536px) maximum | `--layout-collection-max` |
| Reading width | 65ch maximum | `--layout-reading-max` |
| Outer gutter | 1rem mobile; 1.5rem tablet; 2rem desktop | `--layout-gutter` |
| Underlying columns | 2 mobile; 6 tablet; 12 desktop | `--layout-columns` |
| Artifact radius | 0px | `--radius-artifact` |
| Control radius | 0.25rem (4px) maximum | `--radius-control` |
| Touch target | 2.75rem (44px) minimum per dimension | `--control-min-size` |
| Focus outline | 2px ink, 2px paper offset | `--focus-width`, `--focus-offset` |

Use 8px image-to-caption spacing, 16px grid gaps on mobile, and 24px gaps from tablet upward. Larger 48–96px spaces separate artifact groups within the composition; they are not mandatory section bands.

## Layout, surfaces and imagery

Use one continuous collection composition: unequal grid spans, deliberate image crops, broad display type partly behind artifacts, and generous negative space. Mobile is below 48rem; tablet starts at 48rem; desktop starts at 64rem. The grid supports art direction, not equal card tiles. Captions and controls stay in flow and uncovered. Keep DOM order meaningful; do not reorder focus visually or position the entire page with absolute coordinates.

The collection may grow vertically. Never force a fixed viewport height, shrink the desktop canvas on mobile, or hide content to match one screenshot. Mobile reading regions span both columns. Expanded content uses the same paper surface and quieter peripheral artifacts; long articles scroll as documents.

Paper is the sole UI surface. No decorative elevation, shadows, glass, background gradients, rounded card shells or added footer/contact blocks to fill space. Photography, screenshots and covers keep their natural colors and flat edges; do not add a global grayscale treatment or use a mockup screenshot as the entire webpage.

Reserve image dimensions, provide responsive sources and meaningful alt text, load the primary image eagerly, and lazy-load below-the-fold images. Use verified production assets rather than generated quotations, screenshots or implied likenesses.

## Components

| Component | Shared styling and behavior |
| --- | --- |
| Navigation | Transparent on paper; identity in Manrope 500 and Contact on the first row; a left-aligned second row exposes Projects, Blog, Community, Books, Manhwa, Photography and About in `font-mono text-nav`. Links wrap naturally on mobile with 44px targets. Current section has an accent underline; exact destinations use `aria-current="page"`, detail-page parent sections use `aria-current="location"`. This is the single global menu; local archive indexes remain collection-specific. |
| Artifact and caption | Flat image, `rounded-artifact`, caption 8px below in `font-mono text-caption`; homepage artifacts are single anchors with a primary section caption and one unique destination |
| Archive filter | Bare text, 44px hit area, slash separators decorative; selected item has an accent underline and `aria-pressed`; focus remains on activation |
| Search | Visible label, ink text, secondary-ink boundary, `rounded-control`; clear/reset and honest empty results |
| Archive index | Alternate readable view of local collection data; homepage has no alternate index or filters, and `/#index` anchors to the collage |
| Expansion controls | Clear Close/Back text, 44px target; Photography uses a named native dialog with contained focus, uncropped images and stationary background; homepage artifacts navigate directly; archives use inline `aria-expanded` disclosures; Escape restores focus |
| Reading surface | Unboxed paper, `font-body text-body`, max 65ch; real headings, readable code and underline-distinguished inline links |

All controls require visible focus. Use ink outline with paper separation; decorative image corner marks do not replace focus. Never nest interactive elements or depend on hover, dragging or animation for access. Keep error/empty messages understandable without red alone.

## Motion and accessibility

| Role | Value | Token |
| --- | --- | --- |
| Control feedback | 140ms | `--motion-fast` |
| Ordinary transitions | 220ms | `--motion-base` |
| Artifact movement | 260ms | `--motion-slow` |
| Easing | `cubic-bezier(0.23, 1, 0.32, 1)` | `--motion-ease` |

Quiet editorial motion is implemented through shared CSS/WAAPI helpers. Pointer navigation into collection pages uses the approved C artifact entrance: 380ms opacity/scale from .96 with 55ms stagger. The outgoing native snapshot shrinks from 1 to .96 and fades for 220ms with the reversed C easing while incoming artifacts are prepared and paused at C’s first frame. The incoming root snapshot stays transparent; after the exit finishes, the live artifacts play C. This prevents a fully visible frame before the entrance and avoids a second whole-page entrance. Reading destinations retain browser-native cross-document transitions: the same 220ms shrink/fade exit followed by a 380ms scale/fade entrance from .96 to 1. The identity header remains stationary. Unsupported browsers and script-disabled pages keep ordinary document navigation.

Disclosures enter over 220ms; closing content becomes noninteractive, exits over 140ms and then surrounding visible items reposition within 120ms. Filters reposition retained visible artifacts over 260ms and introduce new items over 220ms; collection/index changes animate entering visible items. Position changes use `cubic-bezier(0.77, 0, 0.175, 1)`. Interactive collection image surfaces use the shared C hover described below. Compact controls press to `.98` over 100ms and release over 140ms. Movement uses transform and opacity; link color may transition without changing layout. Text is never resized during movement.

Keyboard actions, search typing, history traversal, same-page anchors and reduced-motion states are immediate. Reading pages remain immediate on initial load. No scrolling reveal, parallax, bounce or cursor effect is used. State feedback is immediate; optional movement follows. Reduced motion sets these durations to 0ms and removes travel/parallax. Retain stable IDs through filtering. No scroll hijacking, automatic slideshow or custom-cursor dependency.

All collection overviews use the selected C motion treatment: initially visible title/cards fade and scale from `.96` over 380ms with a 55ms stagger and the shared ease-out curve. Internal arrivals use only the existing page transition; history restores, hash arrivals, keyboard input and reduced motion skip or settle entrances immediately. Below-fold content stays visible without scroll reveals. Fine-pointer image hover lifts 6px and scales to `1.02` over 600ms with `ease`; press feedback scales to `.98` over 100ms. Navigation and card-title underlines draw/retract over 320ms, with link color changing over 280ms. Shared collection tokens apply to interactive image surfaces, navigation, card links, and editorial actions. Decorative images have no hover movement and reading-prose links retain persistent underlines. Keyboard focus and reduced-motion feedback remain immediate.

Use semantic landmarks, a skip link, logical headings and one clear h1. Decorative duplicate title layers are hidden from assistive technology. Verify keyboard/touch parity, 320px reflow, 200%/400% zoom and text/control contrast. New collection pages remain warm-light regardless of system preference; do not overwrite legacy theme storage or change unmigrated pages' theme behavior. Scope migration styling to the new layout.

## Quick start: Tailwind CSS v4 contract

This is the single token definition example for later implementation, following [Tailwind theme-variable conventions](https://tailwindcss.com/docs/theme). It defines CSS, not installed fonts. Layout/motion properties are ordinary custom properties; Tailwind theme namespaces expose named color, font, text and radius utilities. Avoid resetting the whole legacy theme while migrating.

```css
@import "tailwindcss";

@theme {
  --color-paper-50: oklch(0.985 0.002 95);
  /* paper-100 … paper-900: oklch(L 0.003 95), L 0.955, 0.92, then 0.103 lower per step to 0.2; see docs/style/ui.md */
  --color-page: var(--color-paper-50);
  --color-surface: var(--color-paper-100);
  --color-line: var(--color-paper-200);
  --color-line-control: var(--color-paper-500);
  --color-text-muted: var(--color-paper-700);
  --color-text: var(--color-paper-900);
  --color-accent: oklch(0.465 0.13 255);
  --color-error: oklch(0.466 0.188 25);

  --font-display: "Archivo Black", "Arial Black", sans-serif;
  --font-body: "Manrope", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Source Code Pro", ui-monospace, monospace;

  --text-display: clamp(5rem, 22vw, 22.5rem);
  --text-display--font-weight: 400;
  --text-display--line-height: 0.9;
  --text-display--letter-spacing: -0.045em;
  --text-page-title: clamp(3.5rem, 15vw, 15rem);
  --text-page-title--font-weight: 400;
  --text-page-title--line-height: 0.95;
  --text-page-title--letter-spacing: -0.04em;
  --text-reading-title: clamp(2rem, 4vw, 3.5rem);
  --text-reading-title--font-weight: 700;
  --text-reading-title--line-height: 1.1;
  --text-reading-title--letter-spacing: -0.025em;
  --text-heading: clamp(1.5rem, 2.5vw, 2.5rem);
  --text-heading--font-weight: 600;
  --text-heading--line-height: 1.15;
  --text-heading--letter-spacing: -0.02em;
  --text-body: clamp(1rem, 1.2vw, 1.125rem);
  --text-body--font-weight: 400;
  --text-body--line-height: 1.6;
  --text-body--letter-spacing: 0em;
  --text-caption: 0.875rem;
  --text-caption--font-weight: 400;
  --text-caption--line-height: 1.5;
  --text-caption--letter-spacing: 0em;
  --text-nav: 0.875rem;
  --text-nav--font-weight: 400;
  --text-nav--line-height: 1.4;
  --text-nav--letter-spacing: 0em;
  --text-code: 0.875rem;
  --text-code--font-weight: 400;
  --text-code--line-height: 1.6;
  --text-code--letter-spacing: 0em;

  --spacing: 0.25rem;
  --radius-artifact: 0px;
  --radius-control: 0.25rem;
}

.collection-layout {
  --layout-collection-max: 96rem;
  --layout-reading-max: 65ch;
  --layout-gutter: 1rem;
  --layout-columns: 2;
  --layout-gap: 1rem;
  --control-min-size: 2.75rem;
  --focus-width: 2px;
  --focus-offset: 2px;
  --motion-fast: 140ms;
  --motion-base: 220ms;
  --motion-slow: 260ms;
  --motion-ease: cubic-bezier(0.23, 1, 0.32, 1);
  color-scheme: light;
  font-synthesis: none;
}

@media (min-width: 48rem) {
  .collection-layout {
    --layout-gutter: 1.5rem;
    --layout-columns: 6;
    --layout-gap: 1.5rem;
  }
}

@media (min-width: 64rem) {
  .collection-layout {
    --layout-gutter: 2rem;
    --layout-columns: 12;
  }
}

@media (prefers-reduced-motion: reduce) {
  .collection-layout {
    --motion-fast: 0ms;
    --motion-base: 0ms;
    --motion-slow: 0ms;
  }
}
```

Examples: `bg-page text-ink`, `font-display text-display`, `font-body text-reading-title`, `font-mono text-caption`, `rounded-artifact`, `rounded-control`. Apply layout properties via Tailwind custom-property utilities, such as `max-w-(--layout-collection-max)` and `px-(--layout-gutter)`. The wrapper class declares variables; it does not build the page or wire interactions. Preserve existing font aliases on unmigrated layouts if a shared theme declaration would otherwise change their rendering.

## Do and avoid

**Do:** reuse named tokens; fit actual content into a continuous composition; keep real text and controls accessible; vary artifact scale; compare the homepage implementation with its selected reference.

**Avoid:** arbitrary per-page palettes/fonts, synthetic Archivo Black weights, repeated hero-plus-section stacks, equal card grids, decorative shadows, tiny labels, fabricated personal copy, hover-only content and cropping essential text.

## Next phase and checks

Home, About, In Good Company, Books, Manhwa, Projects, and Writing archives are implemented in **Astro + Tailwind CSS v4**. Project and article details also render as native Astro reading views. Shorts is retired. See [migration-2026.md](docs/migration-2026.md) for route ownership, build commands, CSS boundaries and verification. Preserve source content and the remaining public URLs and SEO contracts. Use Bun exclusively.

Before implementation, confirm token-table/example agreement and valid reference links. During implementation, check loaded fonts and computed styles, responsive composition, contrast, keyboard/reduced motion, complete detail reading and existing-route/SEO behavior. A generated mockup is not runtime verification.

Homepage fitting: Archivo Black has wider native letterforms than the generated reference. The desktop FALDI lockup uses `clamp(80px, min(14vw, 23vh), 210px)` to keep the complete name readable beside the software artifact; this is a composition-specific override of the reusable display role. Tablet/mobile sizes reflow without stretching the font. Keyboard-triggered UI state changes are immediate.

Project covers use verified screenshots where available, otherwise individual watercolor illustrations on warm paper. Keep illustration provenance separate from product screenshots. Reuse the cover across archive, index, detail, and social metadata; never bake titles or interface claims into conceptual art.

### Homepage section amendment, 16 September 2026

Seven original positions now represent About (portrait), Projects (Leaflet), Photography (DSCF1200), Community (community photo), Books (Clean Code), Manhwa (Solo Leveling), and Blog (Menulis untuk Membuat Sejarah with its sourced excerpt). Header labels and destinations come from `src/data/siteSections.ts`. Each artifact has one direct anchor; no homepage preview dialogs or category controls remain.

Photography uses an unequal responsive composition with natural image proportions, factual captions and the collection label “6 September 2026”. Images link to optimized larger files without scripting. A native dialog enhances those links with Close, Escape, contained focus and focus restoration. Opening and closing are immediate, including reduced motion. Existing colors, fonts and composition positions remain the visual reference.

### Photography board correction, 16 September 2026

Photography uses a single asymmetric desktop board, matching the collection-page composition rather than a multi-row gallery. Oversized PHOTOGRAPHY type shares the grid with six unequal photographs and a small margin note. Desktop uses the available viewport height, with a 720px minimum page height for readable captions. At smaller widths and short/zoomed viewports, content can scroll rather than clip. Images retain their natural proportions using contain; larger dialog views remain uncropped. Mobile retains the unequal offsets and readable document flow.

Three rejected photographs are replaced with inspected Codex Meetup Jakarta photographs; see `docs/photography-sources.md`. The collection label is now September 2026.

### Fuller Photography composition

The owner requested larger images and more photographs. The board now has eight photographs, with two additional inspected images from the same September 13 Codex meetup (DSCF1348 and DSCF1396). The shallow isolated slots are replaced with a denser, staggered two-row desktop composition. Desktop previews use deliberate `object-fit: cover` crops; the enlargement dialog remains uncropped. Tablet/mobile return to natural proportions. The single-screen desktop target, existing brand, oversized title and asymmetric spans remain.

Photo counts are derived from the gallery length. Captions use tabular numerals and improved text wrapping. Pure-black 10% inset image outlines separate bright edges from paper; keyboard focus uses the existing ink outline. No animation or dependency was added. See `docs/verification/photography-polish.md` for the focused full review.

### Photography hierarchy refinement

The fuller two-row layout was still too regular. The homepage supplied the correction: one tall visual anchor, secondary images at independent heights, unequal gutters and varied caption alignment. Photography now uses the vertical Codex conversation as its large center-left anchor, with two smaller images on the left and five landscape images across staggered right-side positions. All eight photographs remain; no new assets or interactions are introduced. The title sits behind the composition, while captions and link targets remain uncovered. Tablet/mobile retain the previous natural-height flow. This supersedes the prior two-row desktop arrangement. Evidence: `docs/verification/navigation/photography-collage-*.png`.


## Viewport layout and Experience, 16 September 2026

At widths of 1024px and above, collection pages share a 100dvh shell (100vh fallback): a stationary, natural-height header and one scrollable main region. Unfiltered collage views reserve room for search, captions, and controls and fit at heights of 720px or more. Shorter screens retain main-region scrolling; content and text are never hidden to force a fit. Mobile/tablet widths below 1024px keep document scrolling. Print restores natural flow and expands disclosure content.

Boards preserve unequal image spans and editorial typography but derive image heights from the remaining grid space, rather than fixed 850–1100px minimum heights. Full indexes, filtered results, career history, and reading pages scroll inside main. Reading section tracking uses the same scroll region. History restores the main offset; hashes take precedence. No wheel interception or scroll snapping is used.

Experience is a dedicated `/experience` timeline with all existing records. About retains its biography, technologies, and index, linking to Experience without an inline career disclosure. About remains the active navigation parent. Legacy `/about#experiences-heading` links have a visible fallback link and an enhanced replace-navigation to Experience.
