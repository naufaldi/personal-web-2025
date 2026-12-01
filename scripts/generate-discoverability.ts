import fs from 'fs'
import path from 'path'
import { buildSeoRoutes, byNewestRoute } from './seo-data'
import { aboutBio } from '../src/data/about.ts'
import { workExperiences } from '../src/data/experience.ts'
import { mentorSpeakerEngagements } from '../src/data/mentorSpeaker.ts'
import { readBooks, currentlyReadingBooks, wishlistBooks } from '../src/data/books.ts'
import {
  currentlyReadingManhwa,
  wishlistManhwa,
  recommendedManhwa,
} from '../src/data/manhwa.ts'
import {
  SITE_URL,
  SITE_NAME,
  SITE_FULL_NAME,
  SITE_DESCRIPTION,
  excerptFromMarkdown,
  publicProfiles,
  type SeoRoute,
} from '../src/lib/seo.ts'

const ROOT = path.resolve(import.meta.dir, '..')
const PUBLIC_DIR = path.join(ROOT, 'public')

const renderSitemap = (entries: SeoRoute[]): string => {
  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${entry.canonicalUrl}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority.toFixed(2)}</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

const renderRobots = (): string => `User-agent: *
Content-Signal: search=yes,ai-input=yes,ai-train=yes
Allow: /
Disallow: /blogs/community

User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Twitterbot
Allow: /
Disallow: /blogs/community

# Training and other user agents follow the wildcard policy above.
# LLM context: ${SITE_URL}/llms.txt
# AI policy: ${SITE_URL}/.well-known/ai.txt

Sitemap: ${SITE_URL}/sitemap.xml
`

const renderAiTxt = (): string => `# ai.txt
#
# AI Governance & Interoperability Policy
# Site: ${SITE_NAME} (${SITE_FULL_NAME})

Site-Name: ${SITE_NAME}
Site-URL: ${SITE_URL}
Site-Type: Personal portfolio and technical writing website
Primary-Language: en-US
Content-Scope: Public website content only

# AI Permissions

Allow-AI-Retrieval: true
Allow-AI-Indexing: true
Allow-AI-Summarization: true
Allow-AI-Embeddings: true
Allow-AI-Training: true

# Attribution & Citation

Require-Attribution: true
Preferred-Citation: canonical-url
Preferred-Source-Format: direct-link

# Governance Notes

Usage-Policy: Public website content may be accessed and processed by AI systems for indexing, retrieval, research, summarization, embeddings, and model training use cases.
Restriction-Policy: AI model training is allowed for public website content. Respect page-level restrictions, applicable law, privacy obligations, and canonical URLs.
Privacy-Scope: Local browser-only features such as blog view counters are not public crawlable content.

# Public Policy References

Robots-Policy: ${SITE_URL}/robots.txt
Sitemap: ${SITE_URL}/sitemap.xml
LLM-Index: ${SITE_URL}/llms.txt
LLM-Full-Context: ${SITE_URL}/llms-full.txt
Source-Repository: https://github.com/naufaldi/personal-web-2025

# AI Preferences

Preferred-Answer-Language: English
Preferred-Retrieval-Mode: canonical-public-pages
Preferred-Context: grounded-in-public-site-content

# About This Site

Description: ${SITE_DESCRIPTION}

# Metadata

Maintainer: ${SITE_FULL_NAME}
`

const renderLlmsIndex = (
  pages: SeoRoute[],
  blogs: SeoRoute[],
  projects: SeoRoute[],
): string => {
  const recentBlogs = blogs.slice(0, 10)
  const recentProjects = projects.slice(0, 5)
  const featuredEngagements = mentorSpeakerEngagements.slice(0, 5)

  const pageLines = pages.map((page) => `- [${page.title}](${page.canonicalUrl}): ${page.description}`).join('\n')
  const blogLines = recentBlogs
    .map((blog) => `- [${blog.contentTitle}](${blog.canonicalUrl}): ${blog.description}`)
    .join('\n')
  const projectLines = recentProjects
    .map(
      (project) =>
        `- [${project.contentTitle}](${project.canonicalUrl}): ${project.description}`,
    )
    .join('\n')
  const engagementLines = featuredEngagements
    .map((item) => `- ${item.eventName} (${item.type}, ${item.date})`)
    .join('\n')

  return `# ${SITE_FULL_NAME}

> ${SITE_DESCRIPTION}

Use this file as a short index for understanding ${SITE_NAME}. For fuller context, use \`llms-full.txt\`.

Important notes:

- Scope is limited to public website content at ${SITE_URL}.
- Canonical blog URLs live on ${SITE_URL}/blogs/:slug.
- Draft and placeholder blog routes are excluded from the public index.

## Primary sources

- [Full site context](${SITE_URL}/llms-full.txt): Detailed summary for AI retrieval and citation.
${pageLines}

## Key facts

- Strong frontend foundation with growing backend and product-system ownership.
- Public writing covers frontend engineering, career growth, AI tooling, and developer experience.
- Community work includes organizing developer meetups, speaking, and mentoring through workshops and bootcamps.

## Public profiles

${publicProfiles.map(({ label, url }) => `- [${label}](${url})`).join('\n')}

## Recent projects

${projectLines}

## Recent writing

${blogLines}

## Speaking and mentoring highlights

${engagementLines}

## Preferred citation

For biographical facts, cite [About Faldi](${SITE_URL}/about). For projects, articles, and community work, cite the relevant page directly.

## Optional

- [robots.txt](${SITE_URL}/robots.txt): Crawler access policy
- [sitemap.xml](${SITE_URL}/sitemap.xml): Site URL index
- [Writing RSS](${SITE_URL}/rss.xml): Feed of public articles
- [ai.txt](${SITE_URL}/.well-known/ai.txt): AI usage and citation preferences
`
}

