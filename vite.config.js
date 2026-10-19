import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// ─────────────────────────────────────────────────────────────
// Google Tag Manager safeguard (container GTM-NGS8F6GC)
//
// • index.html already contains the GTM snippets and is left as is.
// • Any OTHER HTML page Vite builds (e.g. a future admissions-2027.html
//   entry) that is missing GTM gets the official snippets inserted
//   right after <head> and <body>.
// • After every build, every .html file in dist/ (including plain files
//   copied from public/) is checked: it must load GTM exactly once.
//   Missing or duplicate GTM fails the build, so it can't ship by accident.
// ─────────────────────────────────────────────────────────────

const GTM_ID = 'GTM-NGS8F6GC'
const GTM_HEAD = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`
const GTM_BODY = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`

const count = (html, re) => (html.match(re) || []).length
const LOADER_RE = /googletagmanager\.com\/gtm\.js/g
const NOSCRIPT_RE = /googletagmanager\.com\/ns\.html/g

export function ensureGtm(html, name = 'page') {
  const loaders = count(html, LOADER_RE)
  if (loaders > 1) throw new Error(`[gtm] ${name}: GTM is installed ${loaders} times; keep exactly one.`)
  let out = html
  if (loaders === 0) out = out.replace(/<head(\s[^>]*)?>/i, (m) => `${m}\n${GTM_HEAD}`)
  if (count(out, NOSCRIPT_RE) === 0) out = out.replace(/<body(\s[^>]*)?>/i, (m) => `${m}\n${GTM_BODY}`)
  return out
}

function listHtml(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listHtml(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  )
}

export function checkBuiltHtml(outDir) {
  const problems = []
  for (const file of listHtml(outDir)) {
    const html = readFileSync(file, 'utf8')
    const loaders = count(html, LOADER_RE)
    const noscripts = count(html, NOSCRIPT_RE)
    if (loaders !== 1 || noscripts !== 1) {
      problems.push(`${file.slice(outDir.length + 1)}: GTM loader ×${loaders}, noscript ×${noscripts} (expected 1 and 1)`)
    }
  }
  return problems
}

function gtm() {
  let outDir = 'dist'
  return {
    name: 'bomis-gtm',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) => ensureGtm(html, ctx.filename),
    },
    closeBundle() {
      const problems = checkBuiltHtml(outDir)
      if (problems.length) {
        throw new Error(`[gtm] Google Tag Manager check failed:\n  ${problems.join('\n  ')}\nAdd the GTM snippets to those pages (see index.html).`)
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), gtm()],
})
