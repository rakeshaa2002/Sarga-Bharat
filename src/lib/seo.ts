import { bearingProducts, solutionSectors } from '../data/bearings'
import { NBC_BEARINGS_ID, isNbcType, productCategories, type Faq } from '../data/catalogue'
import { rangeLabel } from '../data/enquiry'
import { homeFaqs } from '../data/faqs'
import { industries } from '../data/industries'
import { machining } from '../data/machining'
import { codeFaqs, greaseFaqs, nbcTools, numberFaqs, vehicleFaqs, type NbcTool } from '../data/nbc'
import { bearingPath, categoryPath, routes, sectorPath } from './routes'

/**
 * Page titles, descriptions, keywords and structured data. Search targeting: buyers across India, with
 * Bengaluru (Bangalore) as the company's base, e.g. "NBC bearings distributor Bengaluru", "timing belt
 * supplier India", "linear guideways India", "CNC machining services India".
 * Used by the in-app <Seo> component and by scripts/prerender.mjs, which writes them into static HTML.
 */

/** Public site address; override with VITE_SITE_URL in .env when a custom domain is added. */
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://sargabharatindustries.com').replace(/\/$/, '')

const ORGANIZATION_ID = `${SITE_URL}/#organization`

export interface PageMeta {
  path: string
  title: string
  description: string
  keywords?: string[]
  /** breadcrumb trail for structured data (home is added automatically) */
  crumbs?: { name: string; path: string }[]
  /** schema.org objects written into the page as JSON-LD */
  jsonLd?: Record<string, unknown>[]
  /** sitemap priority, where the page matters more than its depth suggests */
  priority?: number
}

const brandKeywords = ['Sarga Bharath Industries', 'Sarga Bharat Industries', 'Bengaluru', 'Bangalore', 'India']

const faqSchema = (faqs: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
})

const listSchema = (name: string, items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    url: SITE_URL + item.path,
  })),
})

const categoryMeta: Record<string, { title: string; description: string }> = {
  [NBC_BEARINGS_ID]: {
    title: 'NBC Bearings Authorised Distributor in Bengaluru, India | Sarga Bharath',
    description:
      'Authorised distributor of NBC bearings in Bengaluru: deep groove ball, angular contact, cylindrical, spherical, needle roller and thrust bearings, bore 5 mm to 500 mm+. Supplied across India.',
  },
  'timing-belts-pulleys': {
    title: 'Timing Belts & Pulleys Supplier in India | HTD, GT, AT, T5, T10 | Sarga Bharath',
    description:
      'Timing belts and timing pulleys in HTD, STD, RPP, AT and GT profiles, 2 to 14 mm pitch, widths up to 150 mm; pilot bore, taper lock and keyed pulleys. Sarga Bharath Industries, Bengaluru, supplying across India.',
  },
  'rack-and-pinion': {
    title: 'Rack and Pinion Supplier in India | Straight & Helical Gear Racks | Sarga Bharath',
    description:
      'Straight and helical racks and pinions, module 0.5 to 12, lengths up to 3,000 mm, hardened and ground up to DIN 6, for CNC machines, gantries and automation. Sarga Bharath Industries, Bengaluru, India.',
  },
  'pillow-block-bearing-units': {
    title: 'Pillow Block Bearings & Bearing Units Supplier in India | UCP, UCF, UCFL, UCT',
    description:
      'Pillow block and flange bearing units: UCP, UCPH, UCF, UCFC, UCFL, UCT and UCPA, bore 12 mm to 140 mm, in cast iron, ductile iron or pressed steel housings. Sarga Bharath Industries, Bengaluru, supplying across India.',
  },
  'machine-guideways': {
    title: 'Linear Guideways & Machine Tool Guideways Supplier in India | Sarga Bharath',
    description:
      'Ball and roller type linear guideways (LM guides) in accuracy classes C to UP, and hardened and ground box and slide ways for CNC, VMC and HMC machines. Sarga Bharath Industries, Bengaluru, India.',
  },
  'cutting-tools': {
    title: 'Carbide Cutting Tools Supplier in India | End Mills, Drills, Inserts | Value Tools',
    description:
      'Value Tools cutting tools: solid carbide end mills and drills, taps and thread mills, PCD / CBN inserts, milling cutters and boring tools, Ø 0.2 mm to 32 mm+, standard and special. Sarga Bharath Industries, Bengaluru.',
  },
}

