/** Page addresses used across the site. */
export const routes = {
  home: '/',
  products: '/products',
  machining: '/cnc-machining',
  industries: '/industries',
  solutions: '/solutions',
  technologies: '/technologies',
  about: '/about',
  contact: '/contact',
  // tools built from the NBC range book, under the NBC bearings category
  nbcNumbers: '/products/nbc-bearings/part-numbers',
  nbcVehicles: '/products/nbc-bearings/by-vehicle',
  nbcCodes: '/products/nbc-bearings/codes',
  nbcGrease: '/products/nbc-bearings/grease',
} as const

/** Product category pages and bearing type pages share the /products/<id> address space. */
export const categoryPath = (id: string) => `/products/${id}`
export const bearingPath = (id: string) => `/products/${id}`
export const sectorPath = (id: string) => `/solutions/${id}`
export const technologyPath = (id: string) => `/technologies#tech-${id}`
export const industryPath = (id: string) => `/industries#industry-${id}`
