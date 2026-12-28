import { m } from 'framer-motion'
import { ArrowRight, Search } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { finderPath, nbcTools } from '../../data/nbc'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { loadNbcPages } from '../../pages/nbc/load'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'

const examples = ['6205', '6305 2RS', 'UCP 205', 'NU 210', '22220']

/** Part number search and links to the NBC tools, on the NBC bearings page. */
export function NbcTools() {
  const uid = useId()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  // fetch the tool pages once this page has settled, so that opening one is immediate
  useEffect(() => {
    const timer = window.setTimeout(() => void loadNbcPages().catch(() => {}), 2500)
    return () => window.clearTimeout(timer)
  }, [])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    navigate(finderPath({ q: query }))
  }

  return (
    <section id="find" aria-labelledby={`${uid}-title`} className="on-dark relative scroll-mt-20 overflow-hidden bg-navy-900 py-16 text-white lg:py-24">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal>
          <p className="eyebrow">Know the number?</p>
          <h2 id={`${uid}-title`} className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[2.5rem]">
            Find Your NBC Bearing
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-steel-300 sm:text-lg">
            More than 3,100 NBC part numbers, with case quantities. Type what is printed on the old bearing, or only part of it.
          </p>
          <form role="search" onSubmit={onSubmit} className="mt-7 flex max-w-md">
            <div className="relative flex-1">
              <label htmlFor={`${uid}-q`} className="sr-only">
                NBC bearing number
              </label>
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-steel-400" />
              <input
                id={`${uid}-q`}
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 6205 ZZ C3"
                className="h-13 w-full rounded-l bg-white pr-4 pl-11 text-base font-semibold text-navy-900 placeholder:font-normal placeholder:text-steel-400 focus-visible:outline-offset-0"
              />
            </div>
            <Button type="submit" className="h-13 rounded-l-none px-6">
              Find
            </Button>
          </form>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-steel-300">Try</span>
            {examples.map((example) => (
              <Link
                key={example}
                to={finderPath({ q: example })}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium transition-colors hover:border-cyan-400 hover:bg-white/20"
              >
                {example}
              </Link>
            ))}
          </p>
        </Reveal>

        <m.ul {...inViewStagger} className="grid gap-4 sm:grid-cols-2">
          {nbcTools.map(({ id, href, icon: Icon, title, text }) => (
            <m.li key={id} variants={staggerItem}>
              <Link
                to={href}
                className="group flex h-full flex-col rounded-lg border border-white/10 bg-white/[0.05] p-6 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.09]"
              >
                <span className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-md bg-white/10 text-cyan-400 ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <ArrowRight aria-hidden="true" className="size-5 text-steel-400 transition-[color,translate] duration-300 group-hover:translate-x-1 group-hover:text-orange-400" />
                </span>
                <span className="mt-5 block text-lg leading-snug font-bold">{title}</span>
                <span className="mt-1.5 block text-[15px] leading-relaxed text-steel-300">{text}</span>
              </Link>
            </m.li>
          ))}
        </m.ul>
      </Container>
    </section>
  )
}
