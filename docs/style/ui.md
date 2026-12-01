# UI style

How Faldi's products look. The same file ships in every project (naufaldi.com, rakit-labs.com, monitor-pangan, annota, FanGuard, edu-pandu, aftech-judge, the Rakit UI docs and example app, Ujian Sekolah, Sulih Studio), so change it in all of them or not at all. Rules that only one product follows live in that repo's `docs/site-contract.md`, and its visual decisions are logged in its `DESIGN.md`.

The look: paper white, near-black ink, one ink-blue accent used only as thin marks, a heavy display face used rarely, flat surfaces and small square-ish controls. Light only.

This file is a contract of values, not of names. Every repo keeps its own stack and token names; map the values below into them (see "Apply it in your stack"). Rakit UI, the Flutter library, stays themeable by its host app; only its docs site and example app follow this file.

## Signature and free parts

Signature, identical in every product: the neutrals, ink, the accent and its rules, status colors, fonts, type scale, spacing, radius, buttons and links, form fields, focus ring, motion, the header and footer pattern, landing page order, social card and page metadata.

Free per product: the mark, the hero visual, every word of copy, the layout of the middle sections, app and dashboard screens (built from the signature parts), and the approved alternate accent listed below.

## Colors

All values are sRGB-safe. Use the hex where oklch isn't available (Flutter, image tools); both are the same color. There are no other colors: no tints, gradients, shadows, glass or translucent overlays except the dialog backdrop.

### Neutrals: the paper ramp

One hue (H 95) at near-zero chroma, so it reads as white and gray, never cream. Even L steps from 200 to 900. Contrast is WCAG 2 against the page (50) and against ink (900).

| Step | Role | Hex | oklch | On page | On ink |
| --- | --- | --- | --- | --- | --- |
| 50 | page | `#FAFAF9` | `oklch(0.985 0.002 95)` | 1.00 | 17.35 AAA |
| 100 | surface | `#F1F0EE` | `oklch(0.955 0.003 95)` | 1.09 | 15.91 AAA |
| 200 | line | `#E5E4E2` | `oklch(0.92 0.003 95)` | 1.22 | 14.26 AAA |
| 300 | | `#C4C3C1` | `oklch(0.817 0.003 95)` | 1.69 | 10.29 AAA |
| 400 | | `#A3A3A1` | `oklch(0.714 0.003 95)` | 2.42 | 7.17 AAA |
| 500 | line-control | `#848381` | `oklch(0.611 0.003 95)` | 3.63 UI | 4.78 AA |
| 600 | | `#666664` | `oklch(0.509 0.003 95)` | 5.51 AA | 3.15 UI |
| 700 | text-muted, fill-hover | `#4A4947` | `oklch(0.406 0.003 95)` | 8.61 AAA | 2.01 |
| 800 | | `#2F2E2D` | `oklch(0.303 0.003 95)` | 12.98 AAA | 1.34 |
| 900 | text, fill, focus | `#161614` | `oklch(0.2 0.003 95)` | 17.35 AAA | 1.00 |

AAA is 7:1, AA 4.5:1, UI 3:1 (control edges and icons). Unmarked means it fails for text.

### Roles

Components use roles. They never use a ramp step, a hex or an oklch value directly, so a product changes its accent in one place.

| Role | Value | Use |
| --- | --- | --- |
| page | 50 | Page, inputs, dialogs, secondary buttons. The default background |
| surface | 100 | Code blocks, table headers, note cards, secondary button hover, disabled input and button. Never a whole page |
| line | 200 | Separators and table rules. Decoration only, never the only edge of a control |
| line-control | 500 | 1px border of inputs, selects, checkboxes, secondary buttons |
| text-muted | 700 | Help text, captions, metadata, footer, placeholder |
| text | 900 | Headings, body, labels, input values, links in running text |
| fill / fill-hover | 900 / 700 | Primary button, checked checkbox / their hover |
| on-fill, on-accent, on-error | 50 | Text on fill, on the accent (selection), on error |
| focus | 900 | Focus outline |
| accent | ink blue `#1C59A0`, `oklch(0.465 0.13 255)` | Small marks only, see below |
| error / error-hover | `#AA021A`, `oklch(0.466 0.188 25)` / `#980419` (88% error + 12% ink) | Error text and icon, invalid border, danger button |
| success | `#156631`, `oklch(0.45 0.113 150)` | Status text and icon |
| warning | `#804C0A`, `oklch(0.468 0.101 64.5)` | Status text and icon |

