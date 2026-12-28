/*
 * On-demand loading of the NBC tool pages. They carry the part number list, vehicle fitments and code tables, which
 * no other page needs. `loadedNbcPages` gives the module once it has arrived, so a page can render without waiting.
 */
type NbcPages = typeof import('./NbcToolPage')

let loaded: NbcPages | undefined

export const loadNbcPages = () => import('./NbcToolPage').then((pages) => (loaded = pages))
export const loadedNbcPages = () => loaded
