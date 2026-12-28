import { lazy, Suspense, useState } from 'react'
import type { NbcTool } from '../../data/nbc'
import { loadNbcPages, loadedNbcPages } from './load'

const LazyToolPage = lazy(async () => {
  try {
    return { default: (await loadNbcPages()).NbcToolPage }
  } catch {
    // the file is gone, usually because the site was updated since this tab was opened: load the page afresh
    window.location.reload()
    return new Promise<never>(() => {})
  }
})

/** One of the NBC tool pages, shown at once when its code is already here and after a short wait otherwise. */
export function NbcToolRoute({ tool }: { tool: NbcTool['id'] }) {
  // decided once per visit to the page, so the content is never swapped for the waiting state or the other way round
  const [ToolPage] = useState(() => loadedNbcPages()?.NbcToolPage)
  if (ToolPage) return <ToolPage tool={tool} />
  return (
    <Suspense
      fallback={
        <div className="on-dark min-h-[70vh] bg-navy-950" role="status">
          <span className="sr-only">Loading</span>
        </div>
      }
    >
      <LazyToolPage tool={tool} />
    </Suspense>
  )
}
