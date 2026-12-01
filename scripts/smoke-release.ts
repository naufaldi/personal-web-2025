const [baseUrl, revision] = Bun.argv.slice(2)
if (!baseUrl || !/^[0-9a-f]{40}$/.test(revision ?? '')) {
  throw new Error('Usage: bun run deploy:smoke <site-origin> <full-git-sha>')
}

async function check(path: string, status: number) {
  const response = await fetch(new URL(path, baseUrl), {
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })
  if (response.status !== status) throw new Error(`${path}: expected HTTP ${status}, got ${response.status}`)
  return response
}

const marker = await check('/build-revision.json', 200)
if (!marker.headers.get('cache-control')?.split(',').some(value => value.trim().toLowerCase() === 'no-store')) {
  throw new Error('/build-revision.json: expected Cache-Control: no-store')
}
const deployed: unknown = await marker.json()
if (!deployed || typeof deployed !== 'object' || !('revision' in deployed) || deployed.revision !== revision) {
  throw new Error(`/build-revision.json: expected ${revision}, got ${JSON.stringify(deployed)}`)
}

const blogs = await check('/blogs', 200)
if (!(await blogs.text()).includes('rel="canonical" href="https://naufaldi.com/blogs"')) {
  throw new Error('/blogs: missing its production canonical URL')
}

const query = '?ref=a%2Fb&ref=2'
for (const path of ['/blogs/', '/blogs.html', '/blogs/index.html']) {
  const redirect = await check(`${path}${query}`, 307)
  const location = redirect.headers.get('location')
  if (!location || new URL(location, redirect.url).href !== new URL(`/blogs${query}`, baseUrl).href) {
    throw new Error(`${path}: expected a same-origin redirect to /blogs${query}, got ${location}`)
  }
}

for (const [path, snippet] of [
  ['/robots.txt', 'Sitemap: https://naufaldi.com/sitemap.xml'],
  ['/sitemap.xml', '<loc>https://naufaldi.com/blogs</loc>'],
  ['/llms.txt', 'https://naufaldi.com/blogs'],
]) {
  if (!(await (await check(path, 200)).text()).includes(snippet)) {
    throw new Error(`${path}: missing ${snippet}`)
  }
}

await check('/__release-smoke-missing__', 404)
console.log(`Verified ${revision}, /blogs, canonical redirects, crawler files and a hard 404.`)