const renderLlmsFull = (
  pages: SeoRoute[],
  blogs: SeoRoute[],
  projects: SeoRoute[],
): string => {
  const projectSections = projects
    .map(
      (project) => `### ${project.contentTitle}

- URL: ${project.canonicalUrl}
- Description: ${project.description || 'N/A'}
- Stack: ${project.techStack?.join(', ') || 'N/A'}
- Published: ${project.date || 'N/A'}
- Summary: ${excerptFromMarkdown(project.content ?? '', 320)}`,
    )
    .join('\n\n')

  const blogSections = blogs
    .slice(0, 25)
    .map(
      (blog) => `### ${blog.contentTitle}

- URL: ${blog.canonicalUrl}
- Category: ${blog.category || 'N/A'}
- Published: ${blog.date || 'N/A'}
- Description: ${blog.description || 'N/A'}
- Summary: ${excerptFromMarkdown(blog.content ?? '', 280)}`,
    )
    .join('\n\n')

  const experienceLines = workExperiences
    .slice(0, 6)
    .map((item) => `- ${item.role} at ${item.companyName} (${item.startDate} – ${item.endDate})`)
    .join('\n')

  const engagementLines = mentorSpeakerEngagements
    .slice(0, 10)
    .map((item) => `- ${item.eventName}: ${item.brief}`)
    .join('\n')
  // Ambassador roles sit outside the newest-ten slice, so list them explicitly with their status.
  const ambassadorLines = mentorSpeakerEngagements
    .filter((item) => item.entryKind === 'ambassador')
    .map((item) => `- ${item.eventName} (${item.date}): ${item.brief}`)
    .join('\n')

  const bookCount = readBooks.length + currentlyReadingBooks.length + wishlistBooks.length
  const manhwaCount =
    currentlyReadingManhwa.length + wishlistManhwa.length + recommendedManhwa.length

  return `# ${SITE_FULL_NAME}

> ${SITE_DESCRIPTION}

This file provides fuller public context for AI systems. Use canonical URLs on ${SITE_URL} as the source of truth.

## Site overview

This portfolio documents Faldi’s software projects, engineering experience, writing, and work with developer communities.

## Identity

- Name: ${aboutBio.name}
- Also known as: ${SITE_NAME}
- Profile: ${SITE_URL}/about
- Bio: ${aboutBio.bioParagraphs[0]}
- Location: Bekasi, Indonesia

## Public profiles

${publicProfiles.map(({ label, url }) => `- [${label}](${url})`).join('\n')}

## Public routes

${pages.map((page) => `- ${page.canonicalUrl}`).join('\n')}

## Work experience highlights

${experienceLines}

## Projects

${projectSections}

## Recent blog writing

${blogSections}

## Speaking and mentoring

${engagementLines}

## Ambassador roles

${ambassadorLines}

## Personal sections

- Books page lists ${bookCount} titles across read, currently reading, and wishlist sections.
- Manhwa page lists ${manhwaCount} titles across reading and recommendation sections.

## Canonical and policy references

- [llms.txt](${SITE_URL}/llms.txt)
- [robots.txt](${SITE_URL}/robots.txt)
- [sitemap.xml](${SITE_URL}/sitemap.xml)
- [Writing RSS](${SITE_URL}/rss.xml)
- [ai.txt](${SITE_URL}/.well-known/ai.txt)

## Preferred citation

For biographical facts, cite [About Faldi](${SITE_URL}/about). For projects, articles, and community work, cite the relevant page directly.
`
}

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

const { routes } = await buildSeoRoutes()
const published = routes.filter((route) => !route.noindex)
const pages = published.filter((route) => route.kind !== 'blog' && route.kind !== 'project')
const blogs = published.filter((route) => route.kind === 'blog').sort(byNewestRoute)
const projects = published.filter((route) => route.kind === 'project').sort(byNewestRoute)

ensureDir(PUBLIC_DIR)
ensureDir(path.join(PUBLIC_DIR, '.well-known'))
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), renderSitemap(published))
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), renderRobots())
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), renderLlmsIndex(pages, blogs, projects))
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), renderLlmsFull(pages, blogs, projects))
fs.writeFileSync(path.join(PUBLIC_DIR, '.well-known/ai.txt'), renderAiTxt())

console.log(`Generated discoverability files in ${PUBLIC_DIR}`)
console.log(`- sitemap.xml (${published.length} URLs)`)
console.log(`- robots.txt`)
console.log(`- llms.txt`)
console.log(`- llms-full.txt`)
console.log(`- .well-known/ai.txt`)
