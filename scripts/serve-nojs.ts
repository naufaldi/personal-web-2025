import { fileURLToPath } from 'node:url'

// Local verification fixture: serve the production build with all scripts blocked.
const root = fileURLToPath(new URL('../dist/', import.meta.url))
export const serveNoJs = (port: number) => Bun.serve({
  hostname: '127.0.0.1', port,
  async fetch(request) {
    const path = decodeURIComponent(new URL(request.url).pathname)
    if (path.includes('..')) return new Response('', { status: 400 })
    const relative = path.endsWith('/') ? `${path}index.html` : path.includes('.') ? path : `${path}/index.html`
    const file = Bun.file(root + relative)
    const exists = await file.exists()
    return new Response(exists ? file : Bun.file(root + '404.html'), {
      status: exists ? 200 : 404,
      headers: { 'Content-Security-Policy': "script-src 'none'" },
    })
  },
})

if (import.meta.main) serveNoJs(Number(process.env.NOJS_TEST_PORT ?? 4343))
