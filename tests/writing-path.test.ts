import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import fm from 'front-matter'

interface Frontmatter { title?: string; slug?: string; description?: string; category?: string; date?: string | Date }

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function publishedPosts() {
  const files = (await readdir('src/content/blogs')).filter(file => file.endsWith('.md'))
  const posts = await Promise.all(files.map(async file => fm<Frontmatter>(await readFile(`src/content/blogs/${file}`, 'utf8')).attributes))
  return posts
    .filter(post => post.slug && post.category !== 'draft' && !['coming-soon', 'community'].includes(post.slug.trim()) && post.title?.trim().toLowerCase() !== 'placeholder')
    .map(post => ({ slug: post.slug!.trim(), title: post.title!.trim(), time: new Date(post.date ?? '').getTime() }))
    .sort((first, second) => second.time - first.time)
}

const page = (path: string) => readFile(`dist${path === '/' ? '' : path}/index.html`, 'utf8')
const keepReading = (html: string) => html.match(/<nav class="reading-next[^"]*"[^>]*aria-label="Keep reading">([\s\S]*?)<\/nav>/)?.[1]

describe('writing path from home to a post and onward', () => {
  test('the homepage blog artifact names the newest published post', async () => {
    const [newest] = await publishedPosts()
    const home = await page('/')
    const blogArtifact = home.match(/<article[^>]*data-artifact="blog"[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? ''
    expect(blogArtifact).toContain('href="/blogs"')
    expect(blogArtifact).toContain(escapeHtml(newest!.title))
    expect(blogArtifact).toContain('Latest')
  })

  test('the blog board leads with the newest post and keeps the essays readers recognise', async () => {
    const [newest] = await publishedPosts()
    const blogs = await page('/blogs')
    const board = blogs.match(/<div class="archive-board writing-board"[\s\S]*?<\/figure>/)?.[0] ?? ''
    const hrefs = [...board.matchAll(/<a href="(\/blogs\/[^"]+)"/g)].map(match => match[1])
    expect(hrefs[0]).toBe(`/blogs/${newest!.slug}`)
    for (const slug of ['menulis-untuk-membuat-sejarah', 'reading-book', 'harus-ya-mahir-menuliskan-kode', 'pelajaran-yang-saya-dapatkan-saat-memberikan-mentorship-frontend']) {
      expect(hrefs).toContain(`/blogs/${slug}`)
    }
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })

  test('a post links to the next newer and older posts and back to the list', async () => {
    const posts = await publishedPosts()
    const middle = posts[Math.floor(posts.length / 2)]!
    const index = posts.indexOf(middle)
    const html = await page(`/blogs/${middle.slug}`)
    const nav = keepReading(html)
    expect(nav).toBeDefined()
    expect(nav).toMatch(new RegExp(`data-direction="newer"[^>]*href="/blogs/${posts[index - 1]!.slug}"|href="/blogs/${posts[index - 1]!.slug}"[^>]*data-direction="newer"`))
    expect(nav).toMatch(new RegExp(`data-direction="older"[^>]*href="/blogs/${posts[index + 1]!.slug}"|href="/blogs/${posts[index + 1]!.slug}"[^>]*data-direction="older"`))
    expect(html).toContain('href="/blogs">← All writing</a>')
    for (const [, href] of (nav ?? '').matchAll(/href="([^"]+)"/g)) expect(await Bun.file(`dist${href}/index.html`).exists()).toBe(true)
  })

  test('the newest and oldest posts only offer the side that exists', async () => {
    const posts = await publishedPosts()
    const newestNav = keepReading(await page(`/blogs/${posts[0]!.slug}`)) ?? ''
    const oldestNav = keepReading(await page(`/blogs/${posts[posts.length - 1]!.slug}`)) ?? ''
    expect(newestNav).not.toContain('data-direction="newer"')
    expect(newestNav).toContain(`href="/blogs/${posts[1]!.slug}"`)
    expect(oldestNav).not.toContain('data-direction="older"')
    expect(oldestNav).toContain(`href="/blogs/${posts[posts.length - 2]!.slug}"`)
  })
})