Dialog backdrop: ink at 40% opacity, the one translucent color.

### The accent

Ink blue, `#1C59A0`. Paper is neutral-warm (H 95); blue at H 255 is its complement, and it is the only hue family that isn't a status (red, amber, green) or the stock AI-product indigo and violet (H 270+). Chroma 0.13 keeps it a pen ink, not browser link blue `#0000EE`. A contrast fix moves L only (H and C stay, C clamped to gamut).

It goes only on: index numbers and 1 to 3 word labels next to ink text (14px and up); the 2px underline of the current nav item, filter or tab; link hover (text color of nav and caption links, underline of links in running text); the current table-of-contents item; a blockquote's 2px left border; text selection (page-colored text on it); the product mark; the 120 × 8px bar on the social card.

It never goes on a button, checkbox, badge, banner, input border, progress bar, message icon, heading or paragraph, or any area larger than 8px other than the mark. Filled controls are ink in every product. A blue button would compete with the ink primary and turn a mark into a second brand color. It is still kept to short labels: it marks, it doesn't carry reading text.

Approved alternate, the only one: Rakit Labs may use cobalt `#213BEA`, `oklch(0.477 0.257 266.9)` which replaces the brief's `#2747F5` for contrast: same hue and chroma, L lowered so it clears Lc 75 on surface (`#2747F5` measures Lc 71.5 there). Rakit Labs' `docs/palette.md` records the same replacement when that repo adopts this file. from its palette brief: "blueprint ink" on white for a kit-part studio, one flat hue used as a marker, chosen because it isn't the purple-blue of AI gradients. The small-mark rule still applies. Any other product asks in this file first.

### Status

- Status colors only carry status, and always come with an icon and words ("Payment failed", "Saved"). Color alone tells nothing to someone who can't see it.
- Error (H 25) sits 230° from the accent, so the two can't be confused.
- Status text sits on page or surface. No tinted status backgrounds.

### Contrast of every pair

Every text color must clear WCAG 4.5:1 and APCA |Lc| 75 on both page and surface, because accent and status text runs at 14px, including small mono numbers. A failing color moves L only, keeping H and C (C clamped to the sRGB gamut). WCAG 2 ratio and APCA 0.0.98G Lc, measured by script from the hex values; a new pair needs its own measurement.

| Foreground | Background | WCAG | APCA Lc | Use |
| --- | --- | --- | --- | --- |
| text | page / surface | 17.35 / 15.91 AAA | 101.8 / 96.0 | All text |
| text-muted | page / surface | 8.61 / 7.90 AAA | 87.6 / 81.8 | All text |
| accent | page / surface | 6.73 / 6.18 AA | 80.9 / 75.1 | Numbers, short labels, links on hover |
| cobalt (Rakit Labs) | page / surface | 6.99 / 6.41 AA | 80.9 / 75.1 | Same as accent |
| error | page / surface | 7.36 AAA / 6.75 AA | 81.1 / 75.3 | Status text |
| success | page / surface | 6.75 / 6.19 AA | 81.0 / 75.2 | Status text |
| warning | page / surface | 6.80 / 6.24 AA | 81.3 / 75.4 | Status text |
| page | accent / cobalt | 6.73 / 6.99 AA | -85.5 / -85.6 | Selection |
| page | fill / fill-hover | 17.35 / 8.61 AAA | -103.6 / -91.7 | Primary button |
| page | error / error-hover | 7.36 / 8.50 AAA | -85.7 / -89.3 | Danger button |
| text-muted | surface | 7.90 AAA | 81.8 | Disabled button label |
| line-control | page | 3.63 UI | 62.4 | Control edge |
| line | page | 1.22 | 10.4 | Decoration only |

## Type

| Family | Weights | Job |
| --- | --- | --- |
| Archivo Black (fallback Arial Black, sans-serif) | 400 only | Display: landing hero, closing title, social card title |
| Manrope (fallback system sans) | 400, 500, 600, 700 | Everything read or operated: body, app UI, forms, buttons, headings in apps |
| Source Code Pro (fallback system mono) | 400, 600 | Navigation, captions, footer, code, machine-written values (ids, dates, paths) |

Bundle the font files with the app or site, no Google Fonts request (WOFF2 on the web, static TTF per weight in Flutter). Archivo Black is already heavy at 400: never bold, stretch or scale it, and never use it on an app or form screen, where the page title is the largest text.

