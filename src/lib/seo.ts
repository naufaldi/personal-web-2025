import { siteConfig } from '@/data/site'
import { aboutBio } from '@/data/about'

export const SITE_URL = 'https://naufaldi.com'
export const SITE_NAME = 'Faldi'
export const SITE_FULL_NAME = 'Naufaldi Rafif Satriya'
export const SITE_TAGLINE = siteConfig.tagline
export const SITE_DESCRIPTION =
  'Naufaldi Rafif Satriya (Faldi) is a software engineer, mentor, community organizer, and technical writer from Bekasi, Indonesia.'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/share-card.jpg`
export const DEFAULT_OG_IMAGE_ALT = 'Group photo of Naufaldi and others gathered around a table'
export const TWITTER_HANDLE = '@naufaldi'
export const THEME_COLOR = '#020817'
export const SOCIAL_CARD_WIDTH = 1200
export const SOCIAL_CARD_HEIGHT = 630

export const socialCardFile = (path: string) => `${path === '/' ? 'home' : path.slice(1)}.jpg`
export const socialCardUrl = (path: string) => `${SITE_URL}/social/v1/${socialCardFile(path)}`
export const socialCardTitle = (route: SeoRoute) =>
  route.kind === 'home' ? SITE_FULL_NAME : route.contentTitle ?? route.title.replace(/ · Faldi$/, '')

export const publicProfiles = Object.entries({
  GitHub: siteConfig.socialLinks.github,
  LinkedIn: siteConfig.socialLinks.linkedin,
  X: siteConfig.socialLinks.twitter,
  ADPList: siteConfig.socialLinks.adplist,
  Instagram: siteConfig.socialLinks.instagram,
}).flatMap(([label, url]) => url ? [{ label, url }] : [])

export interface PageMeta {
  title: string
  description: string
  path: string
  image?: string
  type?: 'website' | 'article'
  noIndex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

export type SeoRouteKind =
  | 'home'
  | 'page'
  | 'collection'
  | 'blog'
  | 'project'
  | 'short'

export type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never'

export type ArticleLanguage = 'en' | 'id'

export interface SeoRoute {
  path: string
  title: string
  contentTitle?: string
  description: string
  canonicalUrl: string
  lastmod?: string
  priority: number
  changefreq: ChangeFrequency
  image?: string
  kind: SeoRouteKind
  noindex?: boolean
  content?: string
  language?: ArticleLanguage
  titleLanguage?: ArticleLanguage
  tags?: string[]
  techStack?: string[]
  category?: string
  date?: string
  author?: string
}

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonLdValue | undefined }
  | JsonLdValue[]

export interface JsonLdPayload {
  '@context'?: 'https://schema.org'
  '@type': string
  [key: string]: JsonLdValue | undefined
}

export const canonicalUrl = (path: string): string => {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (normalized === '/') return `${SITE_URL}/`
  return `${SITE_URL}${normalized}`
}

export const absoluteImageUrl = (image?: string): string => {
  if (!image || image.trim() === '') return DEFAULT_OG_IMAGE
  if (image.startsWith('http://') || image.startsWith('https://')) return image
  if (image.startsWith('/')) return `${SITE_URL}${image}`
  return `${SITE_URL}/${image}`
}

export const formatPageTitle = (title: string): string => {
  if (title.includes('–') || title.includes('|')) return title
  return `${title} – ${SITE_NAME}`
}

export const buildPersonJsonLd = (): JsonLdPayload => ({
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: SITE_FULL_NAME,
  alternateName: SITE_NAME,
  url: `${SITE_URL}/about`,
  jobTitle: 'Software Engineer',
  description: SITE_DESCRIPTION,
  image: aboutBio.profileImageUrl,
  sameAs: publicProfiles.map(({ url }) => url),
})

export const buildWebSiteJsonLd = (): JsonLdPayload => ({
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_FULL_NAME,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: 'en-US',
  publisher: { '@id': `${SITE_URL}/#person` },
})

export const buildWebPageJsonLd = (meta: PageMeta): Record<string, unknown> => ({
  '@type': 'WebPage',
  '@id': `${canonicalUrl(meta.path)}#webpage`,
  url: canonicalUrl(meta.path),
  name: meta.title,
  description: meta.description,
  isPartOf: { '@id': `${SITE_URL}/#website` },
  about: { '@id': `${SITE_URL}/#person` },
  inLanguage: 'en-US',
})

export const buildBlogPostingJsonLd = (input: {
  title: string
  description: string
  slug: string
  date: string
  image?: string
  authorName?: string
}): Record<string, unknown> => ({
  '@type': 'BlogPosting',
  '@id': `${canonicalUrl(`/blogs/${input.slug}`)}#article`,
  headline: input.title,
  description: input.description,
  url: canonicalUrl(`/blogs/${input.slug}`),
  datePublished: input.date,
  dateModified: input.date,
  image: absoluteImageUrl(input.image),
  author: {
    '@type': 'Person',
    name: input.authorName ?? SITE_FULL_NAME,
    url: SITE_URL,
  },
  publisher: { '@id': `${SITE_URL}/#person` },
  mainEntityOfPage: { '@id': `${canonicalUrl(`/blogs/${input.slug}`)}#webpage` },
  inLanguage: 'en-US',
})

export const buildCreativeWorkJsonLd = (input: {
  title: string
  description: string
  slug: string
  date?: string
  image?: string
  techStack?: string[]
}): Record<string, unknown> => ({
  '@type': 'CreativeWork',
  '@id': `${canonicalUrl(`/projects/${input.slug}`)}#project`,
  name: input.title,
  description: input.description,
  url: canonicalUrl(`/projects/${input.slug}`),
  image: absoluteImageUrl(input.image),
  datePublished: input.date,
  keywords: input.techStack?.join(', '),
  author: { '@id': `${SITE_URL}/#person` },
  inLanguage: 'en-US',
})

export const buildDefaultJsonLdGraph = (meta?: PageMeta): Record<string, unknown> => {
  const graph: Record<string, unknown>[] = [buildPersonJsonLd(), buildWebSiteJsonLd()]
  if (meta) {
    graph.push(buildWebPageJsonLd(meta))
    if (Array.isArray(meta.jsonLd)) {
      graph.push(...meta.jsonLd)
    } else if (meta.jsonLd) {
      graph.push(meta.jsonLd)
    }
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

export const excerptFromMarkdown = (content: string, maxLength = 240): string => {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain.length <= maxLength) return plain
  return `${plain.slice(0, maxLength - 1).trim()}…`
}
