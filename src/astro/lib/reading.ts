import type { Root, RootContent } from 'mdast'
import { createMarkdownProcessor, rehypeHeadingIds, type RehypePlugin } from '@astrojs/markdown-remark'

function normalizeHeadings() {
  return (tree: Root) => {
    const visit = (node: Root | RootContent) => {
      if (node.type === 'heading' && node.depth === 1) node.depth = 2
      if ('children' in node) node.children.forEach(visit)
    }
    visit(tree)
  }
}

const preservePublishedHeadingIds: RehypePlugin = () => {
  const assignHeadingIds = rehypeHeadingIds()
  return async (tree, file) => {
    const generatedHeadings = []
    for (const node of tree.children) {
      if (node.type === 'element' && /^h[1-6]$/.test(node.tagName) && typeof node.properties.id !== 'string') {
        generatedHeadings.push(node)
      }
    }
    await assignHeadingIds?.(tree, file, error => { if (error) throw error })
    // Astro 5 removed one trailing hyphen from generated slugs. Keep existing deep links working.
    for (const heading of generatedHeadings) {
      const id = heading.properties.id
      if (typeof id === 'string' && id.endsWith('-')) heading.properties.id = id.slice(0, -1)
    }
  }
}

const processor = createMarkdownProcessor({ gfm: true, remarkPlugins: [normalizeHeadings], rehypePlugins: [preservePublishedHeadingIds], smartypants: false, syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] }, shikiConfig: { theme: 'github-dark' } })
export async function renderReading(content: string) {
  const result = await (await processor).render(content)
  return { html: result.code, headings: result.metadata.headings.filter(heading => heading.depth <= 3 && heading.text.trim() !== '') }
}
