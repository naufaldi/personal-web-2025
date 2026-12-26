# Collected by Faldi: Design System

> One personal collection, composed with type, imagery and space.

**Atmosphere:** a quiet editorial collection on a paper-white canvas. Flat photography with deliberate crops, oversized ink display type sitting partly behind artifacts, generous negative space, sparse ink-blue marks and restrained motion. Light only.

**Implementation target:** Astro + Tailwind CSS v4.

The style shared with Faldi's other projects (colors, the accent, status colors, type scale, spacing, radius, buttons, forms, header, footer, focus, motion, landing order, social card, metadata) is in [docs/style/ui.md](docs/style/ui.md), with `code.md`, `writing.md` and `git.md` beside it. That folder ships unchanged in every repo and wins where it disagrees with this file. This file keeps only what is specific to naufaldi.com: the token values as implemented here, the collection composition, photography, and collection motion.

This document states current truth only. It is not a changelog: when a decision changes, edit the relevant section. Git history preserves earlier states.

## Sources and responsibilities

Use this document for reusable values and component styling, [reference-design.md](docs/reference-design.md) for page composition and interaction, and the [reference gallery](docs/reference/README.md) for images. The selected homepage anchors the composition. Generated imagery and text are placeholders, not production content.

## Tokens: colors

| Name | Value | Token | Role |
| --- | --- | --- | --- |
| Paper ramp | `paper-50` … `paper-900`, `oklch(L 0.002–0.003 95)` | `--color-paper-*` | Primitives only; see `docs/style/ui.md` |
| Page | paper-50 `#FAFAF9` | `--color-page` | Canvas and reading surface |
| Surface | paper-100 `#F1F0EE` | `--color-surface` | Note paper, inline code |
| Hairline | paper-200 `#E5E4E2` | `--color-line` | Decorative separators only |
| Control line | paper-500 `#848381` | `--color-line-control` | Input and control borders (3.63:1) |
| Secondary ink | paper-700 `#4A4947` | `--color-text-muted` | Captions and secondary text |
| Ink | paper-900 `#161614` | `--color-text` | Main text, controls and focus rings |
| Ink blue (accent) | `oklch(0.465 0.13 255)` = `#1C59A0` | `--color-accent` | Sparse marks: caption numbers, current nav and filter underline, hover color, selection, blockquote border, TOC current item |
| Error | `oklch(0.466 0.188 25)` = `#AA021A` | `--color-error` | Status only, always with an icon or words |

The paper ramp is one hue (H 95) with even lightness steps; the page must read as paper white, never warm or beige. The accent hue (H 255) is the complement of the paper hue and the only family that is neither a status color nor the AI-product indigo/violet look; red-orange accents are rejected because they read as errors. Accent and status lightness values are the highest that still clear APCA Lc 75 on the surface for 14–16px text.

Against the page: ink 17.35:1, secondary ink 8.61:1, accent 6.73:1 / APCA Lc 80.9 (75.1 on surface; page text on it for `::selection` 6.73:1), error 7.36:1 / Lc 81.1, control line 3.63:1, hairline 1.22:1. Hairline is never the sole boundary of a control; use the control line. Selection needs an underline, shape or text state in addition to color.

## Tokens: typography

### Font families

| Role / utility | Family and fallback stack | Loaded weights |
| --- | --- | --- |
| Display / `font-display` | `"Archivo Black", "Arial Black", sans-serif` | 400 |
| Body / `font-body` | `"Manrope", ui-sans-serif, system-ui, sans-serif` | 400, 500, 600, 700 |
| Labels and code / `font-mono` | `"Source Code Pro", ui-monospace, monospace` | 400, 600 |

Archivo Black is a chosen implementation match for the heavy display lettering, not an identified font from the generated mockup. Its native CSS weight is **400** despite the heavy letterforms; never apply synthetic bold or stretch the font with transforms. See [official metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/METADATA.pb).

Self-hosted Latin WOFF2 assets live under `/fonts/`: `archivo-black-latin-400.woff2`, `manrope-latin-variable.woff2` (400–700), and `source-code-pro-latin-variable.woff2` (400–600), with matching normal-style `@font-face` declarations using `font-display: swap`. Each upstream license ships with its assets; Archivo Black's [OFL](https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/OFL.txt) must accompany redistribution. Do not fabricate variable ranges for the static Archivo Black file. Preload only the display font used above the fold.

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

At widths of 1024px and above, collection pages share a 100dvh shell (100vh fallback): a stationary, natural-height header and one scrollable main region. Unfiltered collage views reserve room for search, captions and controls and fit at heights of 720px or more. Shorter screens retain main-region scrolling; content and text are never hidden to force a fit. Below 1024px the document scrolls naturally. Print restores natural flow and expands disclosure content. Boards derive image heights from the remaining grid space rather than fixed minimum heights. History restores the main scroll offset; hashes take precedence. No wheel interception or scroll snapping.