const sectorMeta: Record<string, { title: string; description: string }> = {
  automotive: {
    title: 'Automotive Bearings Supplier in India | Wheel Hub & Tapered Roller Bearings',
    description:
      'Automotive bearings for two-wheelers, cars, commercial vehicles, tractors and EVs: wheel bearings and hub units, tapered roller assemblies, clutch release and water pump bearings. Sarga Bharath Industries, Bengaluru, supplying across India.',
  },
  industrial: {
    title: 'Industrial Bearings Supplier in India | Motor, Gearbox & Conveyor Bearings',
    description:
      'Industrial bearings for electric motors, gearboxes, conveyors, vibrating screens and heavy equipment, plus mounted bearing units. Sarga Bharath Industries, Bengaluru, supplying plants across India.',
  },
}

const nbc = productCategories.find((c) => c.id === NBC_BEARINGS_ID)!

const toolMeta: Record<NbcTool['id'], { title: string; description: string; keywords: string[]; jsonLd: Record<string, unknown>[] }> = {
  numbers: {
    title: 'NBC Bearing Number List & Part Finder | 6205, 6305, NU, UCP | India',
    description:
      'Search 3,100+ NBC bearing part numbers with case quantities: 60, 62 and 63 series ball, taper, cylindrical, spherical, UC unit, wheel hub and clutch bearings. Quotes from Sarga Bharath, Bengaluru.',
    keywords: ['NBC bearing number list', 'NBC bearing catalogue', 'NBC bearing catalogue PDF download', 'NBC bearing 6205', 'NBC 6305 bearing', 'NBC 6203 ZZ', 'NBC taper roller bearing 30205', 'NBC UCP 205', 'NBC 22220', 'bearing part number search India', 'NBC bearing price list enquiry'],
    jsonLd: [faqSchema(numberFaqs)],
  },
  vehicles: {
    title: 'Car, Bike & Tractor Bearings by Model | NBC Wheel & Clutch Bearings India',
    description:
      'NBC bearing numbers by vehicle: wheel, gearbox, engine and clutch release bearings for Maruti Suzuki, Tata, Mahindra, Hyundai, Honda, Hero, TVS, Ashok Leyland and tractors. Supplied across India.',
    keywords: ['wheel bearing number India', 'Maruti Swift wheel bearing', 'Wagon R wheel bearing', 'Tata Ace clutch release bearing', 'Mahindra Bolero wheel bearing', 'Activa bearing number', 'tractor bearings India', 'clutch release bearing', 'NBC automotive bearings'],
    jsonLd: [faqSchema(vehicleFaqs)],
  },
  codes: {
    title: 'Bearing Suffix & Prefix Meaning: ZZ, C3, LLU, RSS, W33 | NBC Decoder',
    description:
      'Decode NBC bearing numbers: what ZZ, RSS, LLU, C3, C4, W33, NR, K and other prefixes and suffixes mean, with bore size and bearing type. Free tool from Sarga Bharath Industries, Bengaluru.',
    keywords: ['bearing suffix meaning', 'bearing number meaning', 'what is C3 bearing', 'ZZ bearing meaning', 'LLU bearing meaning', 'RSS bearing', 'W33 bearing meaning', 'bearing number to bore size', 'NBC bearing codes'],
    jsonLd: [faqSchema(codeFaqs)],
  },
  grease: {
    title: 'NBC Bearing Grease Supplier in India | AP3 Lithium & Gel Grease Packs',
    description:
      'NBC AP3 lithium base grease (NLGI 3) and NBC Gel multipurpose grease for bearings, in 100 g to 180 kg packs. Pack sizes, uses and handling advice. Enquire with Sarga Bharath Industries, Bengaluru.',
    keywords: ['NBC grease', 'NBC AP3 grease', 'NBC gel grease', 'bearing grease supplier India', 'lithium grease NLGI 3', 'multipurpose bearing grease', 'NBC grease 1 kg'],
    jsonLd: [faqSchema(greaseFaqs)],
  },
}

