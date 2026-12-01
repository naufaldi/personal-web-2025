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

- [Node.js 24 LTS](https://nodejs.org/) at the version in `.node-version` for Astro and Wrangler
- [Bun](https://bun.sh) at the version in `package.json` (`packageManager`)

### Installation

```bash
bun install --frozen-lockfile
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

### Local release check

Use [agent-browser](https://agent-browser.dev/) 0.38.1 with Chromium 158.0.8127.88, the versions used for the release check. Put the `agent-browser` executable on `PATH` and install its Chromium with `agent-browser install` if it is missing.

```bash
bun run test:release
```

The check builds the site, runs the static tests, and starts loopback previews on free ports. It waits for both previews, runs every browser suite in a fresh session, then closes the browsers and previews. No separate preview process or CI service is needed.

To run one browser suite against an existing preview, override its origin: `MOTION_TEST_ORIGIN` for `tests/motion.browser.test.ts` (default preview `http://127.0.0.1:4341`) and `NOJS_TEST_ORIGIN` for `tests/interaction-matrix.browser.test.ts`. The script-blocked fixture started by `bun run scripts/serve-nojs.ts` listens on port 4343 unless `NOJS_TEST_PORT` overrides it.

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

The only supported deployment target is **Cloudflare Workers static assets** at `naufaldi.com`. `wrangler.jsonc` configures the static assets, redirects, and hard 404s. The Netlify, Docker, and VPS/Caddy configs were retired. Removing `netlify.toml` does not disconnect any existing Netlify Git integration; its publishing controls are in the Netlify dashboard.

### Verify a release locally

From a clean checkout, build and verify without deploying:

```sh
bun install --frozen-lockfile
bun run deploy:dry-run
bun run test:migration
bun x --no-install wrangler dev --local
```

In another shell, run `bun run deploy:smoke http://localhost:8787 "$(git rev-parse HEAD)"` against that local Wrangler server. For browser test setup, see [Local release check](#local-release-check).

Cloudflare serves published pages at slashless URLs, except for `/`. Wrangler redirects trailing slashes and both `.html` and `/index.html` variants with 307, preserving the query string. Test these redirects with Wrangler rather than `astro preview`. Before changing `workers.dev` or preview URLs, verify what uses them in the Cloudflare dashboard and check for overlapping redirect rules on `naufaldi.com`.

### Release and rollback

Once a production deploy is approved, `bun run deploy` builds and uploads the site with the checkout's full Git SHA in `/build-revision.json`. If deploying a prebuilt artifact instead, produce it with `bun run build:release`.

After the release, run `bun run deploy:smoke https://naufaldi.com <full-git-sha>` with the SHA from the release, not a fresh lookup of `main`. This read-only check compares the marker and verifies `/blogs`, its canonical redirects, crawler files and an unknown URL. The marker identifies the asset release; a cache hit on an HTML route does not identify the Worker version that served it. If the smoke check fails, compare the active version in Cloudflare with the intended release before diagnosing cache behavior.

For an approved rollback, identify the last known good version and its Git SHA in Cloudflare Deployments. Roll back to that version in the dashboard or with `bun x --no-install wrangler rollback <version-id>`. A rollback changes live traffic immediately. Repeat the smoke check with the restored release SHA. For a version older than the revision marker, verify the active Worker version and check the route, alias, crawler files, and 404 manually.

### Response headers

Wrangler applies the static rules in `public/_headers` after Astro copies them to `dist`. The CSP is report-only: check browser console reports for current inline scripts, article media, and any analytics injected by Cloudflare before enforcing it or enabling a report collector. The release build adds one-day HSTS for `naufaldi.com` only. It does not request preload or cover subdomains.

Only fingerprinted `/_astro/*` files are immutable for one year. HTML, crawler files and unversioned media and fonts keep Cloudflare's revalidation defaults. The release marker uses `no-store`. In Wrangler preview and after an approved release, inspect a page, a missing URL, an actual `/_astro/` asset, the sitemap, and an unversioned font. Check for dashboard rules that override the file before relying on the live headers.

## License

[MIT](./LICENSE) — Naufaldi Rafif Satriya
