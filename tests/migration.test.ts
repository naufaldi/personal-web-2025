import { mentorSpeakerEngagements } from '../src/data/mentorSpeaker'
import { describe, expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFile } from 'node:fs/promises'
import { loadImage } from '@napi-rs/canvas'
import { buildSeoRoutes } from '../scripts/seo-data'
import { renderSeoBlock } from '../scripts/seo-render'

const { routes } = await buildSeoRoutes()
const home = await readFile('dist/index.html', 'utf8')
const summaries = (html: string) => [...html.matchAll(/<summary[\s\S]*?<\/summary>/g)].map(match => match[0])

describe('Astro static migration contract', () => {
  test('homepage is native HTML with seven artifacts and no React island', () => {
    expect(home.match(/data-artifact=/g)).toHaveLength(7)
    expect(home).not.toContain('<astro-island')
    expect(home).not.toContain('Connect with me')
    expect(home).toContain('href="/fonts/archivo-black-latin-400.woff2"')
    expect(home).not.toContain('aria-label="Full site index"')
    expect(home).not.toContain('data-filter=')
    expect(home).not.toContain('<dialog')
    expect(home).toContain('href="/photography"')
  })

  test('every published route has one static HTML file with its canonical metadata', async () => {
    for (const route of routes) {
      const html = route.path === '/' ? home : await readFile(`dist${route.path}/index.html`, 'utf8')
      expect(html).toContain(`href="${route.canonicalUrl}"`)
      expect(html.match(/<title>/g)).toHaveLength(1)
      expect(html.match(/<h1(?: | >|>)/g)).toHaveLength(1)
      expect(html).toContain('application/ld+json')
      if (route.path !== '/') {
        expect(html).not.toContain('<astro-island')
        expect(await Bun.file(`dist${route.path}.html`).exists()).toBe(false)
      }
      if (route.content) expect(html).toContain('id="reading-content"')
    }
  })

  test('every published page advertises its own compact, decodable social card', async () => {
    const images = new Set<string>()
    for (const route of routes) {
      const html = await readFile(`dist${route.path === '/' ? '' : route.path}/index.html`, 'utf8')
      const url = html.match(/<meta property="og:image" content="(https:\/\/naufaldi\.com\/social\/[^"<>]+\.jpg)"/)?.[1]
      if (!url) throw new Error(`Missing first-party social card: ${route.path}`)
      expect(images.has(url)).toBe(false)
      images.add(url)
      expect(html).toContain(`<meta name="twitter:image" content="${url}"`)
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image"')
      expect(html).toContain('<meta name="twitter:site" content="@naufaldi"')
      expect(html).toContain('<meta property="og:image:width" content="1200"')
      expect(html).toContain('<meta property="og:image:height" content="630"')
      expect(html).toMatch(/<meta property="og:image:alt" content="Collected by Faldi — [^"]+"/)
      const bytes = await readFile(`dist${new URL(url).pathname}`)
      expect(bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
      expect(bytes.length).toBeLessThan(182_000)
      const image = await loadImage(bytes)
      expect([image.width, image.height]).toEqual([1200, 630])
    }
    expect(home).toContain('content="https://naufaldi.com/social/v1/home.jpg"')
    expect(await readFile('dist/blogs/harus-ya-mahir-menuliskan-kode/index.html', 'utf8'))
      .toContain('content="https://naufaldi.com/social/v1/blogs/harus-ya-mahir-menuliskan-kode.jpg"')
  })

  test('the profile, article byline, and crawler context identify the same person', async () => {
    const schema = (html: string, type: string) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
      .map((block) => JSON.parse(block[1])).find((item) => item['@type'] === type)
    const about = await readFile('dist/about/index.html', 'utf8')
    const article = await readFile('dist/blogs/harus-ya-mahir-menuliskan-kode/index.html', 'utf8')
    const person = schema(home, 'Person')
    expect(person).toMatchObject({ '@id': 'https://naufaldi.com/#person', name: 'Naufaldi Rafif Satriya', url: 'https://naufaldi.com/about' })
    expect(schema(about, 'ProfilePage').mainEntity['@id']).toBe(person['@id'])
    expect(schema(article, 'BlogPosting').author['@id']).toBe(person['@id'])
    expect(schema(article, 'BlogPosting').image).toStartWith('https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?')
    expect(person.sameAs).toContain('https://x.com/naufaldi')
    for (const profile of person.sameAs) expect(about).toContain(`href="${profile}"`)
    for (const name of ['llms.txt', 'llms-full.txt']) {
      const text = await readFile(`dist/${name}`, 'utf8')
      expect(text).toContain('community organizer')
      expect(text).toContain('[X](https://x.com/naufaldi)')
    }
    const robots = await readFile('dist/robots.txt', 'utf8')
    expect(robots).toMatch(/User-agent: OAI-SearchBot\nUser-agent: Claude-SearchBot\nUser-agent: PerplexityBot\nUser-agent: Twitterbot\nAllow: \//)
  })

  test('native inner pages preserve career and engagement records without hydration', async () => {
    const about = await readFile('dist/about/index.html', 'utf8')
    const experience = await readFile('dist/experience/index.html', 'utf8')
    const community = await readFile('dist/speaker/index.html', 'utf8')
    expect(about).toContain('id="experiences-heading"')
    expect(about).toContain('href="/experience"')
    expect(experience.match(/<article /g)).toHaveLength(6)
    expect(experience).toContain('href="/about" aria-current="location"')
    expect(experience).not.toContain('<astro-island')
    expect(community.match(/data-record/g)).toHaveLength(mentorSpeakerEngagements.length)
    for (const entry of mentorSpeakerEngagements) expect(community).toContain(`id="engagement-${entry.id}"`)
    for (let id = 1; id <= 21; id++) expect(community).toContain(`id="engagement-${id}"`)
    // Role 22 merged into role 20; its old fragment resolves through an alias, not a duplicate record.
    expect(community).not.toContain('id="engagement-22"')
    expect(community).toContain('data-fragment-aliases="engagement-22"')
    const roleOrder = ['21', '20', '19'].map(id => community.indexOf(`id="engagement-${id}"`))
    expect(roleOrder).toEqual([...roleOrder].sort((a, b) => a - b))
    expect(community).toContain('Bot Ambassador SpaceXSI')
    expect(community).toContain('December 2025 · 6 months')
    expect(community).toContain('https://luma.com/spacexai-jakarta')
    expect(community).toContain('6 calendar events')
    expect(community).toContain('3 calendar events')
    expect(community).toContain('data-editorial-filter="Ambassador roles"')
    expect(community).toContain('data-editorial-filter="Hosted events"')
    expect(community).toContain('data-reveal="engagement-21"')
    expect(community).toContain('data-reveal="engagement-luma-devday-exchange-jakarta"')
    expect(community).toContain('data-reveal="engagement-luma-astra"')
    expect(community).toContain('data-reveal="engagement-20"')
    expect(community).not.toContain('data-reveal="engagement-22"')
    expect(community).toContain('data-reveal="engagement-luma-grok"')
    expect(community).toContain('data-reveal="engagement-luma-codex-june"')
    expect(community).toContain('https://luma.com/dtu7sxtr')
    expect(community).toContain('https://luma.com/c0socj8g')
    expect(community.match(/id="engagement-luma-astraflow"/g)).toHaveLength(1)
    expect(community).toContain('id="engagement-luma-astraflow" data-record data-category="Hosted events|Workshops"')
    expect(community).toContain('https://luma.com/4qe99i6e')
    expect(community).toContain('https://luma.com/keng8c0n')
    expect(community).toContain('cursor-aug-speaker')
    expect(community).toContain('codex-build-group')
    // 5 handpicked features, 3 ambassador role cards, 6 newest hosted results, 1 older-hosted index card.
    expect(community.match(/data-feature-category/g)).toHaveLength(5 + 3 + 6 + 1)
    // Role cards and hosted results are board features that render only under their filter.
    expect(community.match(/data-feature-filtered-only/g)).toHaveLength(3 + 6 + 1)
    const hostedCards = [...community.matchAll(/data-hosted-board="([^"]+)"[^>]*>([\s\S]*?)<\/figure>/g)]
    const hostedBoardIds = hostedCards.map((match) => match[1])
    expect(hostedBoardIds).toEqual(['idsw-2026', 'luma-devday-exchange-jakarta', 'luma-astraflow', 'luma-grok', 'luma-astra', 'luma-enterprise'])
    expect(community).not.toContain('data-hosted-board="openai-sea-lab-2026"')
    for (const [, , card] of hostedCards) {
      expect(card).toMatch(/<img\b[^>]*\bsrc="\/_astro\/[^"/]+\.webp"/)
      expect(card).toMatch(/<img\b[^>]*\balt="[^"]+"/)
    }
    expect(community).toContain('11 older hosted events')
    expect(community).toContain('id="engagement-idsw-2026" data-record data-category="Hosted events|Community"')
    expect(community).toContain('Organizing team · Community')
    const llmsFull = await readFile('public/llms-full.txt', 'utf8')
    const rolesSection = llmsFull.split('## Ambassador roles')[1]?.split('\n## ')[0] ?? ''
    expect(rolesSection.match(/^- .+$/gm)?.map((line) => line.split(':')[0])).toEqual([
      '- Codex Developer Ambassador (April 2026 - Present)',
      '- Bot Ambassador SpaceXSI (Current)',
      '- MiniMax Developer Ambassador (December 2025 · 6 months)',
    ])
    expect(community.match(/class="company-role[^"]*"[^>]*data-role-status="current"/g)).toHaveLength(2)
    expect(community.match(/class="company-role[^"]*"[^>]*data-role-status="past"/g)).toHaveLength(1)
    for (const summary of summaries(community)) {
      expect(summary).not.toMatch(/<h[1-6][\s>]/)
      expect(summary).toContain('index-title')
    }
    for (const html of [about, community]) {
      expect(html).not.toContain('<astro-island')
      if (html === community) expect(html).toContain('<details')
      expect(html).not.toContain('aria-label="Full site index"')
      expect(html).toContain('aria-label="Primary"')
    }
  })

  test('reading shelves keep every unique title and overlapping shelf labels', async () => {
    const books = await readFile('dist/book/index.html', 'utf8')
    const manhwa = await readFile('dist/manhwa/index.html', 'utf8')
    expect(books.match(/data-record/g)).toHaveLength(6)
    expect(manhwa.match(/data-record/g)).toHaveLength(14)
    expect(manhwa).toContain('data-category="Reading|Recommended"')
    expect(manhwa.match(/id="manhwa-1"/g)).toHaveLength(1)
    expect(manhwa).toContain('Mercenary Enrollment')
    expect(manhwa).toContain('Teenage Mercenary')
    expect(books).toContain('System Design Interview')
    expect(books).toContain('Refactoring')
  })

  test('project and writing indexes link every published detail without exposing drafts', async () => {
    for (const prefix of ['/projects/', '/blogs/']) {
      const html = await readFile(`dist${prefix}index.html`, 'utf8')
      const details = routes.filter(route => route.path.startsWith(prefix))
      expect(html.match(/data-record/g)).toHaveLength(details.length)
      for (const route of details) expect(html).toContain(`href="${route.path}"`)
      expect(html).toContain('data-archive-search')
      for (const summary of summaries(html)) {
        expect(summary).not.toMatch(/<h[1-6][\s>]/)
        expect(summary).toContain('index-title')
      }
      expect(html).not.toContain('href="/blogs/coming-soon"')
    }
  })

  test('all projects have local covers and retired Shorts is absent', async () => {
    const projects = routes.filter(route => route.kind === 'project')
    expect(projects).toHaveLength(17)
    for (const route of projects) {
      const html = await readFile(`dist${route.path}/index.html`, 'utf8')
      expect(html).toContain('class="reading-cover"')
      expect(html).toContain('/_astro/')
      expect(html).not.toContain('via.placeholder.com')
      expect(html).not.toContain('opengraph.githubassets.com')
    }
    expect(routes.some(route => route.path.startsWith('/shorts'))).toBe(false)
    for (const file of ['sitemap.xml', 'llms.txt', 'llms-full.txt']) expect(await readFile(`dist/${file}`, 'utf8')).not.toContain('naufaldi.com/shorts')
    expect(home).not.toContain('href="/shorts"')
  })

  test('AI videos page links each published work to its original X post without autoplay', async () => {
    const html = await readFile('dist/videos/index.html', 'utf8')
    for (const route of routes.filter(route => !route.content)) {
      const page = await readFile(`dist${route.path === '/' ? '' : route.path}/index.html`, 'utf8')
      expect(page).toContain('href="/videos"')
    }
    expect(html).toMatch(/<a href="\/videos" aria-current="page">/)
    const posts = ['2135315514872447446', '2135933956512235627', '2134144367594295524']
    const positions = posts.map(id => html.indexOf(`href="https://x.com/naufaldi/status/${id}"`))
    for (const position of positions) expect(position).toBeGreaterThan(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(html.match(/data-video-poster/g)).toHaveLength(3)
    expect(html.match(/<button[^>]*data-video-play[^>]*hidden/g)).toHaveLength(3)
    expect(html).toContain('AI in 24 Hours')
    expect(html).toContain('Besok Pagi')
    expect(html).not.toContain('<iframe')
    expect(html).not.toContain('<video')
    expect(html).not.toMatch(/autoplay/i)
    expect(html).not.toContain('platform.twitter.com')
    expect(html).not.toContain('twimg.com')
    expect(await readFile('dist/sitemap.xml', 'utf8')).toContain('<loc>https://naufaldi.com/videos</loc>')
    const tutorial = '/blogs/cara-bikin-video-ai-dengan-codex-dan-elevenlabs'
    expect(html.includes(`href="${tutorial}"`)).toBe(routes.some(route => route.path === tutorial))
  })

  test('article language applies to prose and headings without changing the site navigation language', async () => {
    const indonesian = await readFile('dist/blogs/harus-ya-mahir-menuliskan-kode/index.html', 'utf8')
    const english = await readFile('dist/blogs/compiler-vs-transpiler/index.html', 'utf8')
    const mixed = await readFile('dist/blogs/first-month-to-do-list-as-software-engineer/index.html', 'utf8')
    for (const html of [indonesian, english, mixed]) {
      expect(html).toContain('<html lang="en"')
      expect(html).toMatch(/<nav class="reading-end [^>]+ aria-label="Reading navigation">/)
    }
    expect(indonesian).toContain('<h1 lang="id">Harus ya, mahir menuliskan kode?</h1>')
    expect(indonesian).toMatch(/<article id="reading-content"[^>]* lang="id"/)
    expect(indonesian).toMatch(/<nav aria-label="Table of contents"><a [^>]+ lang="id"/)
    expect(indonesian).toMatch(/"@type":"BlogPosting"[^<]+"inLanguage":"id"/)
    expect(english).not.toMatch(/<article id="reading-content"[^>]* lang=/)
    expect(english).toContain('<h1>From TypeScript to Go: Finally Understanding Compilers vs Transpiler</h1>')
    expect(english).toMatch(/"@type":"BlogPosting"[^<]+"inLanguage":"en"/)
    expect(mixed).toContain('<h1 lang="en">First Month To Do List as Software Engineer</h1>')
    expect(mixed).toMatch(/<article id="reading-content"[^>]* lang="id"/)
  })

  test('the compiler article ships both diagrams and their plain-text fallback in static HTML', async () => {
    const html = await readFile('dist/blogs/compiler-vs-transpiler/index.html', 'utf8')
    for (const [diagram, label] of [['compiler-flow', 'Go, C or Rust'], ['transpiler-flow', 'Babel or TypeScript']]) {
      expect(html).toContain(`src="/images/blog/${diagram}.svg"`)
      expect(html).toContain(`alt="${label}`)
      expect(await Bun.file(`dist/images/blog/${diagram}.svg`).exists()).toBe(true)
    }
    expect(html.match(/<code class="language-mermaid">flowchart LR/g)).toHaveLength(2)
  })

  test('article screenshots reserve space, defer downloads and link to full-size originals', async () => {
    const html = await readFile('dist/blogs/compiler-vs-transpiler/index.html', 'utf8')
    const screenshots = html.match(/<img\b[^>]*\/blog-content\/Screenshot[^>]*>/g) ?? []
    expect(screenshots).toHaveLength(5)
    for (const screenshot of screenshots) {
      expect(screenshot).toMatch(/\bwidth="\d+"/)
      expect(screenshot).toMatch(/\bheight="\d+"/)
      expect(screenshot).toContain('loading="lazy"')
      expect(screenshot).toMatch(/sizes="[^"]+"/)
      expect(screenshot).toMatch(/srcset="[^"]+ 360w,[^"]+ 720w,[^"]+ \d+w"/)
    }
    expect(html.match(/href="https:\/\/res\.cloudinary\.com\/cynux\/image\/upload\/v\d+\/[^"<>]+\.png"/g)).toHaveLength(5)
    expect(html).toMatch(/<img\b[^>]*alt="Watercolor illustration of a reader beside books and a window"[^>]*loading="eager"/)
  })

  test('JSON-LD cannot terminate its script element with content text', () => {
    const html = renderSeoBlock({ ...routes[0], title: '</script><script>alert(1)</script>' })
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    expect(blocks.length).toBeGreaterThan(0)
    for (const block of blocks) expect(() => JSON.parse(block[1])).not.toThrow()
    expect(html).not.toContain('<script>alert(1)')
  })

  test('Writing RSS lists only indexable articles and is discoverable from page metadata', async () => {
    const alternate = '<link rel="alternate" type="application/rss+xml" href="https://naufaldi.com/rss.xml"'
    expect(home).toContain(alternate)
    expect(await readFile('dist/blogs/index.html', 'utf8')).toContain(alternate)

    const feed = await readFile('dist/rss.xml', 'utf8')
    const sitemap = await readFile('dist/sitemap.xml', 'utf8')
    const articleUrls = [...sitemap.matchAll(/<loc>(https:\/\/naufaldi\.com\/blogs\/[^<]+)<\/loc>/g)].map((match) => match[1])
    const entries = [...feed.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map((match) => match[1])
    expect(entries.sort()).toEqual(articleUrls.sort())
    expect(feed).toMatch(/<guid isPermaLink="true">https:\/\/naufaldi\.com\/blogs\/tips-lolos-probation<\/guid>\s*<description>[^<]*<\/description>\s*<pubDate>Tue, 17 Mar 2026 00:00:00 GMT<\/pubDate>/)
  })

  test('404 and crawler files remain static and the SPA rewrite is gone', async () => {
    const missing = await readFile('dist/404.html', 'utf8')
    expect(missing).toContain('noindex, nofollow')
    const body = missing.slice(missing.indexOf('<body'))
    const firstControl = body.match(/<(a|button|input|select|textarea)\b[^>]*>/)?.[0] ?? ''
    expect(firstControl).toContain('class="skip-link')
    expect(firstControl).toContain('href="#not-found"')
    expect(missing).toMatch(/<main id="not-found"[^>]*tabindex="-1"/)
    expect(missing).toContain('Home')
    expect(missing).toContain('href="/projects"')
    expect(await Bun.file('dist/_redirects').exists()).toBe(false)
    for (const file of ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', '.well-known/ai.txt', 'site.webmanifest']) {
      expect((await readFile(`dist/${file}`, 'utf8')).length).toBeGreaterThan(0)
    }
    const sitemap = await readFile('dist/sitemap.xml', 'utf8')
    const builtCanonicals = []
    for await (const file of new Glob('**/index.html').scan('dist')) {
      const html = await readFile(`dist/${file}`, 'utf8')
      if (html.includes('<meta name="robots" content="noindex')) continue
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)
      expect(canonical).not.toBeNull()
      builtCanonicals.push(canonical![1])
    }
    expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])).toEqual(builtCanonicals.sort())
    expect(sitemap).toMatch(/<loc>https:\/\/naufaldi\.com\/<\/loc>\s*<changefreq>/)
    for (const file of ['sitemap.xml', 'llms.txt', 'llms-full.txt']) {
      const crawler = await readFile(`dist/${file}`, 'utf8')
      for (const path of ['/blogs/coming-soon', '/blogs/community', '/shorts', '/404']) {
        expect(crawler).not.toContain(`https://naufaldi.com${path}`)
      }
    }
  })
})
