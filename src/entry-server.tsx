import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App'
import { SITE_URL, metaFor, pages } from './lib/seo'
import { loadNbcPages } from './pages/nbc/load'

// the NBC tool pages load on demand in the browser; here they have to be ready before rendering
await loadNbcPages()

/** Renders one page to HTML for the build-time pre-renderer (scripts/prerender.mjs). */
export function render(url: string) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}

export { SITE_URL, metaFor, pages }
