import type { APIRoute } from 'astro'
import { buildSeoRoutes, byNewestRoute, SITE_URL } from '../../../scripts/seo-data'
import { escapeHtml } from '../../../scripts/seo-render'

export const GET: APIRoute = async () => {
  const { routes } = await buildSeoRoutes()
  const articles = routes.filter((route) => route.kind === 'blog' && !route.noindex).sort(byNewestRoute)
  const items = articles.map((article) => {
    const url = escapeHtml(article.canonicalUrl)
    return `    <item>
      <title>${escapeHtml(article.contentTitle ?? article.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeHtml(article.description)}</description>${article.date ? `
      <pubDate>${new Date(article.date).toUTCString()}</pubDate>` : ''}
    </item>`
  }).join('\n')

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Faldi Writing</title>
    <link>${SITE_URL}/blogs</link>
    <description>Articles and essays by Naufaldi Rafif Satriya.</description>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
