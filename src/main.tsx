import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import './index.css'
import { nbcTools } from './data/nbc'
import { loadNbcPages } from './pages/nbc/load'

// Built pages arrive pre-rendered as static HTML (scripts/prerender.mjs) for search engines and link
// previews; the app attaches to that markup. In development the root is empty, so it renders fresh.
const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
const start = () => {
  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}

// The NBC tool pages are a separate download. When a visit starts on one of them, fetch it first so that React finds
// the same content as the pre-rendered page. If it can't be fetched, the pre-rendered page stays as it is.
const path = window.location.pathname.replace(/\/$/, '')
if (nbcTools.some((tool) => tool.href === path)) loadNbcPages().then(start, () => {})
else start()