| Style | Family | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Hero headline | Archivo Black | 40–80px, fluid | 400 | 0.95 | -0.04em |
| Closing title | Archivo Black | 32–56px, fluid | 400 | 1 | -0.03em |
| Reading title | Manrope | 32–56px, fluid | 700 | 1.1 | -0.025em |
| Section heading | Manrope | 24–40px, fluid | 600 | 1.15 | -0.02em |
| App page title | Manrope | 28px | 700 | 1.2 | -0.02em |
| App section title | Manrope | 20px | 600 | 1.3 | -0.01em |
| Card title | Manrope | 18px | 600 | 1.35 | 0 |
| Lead (under a hero) | Manrope | 18px, 20px from 768px wide | 400 | 1.5 | 0 |
| Body (reading) | Manrope | 16–18px, fluid | 400 | 1.6 | 0 |
| UI text, input values | Manrope | 16px | 400 | 1.5 | 0 |
| Button label | Manrope | 16px | 600 | 1 | 0 |
| Message title | Manrope | 16px | 600 | 1.5 | 0 |
| Field label | Manrope | 14px | 600 | 1.4 | 0 |
| Small (help, field errors at 500) | Manrope | 14px | 400 | 1.5 | 0 |
| Nav, footer, caption, code | Source Code Pro | 14px | 400 | 1.4 (code 1.6) | 0 |

- No other sizes. 14px is the floor for all text. Inputs are 16px, so iOS doesn't zoom.
- Reading text is at most 65 characters wide; form and settings columns at most 640px.
- Sentence case everywhere; never all caps. Headings are never in the accent.
- Numbers in tables, prices and timers use tabular figures.

## Space, shape, motion

- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96px. Nothing else, except 11px padding in an invalid field.
- Label to input 8, input to help or error 8, field to field 24, button to button 12, last field to buttons 32, page title to content 32, card padding 24 (16 on phones), app sections 48, landing sections 96 (64 on phones).
- Breakpoints 640, 768, 1024, 1280px; container at most 1200px; side padding 16, 24 from 640, 32 from 1024. Works at 390 to 1440 wide and at 320px, with no sideways scroll.
- Radius: 4px for buttons, inputs, checkboxes, tags and code blocks; 0 for images, cards, panels, dialogs; round for radios, avatars and dots. Nothing else is rounded.
- Flat: a card is page with a 1px line border, or just space. No shadows.
- Focus: 2px ink outline, 2px outside the control (radius = control radius + 2), the same on every control and product. Buttons and links show it on keyboard focus only; text inputs show it on any focus.
- Every control is at least 44 × 44px. Links in a stacked list (error summary, menu) get a 44px tall row; that spacing is intended.
- Icons: one outline set (Lucide by default), 16px beside 14px text, 20px beside 16px text, in the text's color. Align an icon by giving its box the text's line height.
- Motion: hover color 140ms; press scales buttons to 0.98 in 100ms; opening 220ms; closing 140ms; easing `cubic-bezier(0.23, 1, 0.32, 1)`. Animate only opacity and transform. Keyboard changes are instant. Reduced motion sets every duration to 0.

## Buttons and links

A button does something here; a link goes somewhere.

| | Primary | Secondary (default) | Danger |
| --- | --- | --- | --- |
| Fill / hover | fill / fill-hover (ink) | page / surface | error / error-hover |
| Label | on-fill | text | on-error |
| Border | none | 1px line-control | none |

- 44px tall, 0 24px padding, Button label style, radius 4. An icon-only button is 44 × 44 with an accessible label. Under 640px, form buttons are full width.
- Nothing else exists: no ghost, outline, pill, gradient or accent-colored button.
- Choosing: destructive or irreversible → danger, labelled with the thing ("Delete exam"). The one most important action on the view → primary. Everything else → secondary. One primary per view; a destructive confirm has no primary.
- Order: primary or danger first, then secondary.
- Disabled: surface fill, 1px line border, text-muted label (Lc 81.8). Prefer an enabled button plus a field error; disable only while a request runs ("Saving…").
- Links in running text: text color, 1px underline at 3px offset; on hover a 2px accent underline. Standalone links: Manrope 16px 600, underline on hover. In running text and standalone links, internal links end with " →", external with " ↗". Navigation, header, footer and button-styled links carry no arrow, except `GitHub ↗`.

## Forms

