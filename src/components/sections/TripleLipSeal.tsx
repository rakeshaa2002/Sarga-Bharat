import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { finderPath } from '../../data/nbc'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { SealArt } from '../ui/SealArt'

// from the unit bearing page of the NBC Product Range Book, February 2023
const points = [
  { title: 'Keeps contamination out', text: 'Three nitrile rubber lips, pressed into the outer ring, protect the bearing from dust, sand, water and slurry.' },
  { title: 'Stands up to wash-down', text: 'Tough enough for high-pressure wash-down in industrial use.' },
  { title: 'Longer between greasing', text: 'Less frequent re-lubrication lowers maintenance cost and helps avoid early replacement.' },
  { title: 'Holds under vibration', text: 'A balled set screw gives greater resistance to loosening.' },
  { title: 'Fits existing housings', text: 'Conforms to the ISO standard for UC-type bearings, so it is interchangeable.' },
  { title: 'Allows for misalignment', text: 'The spherical outside diameter of the insert seats in the housing and takes up misalignment.' },
]
const uses = ['Steel, casting and plating plants', 'Textile', 'Agriculture', 'Food processing', 'Washing units', 'Construction']

/** NBC's triple-lip (R3) seal option for unit bearings, on the pillow blocks page. */
export function TripleLipSeal() {
  return (
    <section aria-labelledby="r3-title" className="on-dark relative overflow-hidden bg-navy-950 py-16 text-white lg:py-24">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
      <Container className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal>
          <SealArt />
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">NBC unit bearings</p>
            <h2 id="r3-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[2.5rem]">
              Triple-Lip Seal (R3) for Dust, Water and Slurry
            </h2>
            <p className="mt-4 text-base leading-relaxed text-steel-300 sm:text-lg">
              An option for NBC set screw unit bearings that work in severe conditions. Look for R3 at the end of the number, as in UCP205 R3.
            </p>
          </Reveal>
          <m.dl {...inViewStagger} className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {points.map((p) => (
              <m.div key={p.title} variants={staggerItem} className="border-l-2 border-orange-500 pl-4">
                <dt className="text-base leading-snug font-bold">{p.title}</dt>
                <dd className="mt-1 text-[15px] leading-relaxed text-steel-300">{p.text}</dd>
              </m.div>
            ))}
          </m.dl>
          <Reveal>
            <p className="mt-8 text-[15px] leading-relaxed text-steel-300">
              <span className="font-bold text-white">Used in:</span> {uses.join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}. Supplied filled with a lithium based
              mineral oil grease for general industrial use.
            </p>
            <ButtonLink to={finderPath({ type: 'unit-r3' })} size="lg" className="mt-7">
              See R3 part numbers <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
