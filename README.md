# naufaldi.com — Personal Portfolio

[![Live Site](https://img.shields.io/badge/live-naufaldi.com-blue)](https://naufaldi.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Astro](https://img.shields.io/badge/Astro-5-ff5d01)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8)](https://tailwindcss.com)

Personal portfolio website of **Naufaldi Rafif Satriya** — Product Engineer & Mentor with 7+ years of experience building web applications.

## Features

- **Markdown Blog** — Articles written in Markdown with syntax highlighting, GitHub-flavored markdown, and frontmatter support
- **Project Showcase** — Portfolio with detailed project pages rendered from markdown
- **Responsive Design** — Mobile-first layout built with Tailwind CSS v4
- **Speaking & Mentoring** — Dedicated pages for speaking engagements and mentorship history
- **Book Collection** — Reading list and wishlist tracker
- **Editorial Motion** — CSS transitions and small vanilla controllers, no client framework
- **Works Without JavaScript** — Every route ships static HTML and real links

## Quick Start

### Prerequisites

- [Bun](https://bun.sh)

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

Open [http://localhost:4321](http://localhost:4321)

### Build

```bash
bun run build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Build | Astro 5 (static output) |
| Language | TypeScript 5 |
| Routing | Astro file-based routes |
| Styling | Tailwind CSS v4 |
| Content | Markdown via `@astrojs/markdown-remark` |
| Motion | CSS transitions and vanilla controllers |
| Hosting | Cloudflare Workers static assets |

## Project Structure

```
src/
├── astro/
│   ├── pages/         # Astro routes
│   ├── layouts/       # Document, collection and reading shells
│   ├── components/    # Shared .astro components
│   ├── scripts/       # Progressive-enhancement modules
│   └── styles/        # Collection tokens and composition
├── assets/            # Local images processed by astro:assets
├── data/              # TypeScript data files
├── content/
│   ├── projects/      # Markdown project details
│   └── blogs/         # Markdown articles
└── lib/               # Shared SEO helpers
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — landing page with bio and featured work |
| `/about` | Extended biography and skills |
| `/projects` | Project portfolio |
| `/projects/:slug` | Project detail page |
| `/blogs` | Blog listing |
| `/blogs/:slug` | Blog post |
| `/experience` | Work history |
| `/speaker` | Speaking engagements and mentoring |
| `/book` | Book collection |
| `/manhwa` | Manhwa collection |
| `/photography` | Photography collection |

## Deployment

The static build is deployed to **Cloudflare Workers static assets** on `naufaldi.com`, configured by `wrangler.jsonc`:

- `not_found_handling: "404-page"` serves the Astro 404 page
- `html_handling: "drop-trailing-slash"` matches Astro's `trailingSlash: 'never'`
- No SPA fallback and no Netlify/Docker configuration

```bash
bun run deploy:dry-run  # build and validate the bundle
bun run deploy          # build and publish with wrangler
```

For a Cloudflare release, run `bun run deploy:dry-run` from a clean Git checkout. Once a production deploy is approved, `bun run deploy` builds and uploads the site with the checkout's full Git SHA in `/build-revision.json`. If deploying a prebuilt artifact instead, produce it with `bun run build:release`.

After the release, run `bun run deploy:smoke https://naufaldi.com <full-git-sha>` with the SHA from the release, not a fresh lookup of `main`. This read-only check compares the marker and verifies `/blogs`, its canonical redirects, crawler files and an unknown URL. The marker identifies the asset release; a cache hit on an HTML route does not identify the Worker version that served it. If the smoke check fails, compare the active version in Cloudflare with the intended release before diagnosing cache behavior.

Cloudflare serves published pages at slashless URLs, except for `/`. Wrangler redirects trailing slashes and both `.html` and `/index.html` variants with 307, preserving the query string. Test these redirects with Wrangler rather than `astro preview`. Before changing `workers.dev` or preview URLs, verify what uses them in the Cloudflare dashboard and check for overlapping redirect rules on `naufaldi.com`.

## License

[MIT](./LICENSE) — Naufaldi Rafif Satriya
