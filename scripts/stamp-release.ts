import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'

const revision = execFileSync('git', ['rev-parse', '--verify', 'HEAD^{commit}'], { encoding: 'utf8' }).trim()
await writeFile('dist/build-revision.json', `${JSON.stringify({ revision })}\n`)
console.log(`Release revision: ${revision}`)
