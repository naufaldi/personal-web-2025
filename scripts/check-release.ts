import { Server } from 'node:http'
import { serveNoJs } from './serve-nojs'

const browser = Bun.which('agent-browser')
if (!browser) throw new Error('Install agent-browser and Chromium before running the release check (see README).')

const testFiles = Array.from(new Bun.Glob('tests/*.test.ts').scanSync()).sort()
const browserTests = testFiles.filter(file => file.endsWith('.browser.test.ts'))
const staticTests = testFiles.filter(file => !file.endsWith('.browser.test.ts'))
const env: NodeJS.ProcessEnv = { ...process.env, AGENT_BROWSER_NAMESPACE: `release-${process.pid}` }
let task: Bun.Subprocess | undefined
let interrupted = false

function interrupt() {
  interrupted = true
  task?.kill()
}

async function run(args: string[], childEnv = env) {
  if (interrupted) throw new Error('Release check interrupted')
  task = Bun.spawn(args, { env: childEnv, stdout: 'inherit', stderr: 'inherit' })
  const code = await task.exited
  task = undefined
  if (code !== 0) throw new Error(`${args.slice(1).join(' ')} exited with code ${code}`)
}

async function waitForPreview(origin: string, scriptsDisabled = false) {
  const readyBy = Date.now() + 15_000
  while (Date.now() < readyBy && !interrupted) {
    const response = await fetch(`${origin}/photography`, { signal: AbortSignal.timeout(1000) }).catch(() => undefined)
    if (response) {
      const hasNoScriptPolicy = response.headers.get('content-security-policy') === "script-src 'none'"
      const body = await response.text()
      if (response.ok && hasNoScriptPolicy === scriptsDisabled && body.includes('data-photo-open')) return
    }
    await Bun.sleep(100)
  }
  throw new Error(`Release preview was not ready at ${origin}/photography`)
}

async function closeBrowsers(executable: string) {
  const code = await Bun.spawn([executable, 'close', '--all'], { env, stdout: 'ignore', stderr: 'inherit' }).exited
  if (code !== 0) throw new Error('Could not close the release check browser sessions')

  for (let attempt = 0; attempt < 20; attempt++) {
    const list = Bun.spawn([executable, 'session', 'list', '--json'], { env, stderr: 'inherit' })
    const result = await new Response(list.stdout).json() as { data: { sessions: unknown[] } }
    if (await list.exited === 0 && result.data.sessions.length === 0) return
    await Bun.sleep(100)
  }
  throw new Error('Release check browser sessions did not exit')
}

process.on('SIGINT', interrupt)
process.on('SIGTERM', interrupt)
let server: Awaited<ReturnType<typeof import('astro')['preview']>> | undefined
let noJs: ReturnType<typeof serveNoJs> | undefined
try {
  await run([process.execPath, 'run', 'build'], { UV_THREADPOOL_SIZE: '1', ...env })
  await run([process.execPath, 'test', ...staticTests])

  const { preview } = await import('astro')
  server = await preview({ server: { host: '127.0.0.1', port: 0, open: false } })
  noJs = serveNoJs(0)
  const address = 'server' in server && server.server instanceof Server ? server.server.address() : null
  const port = address && typeof address !== 'string' ? address.port : server.port
  if (!port) throw new Error('Astro preview did not report its bound TCP port')
  const origin = `http://127.0.0.1:${port}`
  const noJsOrigin = `http://127.0.0.1:${noJs.port}`
  await Promise.all([waitForPreview(origin), waitForPreview(noJsOrigin, true)])
  console.log(`Release previews ready: ${origin} and ${noJsOrigin} (no JavaScript)`)

  const testEnv = { ...env, MOTION_TEST_ORIGIN: origin, PROJECTS_INDEX_TEST_ORIGIN: origin, NOJS_TEST_ORIGIN: noJsOrigin }
  for (const file of browserTests) {
    try {
      await run([process.execPath, 'test', '--timeout', '30000', file], testEnv)
    } finally {
      await closeBrowsers(browser)
    }
  }
} finally {
  noJs?.stop(true)
  await server?.stop()
  process.off('SIGINT', interrupt)
  process.off('SIGTERM', interrupt)
}