- Field order: label (always visible, linked to the control), optional help text, control, then the error. A placeholder is an example value, never the label.
- Control: 44px tall (textarea 96px+), 0 12px padding, page fill, 1px line-control border, radius 4. Select: 20px chevron 12px from the right; its open list is page with a 1px line-control border, radius 0, no shadow. Dates use the platform's date picker behind a field with a 20px calendar icon.
- Optional fields add "(optional)" in text-muted 400; required fields carry no asterisk.
- A value the person can't change on this screen is plain text under its label, not a disabled input.
- Field error: 2px error border (padding 11px), a 16px alert icon and a sentence that says what to do, in error at 14px 500. The label stays text color.
- Form error summary: first in the form, 16px padding, page background with a 2px error left border, 20px alert icon, a message title in text color, links to each wrong field. It takes focus after a failed submit, without a focus ring.
- Validate on submit, then live only on fields already marked wrong.
- Status messages share that shape: success check, warning triangle, error alert, info in text-muted.
- Checkbox 20px, radius 4, line-control border; checked is an ink fill with a page-colored check. There are no toggle switches.

## Frame

- Header: 64px tall (56 under 640), 1px line under it, page background, not sticky. Left: the 24px mark and the product name (Manrope 16px 500) linking home. Right: up to 4 nav links in Source Code Pro 14px, 24px apart, the current one with the 2px accent underline; then optionally one secondary-style link ("Open app") or, in an app, the account menu (secondary button with person icon and name). Below 768px, nav items go into a "Menu" disclosure (a secondary button with the word, never a bare icon) that opens a list of 44px rows under the header.
- Footer: one row under a 1px line (it wraps on phones), 48px vertical padding, Source Code Pro 14px text-muted. Left: the domain, " · ", then "built by Faldi" linking to https://naufaldi.com. Right: Docs, Changelog, Privacy, GitHub ↗, as they exist; hover turns them text color.
- Landing page, in order: skip link, header, hero (Archivo Black headline of 2 to 8 words with no period, a lead sentence in text-muted, one primary and at most one secondary button-link, then the hero visual), one to three middle sections, closing (Archivo Black title plus the same buttons), footer. No testimonials, logo walls, pricing tables, pop-ups, invented numbers or device mockups.
- Social card: 1200 × 630, page background, 72px padding. Mark and product name on top; the page title in Archivo Black 72px, up to 3 lines; one line in Manrope 28px text-muted; the domain in Source Code Pro 24px and the accent bar at the bottom.
- Metadata: title `<Product>: <headline>` on home, `<Page> · <Product>` elsewhere; a description, canonical URL, Open Graph and Twitter large-image tags with the card; `theme-color` `#FAFAF9`; JSON-LD with Naufaldi Rafif Satriya as author; favicon, manifest, robots.txt, sitemap and llms.txt.

## Apply it in your stack

Map the values above into the repo's existing token system. Keep its names and mechanisms; add nothing parallel.

- CSS: define each role once as a custom property on `:root`, with the ramp as separate primitives, and set `color-scheme: light`. Components read the role properties.
- Tailwind v4: put the ramp and roles in the repo's `@theme` block as `--color-*`, the families as `--font-*`, the radius as `--radius-*`. Use the role utilities in markup, never the ramp ones.
- Svelte and Tauri: the same CSS variables in the global stylesheet; components use them in `<style>` blocks. Tauri windows are light only.
- Flutter: `ThemeData(brightness: light)` with `ColorScheme.light` set as primary = fill, onPrimary = on-fill, surface = page, onSurface = text, onSurfaceVariant = text-muted, error = error, onError = on-error, outline = line-control, outlineVariant = line, every surfaceContainer* = page, surfaceTint and shadow transparent. A `ThemeExtension` holds what ColorScheme has no slot for: accent, surface (name it `surfaceAlt` there so it doesn't clash with ColorScheme.surface), fillHover, errorHover, success, warning, focus. Map TextTheme slots to the type rows (headline = app page title, titleLarge = app section, titleMedium = card title, bodyLarge = UI text, bodySmall = small, labelLarge = button label); convert em tracking to px. Remove Material splash, overlay and elevation. A small focus-ring wrapper, a press-scale wrapper and a 20px checkbox are expected; they implement these rules, they aren't a parallel system. Flutter can't recolor selected text or offset underlines: use the accent as selectionColor and a bottom border for underlines.

## Checking work

Capture before and after screenshots of the same screen at 390px and 1440px wide for every visible change and compare them with this file. A rule a product can't follow is logged as a dated exception in its `DESIGN.md`, never edited here for one product.
