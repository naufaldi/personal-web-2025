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
