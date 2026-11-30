import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const BLOGS_DIR = path.join(process.cwd(), 'src/content/blogs')

const GHOST_SHARE_LINE_RE =
  /^Bagikan\[\]\(https:\/\/twitter\.com\/share\?(?:\\.|[^)])+ "Twitter"\)\[\]\(https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?(?:\\.|[^)])+ "Facebook"\)\[\]\(https:\/\/www\.linkedin\.com\/shareArticle\?(?:\\.|[^)])+ "LinkedIn"\)\[\]\(\/cdn-cgi\/l\/email-protection#[0-9a-f]+ "Email"\)$/

const GHOST_TOPIK_LINE_RE = /^Topik(?: \[[^\]]+\]\(\/tag\/[^)]+\))*$/

interface GhostFooterMatch {
  lineNumber: number
  line: string
}

function findGhostFooterMatches(markdown: string): GhostFooterMatch[] {
  const lines = markdown.split(/\r?\n/)
  const matches: GhostFooterMatch[] = []

  let fenceChar: '`' | '~' | null = null
  let fenceLen = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const fenceOpen = line.match(/^[ ]{0,3}(`{3,}|~{3,})/)

    if (!fenceChar) {
      if (fenceOpen) {
        const ch = fenceOpen[1][0] as '`' | '~'
        if (!(ch === '`' && line.slice(fenceOpen[0].length).includes('`'))) {
          fenceChar = ch
          fenceLen = fenceOpen[1].length
          continue
        }
      }
    } else {
      const closeRe = new RegExp(`^[ ]{0,3}${fenceChar}{${fenceLen},}[ \\t]*$`)
      if (closeRe.test(line)) {
        fenceChar = null
        fenceLen = 0
      }
      continue
    }

    if (!GHOST_SHARE_LINE_RE.test(line)) continue

    let nextNonEmptyIdx = i + 1
    while (nextNonEmptyIdx < lines.length && lines[nextNonEmptyIdx] === '') {
      nextNonEmptyIdx++
    }

    if (nextNonEmptyIdx < lines.length && GHOST_TOPIK_LINE_RE.test(lines[nextNonEmptyIdx])) {
      matches.push({ lineNumber: i + 1, line })
    }
  }

  return matches
}

describe('Blog markdown Ghost footer regression', () => {
  test('detects the old Ghost share/Topik footer outside fenced code blocks', () => {
    const sampleWithFooter = [
      '# Article',
      '',
      'Authentic closing paragraph.',
      '',
      'Bagikan[](https://twitter.com/share?text=Example&url=https://blog.naufaldi.com/example/ "Twitter")[](https://www.facebook.com/sharer/sharer.php?u=https://blog.naufaldi.com/example/ "Facebook")[](https://www.linkedin.com/shareArticle?mini=true&url=https://blog.naufaldi.com/example//&title=Example "LinkedIn")[](/cdn-cgi/l/email-protection#deadbeef "Email")',
      '',
      'Topik [Insight](/tag/insight/)',
      '',
      '[',
      '',
      '## Unrelated Post',
      '',
      'Excerpt…',
      '',
      '01 Jan 2025',
      '',
      '',
      '',
      '](/unrelated-post/)',
    ].join('\n')

    expect(findGhostFooterMatches(sampleWithFooter)).toHaveLength(1)

    const sampleWithBareTopik = [
      'Body text.',
      '',
      'Bagikan[](https://twitter.com/share?text=Example \\(Test\\)&url=https://blog.naufaldi.com/example/ "Twitter")[](https://www.facebook.com/sharer/sharer.php?u=https://blog.naufaldi.com/example/ "Facebook")[](https://www.linkedin.com/shareArticle?mini=true&url=https://blog.naufaldi.com/example//&title=Example \\(Test\\) "LinkedIn")[](/cdn-cgi/l/email-protection#0123abcd "Email")',
      '',
      'Topik',
    ].join('\r\n')

    expect(findGhostFooterMatches(sampleWithBareTopik)).toHaveLength(1)
  })

  test('ignores fenced code examples and legitimate share, tag, or email-protection links', () => {
    const safeMarkdown = [
      '# Legitimate Article',
      '',
      'Share via [Twitter](https://twitter.com/share?text=Hello) or browse [Insight](/tag/insight/).',
      '',
      '`npm install [[email protected]](/cdn-cgi/l/email-protection)`',
      '',
      '```markdown',
      'Bagikan[](https://twitter.com/share?text=Example&url=https://blog.naufaldi.com/example/ "Twitter")[](https://www.facebook.com/sharer/sharer.php?u=https://blog.naufaldi.com/example/ "Facebook")[](https://www.linkedin.com/shareArticle?mini=true&url=https://blog.naufaldi.com/example//&title=Example "LinkedIn")[](/cdn-cgi/l/email-protection#deadbeef "Email")',
      '',
      'Topik [Insight](/tag/insight/)',
      '```',
      '',
      '~~~md',
      'Bagikan[](https://twitter.com/share?text=Example&url=https://blog.naufaldi.com/example/ "Twitter")[](https://www.facebook.com/sharer/sharer.php?u=https://blog.naufaldi.com/example/ "Facebook")[](https://www.linkedin.com/shareArticle?mini=true&url=https://blog.naufaldi.com/example//&title=Example "LinkedIn")[](/cdn-cgi/l/email-protection#deadbeef "Email")',
      '',
      'Topik',
      '~~~',
    ].join('\n')

    expect(findGhostFooterMatches(safeMarkdown)).toEqual([])
  })

  test('no blog source file contains leftover Ghost share/Topik footer blocks', async () => {
    const files = (await readdir(BLOGS_DIR)).filter(file => file.endsWith('.md')).sort()
    expect(files.length).toBeGreaterThan(0)

    const offenders: string[] = []
    for (const file of files) {
      const content = await readFile(path.join(BLOGS_DIR, file), 'utf8')
      const matches = findGhostFooterMatches(content)
      if (matches.length > 0) {
        offenders.push(`${file}:${matches[0].lineNumber}`)
      }
    }

    expect(offenders).toEqual([])
  })
})

