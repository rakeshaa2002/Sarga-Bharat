import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { productCategories, type ProductCategory } from '../../data/catalogue'
import { inViewStagger, staggerItem, shutterItem } from '../../lib/motion'
import { categoryPath, routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Photo } from '../ui/Photo'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

/** One product family: brochure photo, summary and the first items of its range. */
export function CategoryCard({ category, index, compact = false }: { category: ProductCategory; index: number; compact?: boolean }) {
  const { id, name, brand, brandNote, summary, image, imageAlt, range } = category
  return (
    <Link
      to={categoryPath(id)}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-steel-200 bg-white transition-[border-color,box-shadow,translate] duration-300 hover:border-blue-600/50 hover:shadow-raised"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-orange-500 transition-transform duration-500 group-hover:scale-x-100" />
      <span className={`relative block overflow-hidden bg-steel-100 ${compact ? 'aspect-[3/2]' : 'aspect-[4/3]'}`}>
        <Photo
          name={image}
          widths={[480, 800, 1200]}
          sizes="(min-width: 1240px) 390px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          alt={imageAlt}
          className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
        />
        {brand && (
          <span className="absolute top-3.5 left-3.5 rounded-md bg-navy-900/90 px-2.5 py-1.5 leading-tight text-white backdrop-blur-sm">
            <span className="block text-[10px] font-semibold tracking-wider text-cyan-400 uppercase">{brandNote}</span>
            <span className="block text-[13px] font-bold">{brand}</span>
          </span>
        )}
        <span aria-hidden="true" className="absolute top-3.5 right-3.5 rounded-sm bg-white/90 px-2 py-1 text-xs leading-none font-bold text-navy-900 tabular-nums backdrop-blur-sm">
          {String(index + 1).padStart(2, '0')}
        </span>
        <m.span aria-hidden="true" variants={shutterItem} className="absolute inset-0 z-20 origin-top bg-steel-200" />
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="block text-xl leading-snug font-bold text-navy-900 [font-stretch:88%] group-hover:text-blue-700">{name}</span>
        <span className="mt-2 block flex-1 text-sm leading-relaxed text-steel-600">{summary}</span>
        {!compact && (
          <span className="mt-4 flex flex-wrap gap-1.5">
            {range.slice(0, 3).map((item) => (
              <span key={item.name} className="rounded-sm bg-steel-100 px-2 py-1 text-xs font-medium text-navy-900">
                {item.name}
              </span>
            ))}
            {range.length > 3 && <span className="rounded-sm bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">+{range.length - 3} more</span>}
          </span>
        )}
        <span className="mt-5 inline-flex items-center gap-2 border-t border-steel-200 pt-4 text-sm font-semibold text-blue-700">
          View range
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </span>
    </Link>
  )
}

/** The six product families from the brochure cover. */
export function ProductCategories({ preview = false }: { preview?: boolean }) {
  return (
    <section id="products" aria-labelledby="products-title" className="border-b border-steel-200 bg-steel-50 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            id="products-title"
            eyebrow={preview ? 'What we supply' : 'Product range'}
            title={preview ? 'Our Product Range' : 'Six Product Lines, One Supplier'}
            subtitle="Precision mechanical components for machine builders, plants and maintenance teams across India."
            aside={
              preview ? (
                <ButtonLink to={routes.products} variant="secondary">
                  View all products <ArrowRight aria-hidden="true" className="size-4" />
                </ButtonLink>
              ) : undefined
            }
          />
        </Reveal>
        <m.ul {...inViewStagger} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productCategories.map((category, i) => (
            <m.li key={category.id} variants={staggerItem}>
              <CategoryCard category={category} index={i} />
            </m.li>
          ))}
        </m.ul>
      </Container>
    </section>
  )
}
