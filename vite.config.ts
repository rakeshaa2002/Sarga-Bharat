import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Runs the CRM's API (server/) inside the development server, as Vercel does in production, and opens every /admin
 * address with the admin page.
 */
function crm(): Plugin {
  return {
    name: 'crm-dev',
    apply: 'serve',
    configureServer(server) {
      Object.assign(process.env, { NODE_ENV: 'development' }, loadEnv('development', import.meta.dirname, ''))
      let started: Promise<unknown> | undefined
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0] ?? ''
        if (path.startsWith('/api/')) {
          try {
            started ??= server.ssrLoadModule('/server/dev.ts').then((dev) => dev.useLocalServices(process.env.CRM_DATA_DIR || '.data'))
            await started
            const app = await server.ssrLoadModule('/server/app.ts')
            await app.handle(req, res)
          } catch (e) {
            next(e)
          }
          return
        }
        if (/^\/admin(\/[^.]*)?$/.test(path)) req.url = '/admin/index.html'
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), crm()],
  // the website and the CRM are two pages, so visitors never download the CRM's code
  build: isSsrBuild ? {} : { rolldownOptions: { input: { main: 'index.html', admin: 'admin/index.html' } } },
}))
