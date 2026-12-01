# AI and SEO Discoverability Guide

How this personal portfolio site exposes public metadata for search engines and AI systems, and how to extend it safely.

## Why this exists

Astro builds canonical HTML with visible content, profile links and structured data. Start there: public pages must be crawlable and indexable before a search engine can consider them for a citation.

- [Google AI Overviews and AI Mode](https://developers.google.com/search/docs/appearance/ai-features) use eligible Google Search pages, not special schema or AI text files. Keep structured data consistent with the visible page and verify indexing and inclusion settings in Search Console.
- [ChatGPT Search](https://developers.openai.com/api/docs/bots), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), and [Claude](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) document `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot` respectively. Keep the search crawlers reachable through both `robots.txt` and the CDN. Search access is separate from model-training preferences.
- `llms.txt`, `llms-full.txt`, and `.well-known/ai.txt` are optional public context and policy files. They are not search ranking signals or a guarantee of indexing or citations. The HTML, RSS and sitemap remain the discovery and citation sources.

`/about` is the canonical profile. The home `Person`, about `ProfilePage`, and article bylines share `https://naufaldi.com/#person`. Update public profile links in `src/data/site.ts`; the About page, `sameAs`, and LLM files use the same list.

## File roles (do not mix them up)

| File | Purpose | Blocks crawlers? |
|------|---------|------------------|
| `robots.txt` | Access control for crawlers | Yes (by convention) |
| `sitemap.xml` | URL discovery for search engines | No |
| `rss.xml` | Feed of indexable writing | No |
| `llms.txt` | Short curated index for LLMs | No |
| `llms-full.txt` | Fuller grounded context for LLMs | No |
| `.well-known/ai.txt` | Explicit AI usage and citation policy | No |
| `Document.astro` + `seo-render.ts` | Page title, social previews, rich results | No |
| `site.webmanifest` | PWA identity, icons, shortcuts | No |

**Rule:** `robots.txt` expresses crawler access preferences. `llms.txt` is a curated index; it cannot allow or block a crawler.

## Site layout

```
personal-web-2025/
├── src/astro/layouts/Document.astro   # shared head and metadata
├── scripts/seo-render.ts              # metadata and JSON-LD rendering
├── scripts/seo-data.ts                # published route inventory
├── scripts/generate-discoverability.ts
├── src/lib/seo.ts                     # canonical identity and social card URLs
├── src/astro/pages/social/v1/         # static JPEGs generated from the route inventory
├── wrangler.jsonc                     # Cloudflare asset routing and 404 handling
└── public/
    ├── robots.txt
    ├── sitemap.xml                    # generated
    ├── llms.txt                       # generated
    ├── llms-full.txt                  # generated
    ├── site.webmanifest
    ├── favicon.svg
    ├── icon.svg
    └── .well-known/ai.txt
```

Astro copies `public/` into `dist/` on build. Canonical site URL: `https://naufaldi.com/`

## Checklist for a new route or content item

### 1. Baseline SEO (Astro + route metadata)

- [ ] `Document.astro` emits title, description, canonical, robots, OG/Twitter, manifest and JSON-LD; page content is present without JavaScript
- [ ] Static routes appear in `scripts/seo-data.ts` and match `src/lib/seo.ts`
- [ ] Detail pages pass their `SeoRoute` to `Document.astro` so title, description, canonical path and JSON-LD stay build-time
- [ ] The advertised `/social/v1/…jpg` exists in the built site and is readable as a 1200 × 630 JPEG. It uses the route title; it does not depend on a remote article or project image. Keep earlier card URLs available if changing the card URL scheme.

### 2. Generated crawler files

Run:

```bash
bun run generate:discoverability
```

Then verify:

- [ ] New public route appears in `public/sitemap.xml`
- [ ] New blog/project appears in generated LLM files when indexable
- [ ] Draft or placeholder content stays excluded

Generation rules:

- Exclude blog posts with `category: draft`
- Exclude stub slugs such as `community` and `coming-soon`
- Use `https://naufaldi.com/blogs/:slug` as canonical for local blog pages

### 3. Static policy files

- [ ] `robots.txt` allows public crawling and references the sitemap
- [ ] `.well-known/ai.txt` states public AI usage scope and citation preference
- [ ] `site.webmanifest` stays valid JSON
- [ ] `wrangler.jsonc` keeps `not_found_handling: "404-page"` and `html_handling: "drop-trailing-slash"`; there is no SPA fallback and no `_redirects` manifest

### 4. Copy consistency

- [ ] Page metadata matches visible content
- [ ] Generated LLM files only claim features present on the public site
- [ ] Footer and navigation link to real local routes (`/blogs`, `/speaker`)

### 5. Verify before merge

```bash
bun run generate:discoverability
bun run build
python3 -m json.tool public/site.webmanifest
python3 -c "import xml.etree.ElementTree as ET; ET.parse('public/sitemap.xml')"
test -f dist/robots.txt && test -f dist/sitemap.xml && test -f dist/llms.txt
```

After deploy, verify live:

- `https://naufaldi.com/robots.txt`
- `https://naufaldi.com/sitemap.xml`
- `https://naufaldi.com/llms.txt`
- `https://naufaldi.com/llms-full.txt`
- `https://naufaldi.com/.well-known/ai.txt`

After publishing to the canonical domain, fetch a page and its `og:image` using the `Twitterbot/1.0` user agent and confirm both return 200, and that the image response is `image/jpeg`. Test a fresh share in X. A successful request with that user agent does not prove X has refreshed its cached card or that its actual crawler IP is allowed by the CDN. The Netlify mirror advertises canonical `naufaldi.com` image URLs, so a preview of the mirror is not proof that the new canonical images are deployed.

Submit the sitemap in Google Search Console and inspect `/about` for crawl and index eligibility. If a CDN serves different `robots.txt` content from the static build, check the CDN’s managed robots and bot settings before concluding that a crawler is allowed or blocked. In the live audit, Cloudflare served `ai-train=no` while the repository emitted `ai-train=yes`; the search and AI-input signals both said `yes`.

## Migration-specific gotchas

1. **Preserve static content:** every page is static Astro HTML; no route hydrates React.
2. **Metadata belongs in initial HTML:** retain canonical, social tags and JSON-LD for every published URL; client scripts alone are insufficient.
3. **Rebuild after adding markdown:** `bun run build` generates discoverability, route HTML and aliases. Run `bun run test:migration` afterward.
4. **No homepage catch-all:** unknown paths use `404.html`; the `.html` aliases resolve to their canonical route through `html_handling: drop-trailing-slash` in `wrangler.jsonc`.
5. **Deployment is separate:** local verification does not establish live hosting behavior.

## When to extend

| Change | Update |
|--------|--------|
| Substantive article or project revision | Set the markdown `updatedAt` date (`YYYY-MM-DD`). The sitemap omits `lastmod` when this date is unknown. |
| New static route | Add to `scripts/seo-data.ts`; keep legacy metadata aligned; regenerate and verify route HTML |
| New blog/project markdown | Regenerate discoverability files |
| Profile or positioning change | Update visible profile copy and canonical metadata; regenerate the LLM files |
| Crawler access change | Update the generator and check the deployed `robots.txt`; do not edit the generated file by hand |
| Stricter AI policy | Update `.well-known/ai.txt` and cross-links in `llms.txt` |
| Route-specific social previews | Use the shared Astro document and verify emitted HTML |
