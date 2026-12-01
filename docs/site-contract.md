# naufaldi.com: site contract

What is specific to naufaldi.com. The shared look is in [docs/style/ui.md](style/ui.md). The collection composition, photography and collection motion are in [design.md](../design.md). This file only says how the site fills the shared slots.

## Audience and task

People checking who Faldi is: recruiters, event organisers, other engineers. Primary task: see the work, writing and community in one screen, then open a collection or Contact.

## How the shared frame applies

- Mark: none. The header shows "Naufaldi Rafif Satriya" in Manrope 500 with "Software engineer & curious observer" in Source Code Pro 14px `--text-muted` under it, linking home.
- Navigation: Projects, Blog, Community, Books, Manhwa, Photography and About on a second row, from `src/data/siteSections.ts`, plus Contact on the first row. This is more than the shared limit of 4 items, a recorded exception (`design.md`, 2026-12-01).
- Landing order: replaced by the collection composition. The homepage is one collage of seven artifacts (`design.md`, "Homepage section amendment"), not hero, sections and closing.
- Footer: follows the Frame section of `docs/style/ui.md` with "naufaldi.com · built by Faldi" on the left and GitHub on the right; Docs, Changelog and Privacy are omitted because those routes do not exist. Desktop uses reduced vertical padding as a dated exception because collection pages are viewport-locked.
- Page titles: `<Page> · Faldi` for collection pages and content details. The home title remains the existing portfolio title until a separate homepage metadata decision.

## Accent on this site

Ink blue, `--color-accent: oklch(0.465 0.13 255)` (`#1C59A0`) in `src/astro/styles/collected.css`. It appears only in these places, and nowhere else:

| Place | Source |
| --- | --- |
| Caption numbers (`01`, `01 / 07`), margin-note number, collection date label, 404 and empty-state labels | `.text-accent` in `src/astro/pages/*.astro` and `src/astro/components/*.astro`, `.artifact-number` |
| Current navigation underline and selected filter underline | `collected.css`, `collection-motion.css`, `inner-collections.css` |
| Link hover color (navigation, captions, editorial links, view toggle) | `collection-motion.css`, `inner-collections.css`, `collected.css` |
| `::selection` | `collected.css` |
| Blockquote left border and current TOC item | `reading.css` |
| Ambassador role label | `community.css` |

`--color-error` is `oklch(0.466 0.188 25)` (`#AA021A`). The site has no form or error status yet; the first one uses this role with an icon and words, per `docs/style/ui/forms.md`.

## Content rules

- Real photographs, screenshots and covers only. No generated likenesses, quotations or metrics.
- Indonesian and English pages exist; `<html lang>` follows the page.
- Every collection keeps a readable index alternative and real destinations.
