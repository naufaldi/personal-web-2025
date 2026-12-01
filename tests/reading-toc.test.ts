import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { renderReading } from '../src/astro/lib/reading'

const CONTENT_DIRS = ['src/content/blogs', 'src/content/projects'].map(dir => path.join(process.cwd(), dir))
const EMPTY_ATX_HEADING_RE = /^[ ]{0,3}#{1,6}[ \t]*#*[ \t]*$/

function findEmptyHeadings(markdown: string): number[] {
  const lines = markdown.split(/\r?\n/)
  const found: number[] = []
  let fence: string | null = null
  lines.forEach((line, index) => {
    const marker = line.match(/^[ ]{0,3}(`{3,}|~{3,})/)?.[1]
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = null
      return
    }
    if (marker) { fence = marker; return }
    if (EMPTY_ATX_HEADING_RE.test(line)) found.push(index + 1)
  })
  return found
}

describe('reading table of contents', () => {
  test('skips headings with empty text and keeps valid heading anchors', async () => {
    const { html, headings } = await renderReading(['# Intro', '', '##   ', 'Body', '', '## Next step', '', '#   ', '', '### Detail'].join('\n'))
    expect(headings.map(({ text, slug }) => ({ text, slug }))).toEqual([
      { text: 'Intro', slug: 'intro' },
      { text: 'Next step', slug: 'next-step' },
      { text: 'Detail', slug: 'detail' },
    ])
    for (const { slug } of headings) expect(html).toContain(`id="${slug}"`)
  })

  test('preserves published section anchors when punctuation follows a space', async () => {
    const { html, headings } = await renderReading('### Disclaimer :\n\n### Disclaimer :\n\n### Other section')
    expect(headings.map(({ slug }) => slug)).toEqual(['disclaimer', 'disclaimer--1', 'other-section'])
    expect(html).toContain('<h3 id="disclaimer">Disclaimer :</h3>')
  })

  test('published Markdown sources contain no empty ATX headings', async () => {
    const offenders: string[] = []
    for (const dir of CONTENT_DIRS) {
      const files = (await readdir(dir).catch(() => [] as string[])).filter(file => /\.mdx?$/.test(file))
      for (const file of files) {
        for (const line of findEmptyHeadings(await readFile(path.join(dir, file), 'utf8'))) offenders.push(`${path.basename(dir)}/${file}:${line}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
