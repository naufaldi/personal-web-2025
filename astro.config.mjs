import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  site: 'https://naufaldi.com',
  srcDir: './src/astro',
  output: 'static',
  devToolbar: { enabled: false },
  trailingSlash: 'never',
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  },
})
