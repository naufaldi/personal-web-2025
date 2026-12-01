import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'

const revision = execFileSync('git', ['rev-parse', '--verify', 'HEAD^{commit}'], { encoding: 'utf8' }).trim()
const headers = await readFile('public/_headers', 'utf8')
await writeFile('dist/_headers', `${headers}\nhttps://naufaldi.com/*\n  Strict-Transport-Security: max-age=86400\n`)
await writeFile('dist/build-revision.json', `${JSON.stringify({ revision })}\n`)
console.log(`Release revision: ${revision}`)
