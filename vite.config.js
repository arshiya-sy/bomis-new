import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { PAGES_MODE, githubPages, pagesBase } from './scripts/github-pages.js'

// Local `npm run dev` / `npm run preview` only: serve POST /api/enquiry with
// the same code Vercel runs (api/enquiry.js → server/enquiry.js), reading the
// server-only settings from .env.local. Never part of the browser bundle.
function enquiryApi() {
  const attach = (server, mode) => {
    const env = loadEnv(mode, process.cwd(), '')
    for (const [k, v] of Object.entries(env)) if (!(k in process.env)) process.env[k] = v
    server.middlewares.use('/api/enquiry', async (req, res) => {
      const { handleEnquiry } = await import('./server/enquiry.js')
      handleEnquiry(req, res).catch(() => {
        res.statusCode = 500
        res.end('{"ok":false,"code":"server_error"}')
      })
    })
    // GET /api/instagram (api/instagram.js → server/instagram.js)
    server.middlewares.use('/api/instagram', async (req, res) => {
      const { handleInstagram } = await import('./server/instagram.js')
      handleInstagram(req, res).catch(() => {
        res.statusCode = 500
        res.end('{"ok":false}')
      })
    })
  }
  let mode = 'development'
  return {
    name: 'bomis-enquiry-api',
    configResolved(config) {
      mode = config.mode
    },
    configureServer(server) {
      attach(server, mode)
    },
    configurePreviewServer(server) {
      attach(server, mode)
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // `npm run build:pages` only. Vercel and `npm run build` never take this path.
  if (mode === PAGES_MODE) {
    const base = pagesBase()
    return { base, build: { outDir: 'dist-pages' }, plugins: [githubPages(base), react()] }
  }

  return { plugins: [react(), enquiryApi()] }
})
