import { copyFile } from 'node:fs/promises'
import { buildSeoRoutes } from './seo-data'

const { routes } = await buildSeoRoutes()
const publicRoutes = routes.filter(route => route.path !== '/' && !route.noindex)
await Promise.all(publicRoutes.map(route => copyFile(`dist${route.path}/index.html`, `dist${route.path}.html`)))
console.log(`Preserved ${publicRoutes.length} HTML aliases.`)
