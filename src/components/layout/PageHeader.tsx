import { m } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ease } from '../../lib/motion'
import { Container } from '../ui/Container'

interface Crumb {
  label: string
  to?: string
}

/** Title band at the top of every inner page, with breadcrumbs back to the home page. */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  crumbs,
  art,
  children,
}: {
  title: string
  subtitle?: string
  /** short line above the title, e.g. a product family's tagline */
  eyebrow?: string
  crumbs: Crumb[]
  /** drawing shown beside the title on wide screens */
  art?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="on-dark relative overflow-hidden bg-navy-950 text-white">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_85%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(45_184_234/0.16),transparent)]"
      />
      <Container className={`relative py-12 sm:py-16 lg:py-20 ${art ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] xl:gap-16' : ''}`}>
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-steel-300">
              {[{ label: 'Home', to: '/' }, ...crumbs].map((c, i, all) => (
                <li key={c.label} className="flex items-center gap-1.5">
                  {c.to && i < all.length - 1 ? (
                    <Link to={c.to} className="transition-colors hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-white">
                      {c.label}
                    </span>
                  )}
                  {i < all.length - 1 && <ChevronRight aria-hidden="true" className="size-3.5 text-steel-400" />}
                </li>
              ))}
            </ol>
          </nav>
          {eyebrow && (
            <m.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="mt-6 text-base font-semibold text-orange-400 italic sm:text-lg"
            >
              {eyebrow}
            </m.p>
          )}
          <m.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: eyebrow ? 0.06 : 0, ease }}
            className={`max-w-3xl text-[2.25rem] leading-[1.08] font-bold tracking-[-0.02em] [font-stretch:82%] sm:text-[3rem] ${eyebrow ? 'mt-2' : 'mt-5'}`}
          >
            {title}
          </m.h1>
          {subtitle && (
            <m.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease }}
              className="mt-4 max-w-2xl text-lg leading-relaxed text-steel-300"
            >
              {subtitle}
            </m.p>
          )}
          {children}
        </div>
        {art && (
          <m.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="hidden lg:block"
          >
            {art}
          </m.div>
        )}
      </Container>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-1">
        <span className="flex-1 bg-[#ff9933]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#138808]" />
      </span>
    </section>
  )
}