export const pages: PageMeta[] = [
  {
    path: routes.home,
    title: 'Bearings & Precision Mechanical Components Supplier in India | Sarga Bharath',
    description:
      'Authorised NBC bearings distributor in Bengaluru. Timing belts and pulleys, rack and pinion, pillow blocks, linear guideways, cutting tools and CNC machining, supplied to manufacturers across India.',
    keywords: [
      'industrial components supplier India',
      'precision mechanical components',
      'NBC bearings distributor Bangalore',
      'bearing supplier India',
      'timing belts and pulleys',
      'rack and pinion',
      'pillow block bearings',
      'linear guideways',
      'cutting tools',
      'CNC machining services',
      ...brandKeywords,
    ],
    jsonLd: [
      faqSchema(homeFaqs),
      listSchema('Product range', [
        ...productCategories.map((c) => ({ name: c.name, path: categoryPath(c.id) })),
        { name: machining.name, path: routes.machining },
      ]),
    ],
  },
  {
    path: routes.products,
    title: 'Industrial Products: Bearings, Timing Belts, Guideways, Cutting Tools | Sarga Bharath',
    description:
      'NBC bearings, timing belts and pulleys, rack and pinion systems, pillow block bearing units, machine guideways and Value Tools cutting tools from Sarga Bharath Industries, Bengaluru. Supply across India.',
    keywords: [
      'industrial products supplier India',
      'power transmission products',
      'linear motion products',
      'bearings',
      'timing belts',
      'gear racks',
      'bearing units',
      'guideways',
      'carbide cutting tools',
      ...brandKeywords,
    ],
    crumbs: [{ name: 'Products', path: routes.products }],
    priority: 0.9,
    jsonLd: [listSchema('Industrial products', productCategories.map((c) => ({ name: c.name, path: categoryPath(c.id) })))],
  },
  ...productCategories.map((c) => ({
    path: categoryPath(c.id),
    title: categoryMeta[c.id]?.title ?? `${c.name} Supplier in India | Sarga Bharath`,
    description: categoryMeta[c.id]?.description ?? `${c.intro} Sarga Bharath Industries, Bengaluru, supplying across India.`,
    keywords: [...c.keywords, ...c.range.map(rangeLabel), ...brandKeywords],
    priority: 0.9,
    crumbs: [
      { name: 'Products', path: routes.products },
      { name: c.name, path: categoryPath(c.id) },
    ],
    jsonLd: [
      faqSchema(c.faqs),
      listSchema(
        c.name,
        c.id === NBC_BEARINGS_ID
          ? bearingProducts.map((b) => ({ name: b.name, path: bearingPath(b.id) }))
          : c.range.map((r) => ({ name: rangeLabel(r), path: categoryPath(c.id) })),
      ),
    ],
  })),
  ...nbcTools.map((t) => ({
    path: t.href,
    title: toolMeta[t.id].title,
    description: toolMeta[t.id].description,
    keywords: [...toolMeta[t.id].keywords, ...brandKeywords],
    priority: 0.8,
    crumbs: [
      { name: 'Products', path: routes.products },
      { name: nbc.name, path: categoryPath(nbc.id) },
      { name: t.name, path: t.href },
    ],
    jsonLd: toolMeta[t.id].jsonLd,
  })),
  ...bearingProducts.map((b) => ({
    path: bearingPath(b.id),
    title: `${b.name} Supplier in India | ${isNbcType(b.id) ? 'NBC Bearings | ' : ''}Sarga Bharath`,
    description: `${b.name}: ${b.summary} Enquire with Sarga Bharath Industries, authorised NBC bearings distributor in Bengaluru, for supply across India.`,
    keywords: [b.name, `${b.name} supplier India`, ...(isNbcType(b.id) ? [`NBC ${b.name}`] : []), ...nbc.keywords.slice(0, 3), ...brandKeywords],
    crumbs: [
      { name: 'Products', path: routes.products },
      { name: nbc.shortName, path: categoryPath(nbc.id) },
      { name: b.name, path: bearingPath(b.id) },
    ],
  })),
  {
    path: routes.machining,
    title: 'CNC & VMC Machining Services in India | Precision Machined Components',
    description:
      '3, 4 and 5-axis CNC milling, CNC turning with live tooling, jigs and fixtures and sub-assemblies by Hyperprecision Components, to ±0.005 mm, from prototype to production. Enquire with Sarga Bharath Industries, Bengaluru.',
    keywords: [...machining.keywords, ...machining.services.map((s) => s.name), ...brandKeywords],
    crumbs: [{ name: machining.shortName, path: routes.machining }],
    priority: 0.9,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: machining.name,
        serviceType: 'CNC machining',
        description: machining.intro,
        url: SITE_URL + routes.machining,
        provider: { '@id': ORGANIZATION_ID },
        areaServed: { '@type': 'Country', name: 'India' },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Machining services',
          itemListElement: machining.services.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.name, description: s.points.join('. ') },
          })),
        },
      },
      faqSchema(machining.faqs),
    ],
  },
  {
    path: routes.industries,
    title: 'Industries We Serve in India | Automotive, Machine Tools, Aerospace | Sarga Bharath',
    description:
      'Industrial components, precision machining and engineering solutions for automotive, machine tools, packaging, electronics, textile, medical, defence, aerospace, automation, oil and gas, and power industries across India.',
    keywords: [...industries.map((i) => `${i.name.toLowerCase()} industry components`), 'industrial components supplier India', ...brandKeywords],
    crumbs: [{ name: 'Industries', path: routes.industries }],
    jsonLd: [listSchema('Industries we serve', industries.map((i) => ({ name: i.name, path: routes.industries })))],
  },
  ...solutionSectors.map((s) => ({
    path: sectorPath(s.id),
    title: sectorMeta[s.id]?.title ?? `${s.title} in India | Sarga Bharath`,
    description: sectorMeta[s.id]?.description ?? s.intro,
    keywords: [...s.items, `${s.tabLabel.toLowerCase()} bearings India`, ...brandKeywords],
    crumbs: [
      { name: 'Industries', path: routes.industries },
      { name: s.title, path: sectorPath(s.id) },
    ],
  })),
  {
    path: routes.technologies,
    title: 'Insulated, Hybrid Ceramic & Sensor Bearings in India | Sarga Bharath',
    description:
      'Specialised bearing technologies: low-torque, electrically insulated, sensor-integrated, hybrid ceramic, corrosion-resistant and high-speed bearings. Sarga Bharath Industries, Bengaluru, serving India.',
    keywords: ['insulated bearings', 'hybrid ceramic bearings', 'sensor bearings', 'low torque bearings', 'corrosion resistant bearings', ...brandKeywords],
    crumbs: [{ name: 'Technologies', path: routes.technologies }],
  },
  {
    path: routes.about,
    title: 'About Sarga Bharath Industries | Industrial Products Distributor, Bengaluru',
    description:
      'Sarga Bharath Industries is a Bengaluru distributor of industrial products: an authorised NBC bearings distributor with ISO 9001:2015 quality management, pan-India sales and service support and an expert technical team.',
    keywords: ['industrial distributor Bengaluru', 'authorised NBC bearings distributor', 'ISO 9001:2015', 'pan-India supply', ...brandKeywords],
    crumbs: [{ name: 'About Us', path: routes.about }],
  },
  {
    path: routes.contact,
    title: 'Contact Sarga Bharath Industries, Bengaluru | Request a Quote on WhatsApp',
    description:
      'Request a quote for bearings, timing belts, rack and pinion, guideways, cutting tools or CNC machining. Call or WhatsApp +91 84314 66700. Office on Tumkur Road, Nagasandra, Bengaluru 560073; supply across India.',
    keywords: ['bearing supplier contact Bengaluru', 'request a quote', 'Nagasandra', 'Tumkur Road', 'Peenya', ...brandKeywords],
    crumbs: [{ name: 'Contact', path: routes.contact }],
  },
]

export const notFoundMeta: PageMeta = {
  path: '/404',
  title: 'Page Not Found | Sarga Bharath Industries',
  description: 'The page you were looking for could not be found. Browse our product range or contact our Bengaluru team.',
}

/** Solutions has no page of its own; it opens the first sector. */
export const metaFor = (path: string) =>
  pages.find((p) => p.path === (path === routes.solutions ? sectorPath(solutionSectors[0].id) : path)) ?? notFoundMeta
