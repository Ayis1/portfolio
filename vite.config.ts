import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * GitHub Pages only serves files, so a visitor arriving straight at /about would get its 404 page.
 * Every route gets a copy of the app's page instead, and 404.html catches the rest.
 */
function everyRoute(): Plugin {
  return {
    name: 'every-route',
    apply: 'build',
    closeBundle() {
      const slugs = [...readFileSync('src/content.ts', 'utf8').matchAll(/slug: '([\w-]+)'/g)].map((m) => m[1])
      const routes = ['projects', 'about', ...slugs.map((slug) => `projects/${slug}`)]
      for (const route of routes) {
        mkdirSync(`dist/${route}`, { recursive: true })
        copyFileSync('dist/index.html', `dist/${route}/index.html`)
      }
      copyFileSync('dist/index.html', 'dist/404.html')
      // Lets GitHub Pages serve the files as they are, without running Jekyll on them
      writeFileSync('dist/.nojekyll', '')
    },
  }
}

export default defineConfig({
  // GitHub Pages serves the site from /portfolio/. The workflow sets this; locally it is the root.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), everyRoute()],
})
