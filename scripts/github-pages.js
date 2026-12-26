// GitHub Pages preview only: used by `npm run build:pages`, never by the
// normal build that Vercel runs.
//
// Pages serves the site from /<repository>/ instead of /, so this:
// • puts that folder in front of the site's own paths ("/images/…", "/about");
// • writes a real page for /about and /sports, plus 404.html, so opening or
//   refreshing them directly works (Vercel does this with vercel.json);
// • asks search engines not to list the preview, and leaves out Google Tag
//   Manager so preview visits are not counted as real ones;
// • stops the build if any path was missed.
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const PAGES_MODE = 'github-pages'
const PAGES = ['about', 'sports']
const FOLDERS = 'images|videos|fonts'

// GitHub Actions provides GITHUB_REPOSITORY as "owner/name".
export function pagesBase() {
  const name = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || 'bomis-new'
  return `/${name}/`
}

export function githubPages(base) {
  let outDir

  return {
    name: 'bomis-github-pages',
    apply: 'build',
    enforce: 'pre',

    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },

    // CSS and index.html assets are already handled by Vite's `base`.
    transform(code, id) {
      if (!/\/src\/.*\.jsx?$/.test(id.split('?')[0])) return null
      const out = code
        // '/images/a.webp' and each entry of a srcSet list
        .replace(new RegExp(`(["'\`]|, )/(?=(?:${FOLDERS})/)`, 'g'), `$1${base}`)
        // '/about' and '/sports', both as links and where App.jsx reads the route
        .replace(new RegExp(`(["'\`])/(${PAGES.join('|')})\\1`, 'g'), `$1${base}$2$1`)
        // links to the homepage, or to a section of it ('/#contact'), and the
        // header's current="/" that marks the active page
        .replace(/((?:href|current)(?:=|: ))(["'])\/(#[\w-]+)?\2/g, `$1$2${base}$3$2`)
      return out === code ? null : { code: out, map: null }
    },

    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace(/\s*<!-- (Google Tag Manager[^>]*?) -->[\s\S]*?<!-- End \1 -->/g, '')
          .replace('</title>', '</title>\n    <meta name="robots" content="noindex" />'),
    },

    closeBundle() {
      const index = join(outDir, 'index.html')
      if (readFileSync(index, 'utf8').includes('googletagmanager')) {
        throw new Error('GitHub Pages build: Google Tag Manager is still in index.html')
      }

      const missed = new RegExp(`["'\`(=]/(?:${FOLDERS})/|, /(?:${FOLDERS})/`)
      for (const file of readdirSync(join(outDir, 'assets'))) {
        if (!/\.(js|css)$/.test(file)) continue
        const found = readFileSync(join(outDir, 'assets', file), 'utf8').match(missed)
        if (found) throw new Error(`GitHub Pages build: ${file} still has a path starting ${found[0]}`)
      }

      copyFileSync(index, join(outDir, '404.html'))
      for (const page of PAGES) {
        mkdirSync(join(outDir, page), { recursive: true })
        copyFileSync(index, join(outDir, page, 'index.html'))
      }
    },
  }
}