Paper is the sole UI surface. No decorative elevation, shadows, glass, background gradients, rounded card shells or added contact blocks to fill space. Photography, screenshots and covers keep their natural colors and flat edges; do not add a global grayscale treatment or use a mockup screenshot as the entire webpage.

Reserve image dimensions, provide responsive sources and meaningful alt text, load the primary image eagerly, and lazy-load below-the-fold images. Use verified production assets rather than generated quotations, screenshots or implied likenesses. Pure-black 10% inset image outlines separate bright edges from paper; keyboard focus uses the ink outline.

## Homepage composition

Seven artifact positions represent About (portrait), Projects (Leaflet), Photography (DSCF1200), Community (community photo), Books (Clean Code), Manhwa (Solo Leveling), and Blog (a text note labelled Latest naming the newest published post with its date; on desktops narrower than 80rem or shorter than 45rem the date drops so the full title stays readable, captioned with the published post count and first year; derived from content at build time). Header labels and destinations come from `src/data/siteSections.ts`. Each artifact is a single anchor with one unique destination; there are no homepage preview dialogs, filters or category controls. `/#index` is an ordinary anchor to the collage.

Archivo Black has wider native letterforms than the generated reference. The desktop FALDI lockup uses `clamp(80px, min(14vw, 23vh), 210px)` to keep the complete name readable beside the software artifact; this is a composition-specific override of the reusable display role. Tablet/mobile sizes reflow without stretching the font.

Project covers use verified screenshots where available, otherwise individual watercolor illustrations on warm paper. Keep illustration provenance separate from product screenshots. Reuse the cover across archive, index, detail, and social metadata; never bake titles or interface claims into conceptual art.

## Photography board

Photography is a single asymmetric desktop board matching the collection-page composition, not a multi-row gallery. Eight photographs share the grid with oversized PHOTOGRAPHY type sitting behind them: the vertical Codex conversation image is the large center-left anchor, with two smaller images on the left and five landscape images across staggered right-side positions, unequal gutters and varied caption alignment. Desktop previews use deliberate `object-fit: cover` crops; the enlargement dialog remains uncropped. Tablet/mobile return to natural proportions and document flow. Captions use tabular numerals; photo counts derive from the gallery length. The collection label is September 2026.

Images link to optimized larger files without scripting. A named native dialog enhances those links with Close, Escape, contained focus and focus restoration; opening and closing are immediate, including under reduced motion.

## Videos board

`/videos` presents Faldi's AI videos as a board under oversized VIDEOS type: the finished result and its making-of sit side by side on desktop with staggered offsets, the stack named in the making-of post and a further result below. Every piece keeps its native proportion (9:16 or 16:9) from tablet down. Each poster is a local still that links to the original X post, so the page works without scripting and before any third-party request. A play control on each poster, labelled "Play in X post" because X offers no video-only player, loads the official X post embed for that post in the same space only on click, sizes it from the player's own resize message, moves focus to it and scrolls so the video sits in view; if the player has not rendered within 10 seconds the poster returns with a status line linking to X. A plain Watch on X link stays under every poster. Videos stay hosted on X; no autoplay, hover-only control or rehosted video. Only published, sourced work appears, with the result-to-process match taken from Faldi's own posts.

## Components

| Component | Shared styling and behavior |
| --- | --- |
| Navigation | Transparent on paper with the required 1px line under the header; identity in Manrope 500 and Contact on the first row; a left-aligned second row exposes Projects, Blog, Community, Books, Manhwa, Photography, Videos and About in `font-mono text-nav`. Links wrap naturally on mobile with 44px targets. Current section has an accent underline; exact destinations use `aria-current="page"`, detail-page parent sections use `aria-current="location"`. This is the single global menu; local archive indexes remain collection-specific. Eight items exceed the shared limit of four because the site is a set of collections and each needs a direct link. |
| Artifact and caption | Flat image, `rounded-artifact`, caption 8px below in `font-mono text-caption`; homepage artifacts are single anchors with a primary section caption and one unique destination |
| Archive filter | Bare text, 44px hit area, slash separators decorative; selected item has an accent underline and `aria-pressed`; focus remains on activation |
| Search | Visible label, ink text, secondary-ink boundary, `rounded-control`; clear/reset and honest empty results |
| Archive index | Alternate readable view of local collection data; homepage has no alternate index or filters, and `/#index` anchors to the collage |
| Expansion controls | Clear Close/Back text, 44px target; Photography uses a named native dialog with contained focus, uncropped images and stationary background; homepage artifacts navigate directly; archives use inline `aria-expanded` disclosures; Escape restores focus |
| Reading surface | Unboxed paper, `font-body text-body`, max 65ch; real headings, readable code and underline-distinguished inline links. Blog posts end with a Keep reading pair (Newer left, Older right, stacked on mobile) by publication date, then All writing / Back to top |
| Writing board | The newest published post leads, labelled Latest; the three photo essays keep their photographs; Menulis untuk Membuat Sejarah stays as the Why I write note. The margin shows the derived post count and year span. On desktop the lead title is capped at three lines without its excerpt; at heights of 50rem or less the secondary cards drop their redundant Read post line (each card stays one link to the post), and narrow short desktops also drop the mentorship and note dates, so nothing sits under the toolbar |
| Footer | One row under a 1px line at the end of each collection scroll container: `naufaldi.com · built by Faldi` left, GitHub right, Source Code Pro text-muted. Desktop collection pages use 12px vertical padding instead of the shared 48px because the viewport-locked collage cannot spare the full row; mobile keeps spacious wrapping padding. |

