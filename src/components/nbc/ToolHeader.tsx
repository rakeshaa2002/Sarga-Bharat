import { m } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { NBC_BEARINGS_ID } from '../../data/catalogue'
import { nbcTools, type NbcTool } from '../../data/nbc'
import { categoryPath, routes } from '../../lib/routes'
import { PageHeader } from '../layout/PageHeader'
import { Container } from '../ui/Container'

/** Title band of an NBC tool page, with links to the other tools underneath. */
export function ToolHeader({ tool, title, subtitle, art }: { tool: NbcTool['id']; title: string; subtitle: string; art: ReactNode }) {
  const current = nbcTools.find((t) => t.id === tool)!
  const listRef = useRef<HTMLUListElement>(null)

  // on phones the tabs scroll sideways: bring the current one into view without moving the page
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('[aria-current]')
    if (!list || !active) return
    const box = active.getBoundingClientRect()
    list.scrollLeft += box.left + box.width / 2 - list.getBoundingClientRect().left - list.clientWidth / 2
  }, [tool])

  return (
    <>
      <PageHeader
        eyebrow="NBC Bearings · Authorised Distributor"
        title={title}
        subtitle={subtitle}
        crumbs={[{ label: 'Products', to: routes.products }, { label: 'NBC Bearings', to: categoryPath(NBC_BEARINGS_ID) }, { label: current.name }]}
        art={art}
      />
      <nav aria-label="NBC bearing tools" className="border-b border-steel-200 bg-white">
        <Container>
          <ul ref={listRef} className="-mx-4 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:-mx-5 sm:px-0">
            {nbcTools.map(({ id, href, icon: Icon, name }) => {
              const active = id === tool
              return (
                <li key={id} className="shrink-0">
                  <Link
                    to={href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex h-14 items-center gap-2 px-3 text-[15px] font-semibold whitespace-nowrap transition-colors sm:px-5 ${
                      active ? 'text-blue-700' : 'text-steel-600 hover:text-navy-900'
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.9} />
                    {name}
                    {active && (
                      <m.span
                        layoutId="nbc-tool-indicator"
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-orange-500 sm:inset-x-5"
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </Container>
      </nav>
    </>
  )
}