function proseLines(markdown: string): { lineNumber: number; line: string }[] {
  const result: { lineNumber: number; line: string }[] = []
  let fence: string | null = null
  markdown.split(/\r?\n/).forEach((line, index) => {
    const open = line.match(/^[ ]{0,3}(`{3,}|~{3,})/)
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length) fence = null
      return
    }
    if (open) {
      fence = open[1]
      return
    }
    result.push({ lineNumber: index + 1, line })
  })
  return result
}

async function findBlogOffenders(test: (line: string, full: string) => boolean, proseOnly = true) {
  const files = (await readdir(BLOGS_DIR)).filter(file => file.endsWith('.md')).sort()
  const offenders: string[] = []
  for (const file of files) {
    const content = await readFile(path.join(BLOGS_DIR, file), 'utf8')
    const lines = proseOnly
      ? proseLines(content)
      : content.split(/\r?\n/).map((line, index) => ({ lineNumber: index + 1, line }))
    for (const { lineNumber, line } of lines) {
      if (test(line, content)) offenders.push(`${file}:${lineNumber}`)
    }
  }
  return offenders
}

describe('Blog markdown imported-content regressions', () => {
  test('link destinations never start with a bare domain (#89)', async () => {
    const bareDomainLink = /\]\((?!https?:|mailto:|#|\/|\.)(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:[/?#][^)]*)?\)/i
    expect(bareDomainLink.test('[x](twitter.com/f2aldi)')).toBe(true)
    expect(bareDomainLink.test('[x](https://twitter.com/f2aldi)')).toBe(false)
    expect(bareDomainLink.test('[x](/blogs/some-article/)')).toBe(false)
    expect(await findBlogOffenders(line => bareDomainLink.test(line))).toEqual([])
  })

  test('no imported bookmark card is split across paragraphs (#90)', async () => {
    const splitOpen = (line: string) => line.trim() === '['
    const splitClose = (line: string) => /^\]\(\S+\)\s*$/.test(line)
    expect(await findBlogOffenders(line => splitOpen(line) || splitClose(line))).toEqual([])
  })

  test('no Cloudflare email-protection placeholder remains, including inside code (#91)', async () => {
    const placeholder = /email[\s\u00a0]protected|\/cdn-cgi\/l\/email-protection/
    // Unrecoverable: a third party's obfuscated address inside a quoted demo `mailto:`.
    // No source evidence of the original value exists, so it stays as imported.
    const knownUnrecoverable = ['menggunakan-gulp-untuk-membuat-reusable-component-di-html-css-dan-vanilla-js.md:210']
    const offenders = await findBlogOffenders(line => placeholder.test(line), false)
    expect(offenders.filter(entry => !knownUnrecoverable.includes(entry))).toEqual([])
  })
})
