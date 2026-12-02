import { readFile } from 'node:fs/promises'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import type { APIRoute, GetStaticPaths } from 'astro'
import { buildSeoRoutes } from '../../../../../scripts/seo-data'
import { SITE_FULL_NAME, SITE_URL, SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH, socialCardFile, socialCardTitle, type SeoRoute } from '@/lib/seo'

export const getStaticPaths: GetStaticPaths = async () => {
  const { routes } = await buildSeoRoutes()
  return routes.map((route) => ({ params: { card: socialCardFile(route.path) }, props: { route } }))
}

const fonts = Promise.all([
  ['archivo-black-latin-400.woff2', 'Archivo Black'],
  ['manrope-latin-variable.woff2', 'Manrope'],
  ['source-code-pro-latin-variable.woff2', 'Source Code Pro'],
].map(async ([file, family]) => {
  if (!GlobalFonts.register(await readFile(`public/fonts/${file}`), family)) {
    throw new Error(`Could not load social card font: ${file}`)
  }
}))

const pageSubtitles: Record<string, string> = {
  '/': 'Software engineer, mentor, community organizer, and writer',
  '/about': 'Software engineering and community work in Indonesia',
  '/blogs': 'Notes on frontend engineering, AI tools, and working in tech',
  '/book': 'Books read, recommended, and on the list',
  '/experience': 'Software engineering roles and what I built along the way',
  '/manhwa': 'Reading now, recommendations, and the wishlist',
  '/photography': 'Everyday moments and photos from developer meetups',
  '/projects': 'Selected work, side projects, and engineering case studies',
  '/speaker': 'Developer meetups, talks, workshops, and mentoring',
}

export const GET: APIRoute<{ route: SeoRoute }> = async ({ props: { route } }) => {
  await fonts
  const canvas = createCanvas(SOCIAL_CARD_WIDTH, SOCIAL_CARD_HEIGHT)
  const ctx = canvas.getContext('2d')
  const inset = 72
  const maxWidth = SOCIAL_CARD_WIDTH - 2 * inset
  const title = socialCardTitle(route)

  ctx.fillStyle = '#FAFAF9'
  ctx.fillRect(0, 0, SOCIAL_CARD_WIDTH, SOCIAL_CARD_HEIGHT)
  ctx.fillStyle = '#161614'
  ctx.fillRect(inset, inset, 36, 36)
  ctx.fillStyle = '#FAFAF9'
  ctx.font = '24px "Archivo Black"'
  ctx.fillText('F', inset + 10, inset + 27)
  ctx.fillStyle = '#161614'
  ctx.font = '24px "Source Code Pro"'
  ctx.fillText('COLLECTED BY FALDI', inset + 54, inset + 27)

  let lines: string[]
  let size = 72
  const words = title.split(/\s+/)
  while (true) {
    ctx.font = `${size}px "Archivo Black"`
    lines = []
    for (const word of words) {
      const last = lines.length - 1
      const candidate = `${lines[last]} ${word}`
      if (last >= 0 && ctx.measureText(candidate).width <= maxWidth) lines[last] = candidate
      else lines.push(word)
    }
    if (lines.length <= 3 && lines.every((line) => ctx.measureText(line).width <= maxWidth)) break
    size -= 4
    if (size < 40) throw new Error(`Social card title is too long: ${route.path}`)
  }
  const leading = size * 1.06
  const firstBaseline = 320 - (lines.length - 1) * leading / 2
  lines.forEach((line, index) => ctx.fillText(line, inset, firstBaseline + index * leading))

  let subtitle = pageSubtitles[route.path] ?? (route.kind === 'blog' || route.kind === 'project'
    ? `${route.kind === 'blog' ? 'Writing' : 'Project'} by ${route.author ?? SITE_FULL_NAME}`
    : route.description)
  ctx.fillStyle = '#4A4947'
  ctx.font = '28px Manrope'
  while (ctx.measureText(subtitle).width > maxWidth) {
    subtitle = `${subtitle.slice(0, subtitle.lastIndexOf(' '))}…`
  }
  ctx.fillText(subtitle, inset, 460)

  ctx.fillStyle = '#161614'
  ctx.font = '24px "Source Code Pro"'
  ctx.fillText(new URL(SITE_URL).hostname, inset, 538)
  ctx.fillStyle = '#1C59A0'
  ctx.fillRect(inset, 550, 120, 8)

  return new Response(new Uint8Array(canvas.toBuffer('image/jpeg', 85)), {
    headers: { 'Content-Type': 'image/jpeg' },
  })
}