All controls require visible focus. Use ink outline with paper separation; decorative image corner marks do not replace focus. Never nest interactive elements or depend on hover, dragging or animation for access. Keep error/empty messages understandable without red alone.

## Motion and accessibility

| Role | Value | Token |
| --- | --- | --- |
| Control feedback | 140ms | `--motion-fast` |
| Ordinary transitions | 220ms | `--motion-base` |
| Artifact movement | 260ms | `--motion-slow` |
| Easing | `cubic-bezier(0.23, 1, 0.32, 1)` | `--motion-ease` |

Quiet editorial motion is implemented through shared CSS/WAAPI helpers. Pointer navigation into collection pages uses the artifact entrance: 380ms opacity/scale from .96 with 55ms stagger and the shared ease-out curve, applied only to initially visible titles/cards. The outgoing native snapshot shrinks from 1 to .96 and fades for 220ms with the reversed easing while incoming artifacts are prepared and paused at the entrance's first frame. The incoming root snapshot stays transparent; after the exit finishes, the live artifacts play the entrance. Reading destinations retain browser-native cross-document transitions: the same 220ms shrink/fade exit followed by a 380ms scale/fade entrance. When the pointer activates a post title (writing board or Keep reading), that title becomes the `reading-title` shared element and travels into the article heading over 380ms on the shared ease-out curve; the old title fades out over 140ms and the heading fades in over 240ms after it, so the chosen title stays on screen while the page swaps. Any key press skips it, and the name is released when the transition finishes or the page is restored from history. The identity header remains stationary. Unsupported browsers and script-disabled pages keep ordinary document navigation.

Disclosures enter over 220ms; closing content becomes noninteractive, exits over 140ms, then surrounding visible items reposition within 120ms. Filters reposition retained visible artifacts over 260ms and introduce new items over 220ms. Position changes use `cubic-bezier(0.77, 0, 0.175, 1)`. Compact controls press to `.98` over 100ms and release over 140ms. Movement uses transform and opacity; link color may transition without changing layout. Text is never resized during movement.

Fine-pointer image hover lifts 6px and scales to `1.02` over 600ms with `ease`, on the inner surface so it never collides with entrance transforms. Navigation and card-title underlines draw/retract over 320ms, with link color changing over 280ms. Decorative images have no hover movement and reading-prose links retain persistent underlines.

Keyboard actions, search typing, history traversal, same-page anchors and reduced-motion states are immediate. Reading pages remain immediate on initial load. No scrolling reveal, parallax, bounce or cursor effect is used. State feedback is immediate; optional movement follows. Reduced motion sets these durations to 0ms and removes travel. Retain stable IDs through filtering. No scroll hijacking, automatic slideshow or custom-cursor dependency.

Use semantic landmarks, a skip link, logical headings and one clear h1. Decorative duplicate title layers are hidden from assistive technology. Verify keyboard/touch parity, 320px reflow, 200%/400% zoom and text/control contrast. The site is light-only regardless of system preference.

## Quick start: Tailwind CSS v4 contract

This is the single token definition for implementation, following [Tailwind theme-variable conventions](https://tailwindcss.com/docs/theme). Layout/motion properties are ordinary custom properties; Tailwind theme namespaces expose named color, font, text and radius utilities.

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

Examples: `bg-page text-ink`, `font-display text-display`, `font-body text-reading-title`, `font-mono text-caption`, `rounded-artifact`, `rounded-control`. Apply layout properties via Tailwind custom-property utilities, such as `max-w-(--layout-collection-max)` and `px-(--layout-gutter)`. The wrapper class declares variables; it does not build the page or wire interactions.

## Do and avoid

**Do:** reuse named tokens; fit actual content into a continuous composition; keep real text and controls accessible; vary artifact scale; compare the homepage implementation with its selected reference.

**Avoid:** arbitrary per-page palettes/fonts, synthetic Archivo Black weights, repeated hero-plus-section stacks, equal card grids, decorative shadows, tiny labels, fabricated personal copy, hover-only content and cropping essential text.

## Implementation and checks

Every page is implemented in **Astro + Tailwind CSS v4**; project and article details render as native Astro reading views. Preserve source content, public URLs and SEO contracts. Use Bun exclusively.

Before implementation, confirm token-table/example agreement and valid reference links. During implementation, check loaded fonts and computed styles, responsive composition, contrast, keyboard/reduced motion, complete detail reading and existing-route/SEO behavior. A generated mockup is not runtime verification.
