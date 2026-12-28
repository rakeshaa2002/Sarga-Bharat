import { bearingPath, categoryPath, routes, sectorPath } from '../lib/routes'
import { bearingProducts, solutionSectors } from './bearings'
import { NBC_BEARINGS_ID, productCategories } from './catalogue'
import { machining } from './machining'
import { nbcTools } from './nbc'

export interface NavLink {
  label: string
  href: string
}

export interface MegaGroup {
  title: string
  href: string
  /** small label above the title, e.g. the brand */
  eyebrow?: string
  links: NavLink[]
}

export interface NavItem extends NavLink {
  /** shown as an accordion in the mobile menu */
  children?: NavLink[]
  isMegaMenu?: boolean
}

const category = (id: string) => productCategories.find((c) => c.id === id)!

const categoryGroup = (id: string): MegaGroup => {
  const c = category(id)
  return {
    title: c.shortName,
    href: categoryPath(c.id),
    eyebrow: c.brand,
    links: c.range.map((r) => ({ label: r.code ? `${r.name} (${r.code})` : r.name, href: categoryPath(c.id) })),
  }
}

/** The Products mega menu: one column per entry, each holding one or two groups. */
export const productMegaMenu: MegaGroup[][] = [
  [
    {
      title: 'Bearings',
      href: categoryPath(NBC_BEARINGS_ID),
      eyebrow: 'NBC Bearings · Authorised Distributor',
      links: bearingProducts.map((b) => ({ label: b.name, href: bearingPath(b.id) })),
    },
  ],
  [categoryGroup('timing-belts-pulleys'), categoryGroup('rack-and-pinion'), categoryGroup('machine-guideways')],
  [categoryGroup('pillow-block-bearing-units'), categoryGroup('cutting-tools')],
  [
    {
      title: machining.shortName,
      href: routes.machining,
      eyebrow: machining.brand,
      links: machining.services.map((s) => ({ label: s.name, href: routes.machining })),
    },
    {
      title: 'Bearing solutions',
      href: routes.solutions,
      links: [
        ...solutionSectors.map((s) => ({ label: s.title, href: sectorPath(s.id) })),
        { label: 'Specialised bearing technologies', href: routes.technologies },
      ],
    },
  ],
]

export const navigation: NavItem[] = [
  { label: 'Home', href: routes.home },
  {
    label: 'Products',
    href: routes.products,
    isMegaMenu: true,
    children: [
      { label: 'All products', href: routes.products },
      ...productCategories.map((c) => ({ label: c.shortName, href: categoryPath(c.id) })),
      ...nbcTools.map((t) => ({ label: t.id === 'grease' ? t.title : `NBC ${t.title}`, href: t.href })),
    ],
  },
  { label: machining.shortName, href: routes.machining },
  {
    label: 'Industries',
    href: routes.industries,
    children: [
      { label: 'Industries we serve', href: routes.industries },
      ...solutionSectors.map((s) => ({ label: s.title, href: sectorPath(s.id) })),
      { label: 'Specialised bearing technologies', href: routes.technologies },
    ],
  },
  { label: 'About Us', href: routes.about },
  { label: 'Contact', href: routes.contact },
]

/** Pages that sit under a menu item without sharing its address. */
const alsoActive: Record<string, string[]> = {
  [routes.industries]: [routes.solutions, routes.technologies],
}

/** True when `pathname` belongs to the nav item (Home only matches exactly). */
export const isActive = (item: NavLink, pathname: string) => {
  if (item.href === '/') return pathname === '/'
  return [item.href, ...(alsoActive[item.href] ?? [])].some((href) => pathname === href || pathname.startsWith(href + '/'))
}
