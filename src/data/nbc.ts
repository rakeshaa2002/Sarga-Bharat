import { BadgeCheck, CarFront, Droplets, Hash, ScanSearch, type LucideIcon } from 'lucide-react'
import { routes } from '../lib/routes'
import type { Faq } from './catalogue'

/*
 * NBC product information from the NBC Product Range Book (NEI Ltd, February 2023), supplied by the company as
 * NBC's authorised distributor. Statements about NBC are NBC's own and are attributed to it on the pages.
 *
 * This file is part of the main bundle, so it stays small. The part number list, vehicle fitments and code tables
 * are in nbc-numbers.ts, nbc-fitments.ts and nbc-codes.ts, which load with the NBC tool pages.
 */

export type NbcTypeId =
  | 'two-wheeler-sets'
  | 'ball'
  | 'ball-thrust'
  | 'clutch-release'
  | 'centre-joint'
  | 'wheel-hub'
  | 'miniature'
  | 'unit'
  | 'unit-r3'
  | 'cv-sets'
  | 'taper-roller'
  | 'cylindrical'
  | 'spherical'
  | 'spherical-plain'
  | 'spherical-thrust'
  | 'adapter-sleeve'

export interface NbcType {
  id: NbcTypeId
  name: string
  /** what the group holds, in one line */
  text: string
  /** true for groups that have no bearing type page of their own */
  extra?: boolean
}

/** The sixteen groups of the range book, most asked-for first. */
export const nbcTypes: NbcType[] = [
  { id: 'ball', name: 'Ball bearings', text: 'Deep groove, angular contact and self-aligning, including 60, 62, 63 and 64 series' },
  { id: 'taper-roller', name: 'Taper roller bearings', text: 'Metric 302, 303, 320, 322, 323 series and inch sizes' },
  { id: 'cylindrical', name: 'Cylindrical roller bearings', text: 'N, NU, NJ and NUP types' },
  { id: 'spherical', name: 'Spherical roller bearings', text: '213, 222, 223, 230, 231, 232, 240 and 241 series' },
  { id: 'unit', name: 'Unit bearings', text: 'UC inserts with UCP, UCF, UCFL and UCT housings' },
  { id: 'unit-r3', name: 'Unit bearings, triple-lip seal', text: 'UC, UCP, UCF, UCFL and UCT with the R3 seal for dust, water and slurry', extra: true },
  { id: 'wheel-hub', name: 'Wheel hub bearings', text: 'Car, utility vehicle and pick-up wheel bearings', extra: true },
  { id: 'clutch-release', name: 'Clutch release bearings', text: 'For cars, trucks, utility vehicles and tractors', extra: true },
  { id: 'two-wheeler-sets', name: 'Two-wheeler twin packs', text: 'Ball bearings packed in pairs for motorcycles and scooters', extra: true },
  { id: 'cv-sets', name: 'Commercial vehicle twin packs', text: 'Taper roller bearings packed in pairs for trucks and buses', extra: true },
  { id: 'centre-joint', name: 'Centre joint bearings', text: 'Propeller shaft support bearings', extra: true },
  { id: 'miniature', name: 'Miniature bearings', text: '3 mm to 9 mm bore, shielded or sealed', extra: true },
  { id: 'ball-thrust', name: 'Ball thrust bearings', text: '511, 512, 513 and 514 series' },
  { id: 'spherical-thrust', name: 'Spherical roller thrust bearings', text: '293 and 294 series' },
  { id: 'spherical-plain', name: 'Spherical plain bearings', text: 'GE series, 20 mm to 70 mm bore', extra: true },
  { id: 'adapter-sleeve', name: 'Adapter sleeves', text: 'H, HE and OH sleeves for bearings with a tapered bore', extra: true },
]

/** Finder address with a search or a type already applied. */
export const finderPath = ({ q, type }: { q?: string; type?: NbcTypeId }) => {
  const params = new URLSearchParams()
  if (q?.trim()) params.set('q', q.trim())
  if (type) params.set('type', type)
  const search = params.toString()
  return search ? `${routes.nbcNumbers}?${search}` : routes.nbcNumbers
}

/** Which group of the list holds each bearing type page's part numbers. */
export const numbersForBearing: Record<string, NbcTypeId | undefined> = {
  'deep-groove-ball': 'ball',
  'angular-contact-ball': 'ball',
  'self-aligning-ball': 'ball',
  'thrust-ball': 'ball-thrust',
  'cylindrical-roller': 'cylindrical',
  'spherical-roller': 'spherical',
  'tapered-roller': 'taper-roller',
  'spherical-roller-thrust': 'spherical-thrust',
}

export interface NbcTool {
  id: 'numbers' | 'vehicles' | 'codes' | 'grease'
  href: string
  icon: LucideIcon
  /** short name for tabs, menus and breadcrumbs */
  name: string
  title: string
  text: string
}

export const nbcTools: NbcTool[] = [
  {
    id: 'numbers',
    href: routes.nbcNumbers,
    icon: ScanSearch,
    name: 'Part numbers',
    title: 'Part Number Finder',
    text: 'Search more than 3,100 NBC part numbers, see the case quantity and send a list for quotation.',
  },
  {
    id: 'vehicles',
    href: routes.nbcVehicles,
    icon: CarFront,
    name: 'By vehicle',
    title: 'Bearings by Vehicle',
    text: 'Wheel, gearbox, engine and clutch bearings for two-wheelers, cars, utility vehicles, trucks and tractors.',
  },
  {
    id: 'codes',
    href: routes.nbcCodes,
    icon: Hash,
    name: 'Number codes',
    title: 'Prefix & Suffix Decoder',
    text: 'What ZZ, RSS, LLU, C3, W33 and the other letters in a bearing number mean.',
  },
  {
    id: 'grease',
    href: routes.nbcGrease,
    icon: Droplets,
    name: 'Grease',
    title: 'NBC Bearing Grease',
    text: 'AP3 lithium and gel greases in packs from 100 g to 180 kg.',
  },
]

/** Figures NBC gives for itself in the range book. */
export const nbcFacts = [
  { value: 1946, plain: true, label: 'Founded', text: "India's first bearing manufacturer" },
  { value: 250, suffix: ' million+', label: 'Bearings a year', text: 'From five manufacturing locations' },
  { value: 3100, suffix: '+', label: 'Variants', text: 'Ball, roller, unit and special bearings' },
  { value: 30, suffix: '+', label: 'Countries', text: 'Automotive, industrial, railway and aerospace customers' },
]

/** How to check a bearing with NBC's own app, as described in the range book. */
export const authenticitySteps = [
  { title: 'Install NBC Connect', text: "Download NBC's app, NBC Connect, from the Google Play Store." },
  { title: 'Choose the check', text: 'Open “Check Authenticity of NBC Bearing” in the app.' },
  { title: 'Scan the carton', text: 'Scan the QR code on the carton, or type in the unique code printed beside it.' },
]
export const authenticityIcon = BadgeCheck

export const GREASE_INTEREST = 'NBC Grease (AP3 / Gel)'

/* Questions shown on the tool pages; seo.ts publishes the same text as FAQ structured data. */

export const numberFaqs: Faq[] = [
  {
    q: 'How do I find an NBC bearing number?',
    a: 'Type the number printed on the old bearing or its carton, with or without spaces. If you only have part of it, such as 6205 or NU 210, the finder lists every NBC number that contains it. With no number at all, measure the bore, outside diameter and width and send them to us.',
  },
  {
    q: 'What is the NBC equivalent of a 6205-2RS bearing?',
    a: 'NBC usually marks two rubber seals as RSS or LLU rather than 2RS, so look for 6205LLU. In the same way 2Z, a metal shield on each side, is ZZ in NBC numbers, as in 6205ZZ. The finder makes these conversions for you.',
  },
  {
    q: 'What does the case quantity mean?',
    a: 'It is the number of pieces NBC packs in one full case of that part number. It helps when planning bulk orders. Smaller quantities can be asked for in the enquiry.',
  },
  {
    q: 'Can I download the NBC bearing catalogue as a PDF?',
    a: 'Yes. The NBC Product Range Book, February 2023 edition, is on this page as a 36-page PDF of 7.3 MB. It has the same part numbers and case quantities as the finder, along with the vehicle tables and number codes.',
  },
  {
    q: 'Are all these NBC part numbers in stock?',
    a: 'The list is the range published by NBC, not a stock list. Send us the numbers and quantities you need and we will confirm availability, price and delivery.',
  },
]

export const vehicleFaqs: Faq[] = [
  {
    q: 'How do I make sure a wheel bearing fits my vehicle?',
    a: 'Use the table to find the likely number, then compare it with the number on the bearing being replaced. Fitment can change with the model year, the brake system and the variant, so tell us the vehicle, year and position when you enquire.',
  },
  {
    q: 'Which bearing goes in a Maruti Swift front wheel?',
    a: 'The NBC range lists AU1118-2LLX2 for the Swift Dzire and Ritz front wheel, and AU1124-2LL as the front wheel hub bearing for Swift, Dzire and Ritz with ABS. Check the number on the old bearing before you order.',
  },
  {
    q: 'Do you supply bearings for tractors and commercial vehicles?',
    a: 'Yes. The NBC range covers transmission, gearbox, wheel and clutch release bearings for tractors, light and heavy commercial vehicles, along with twin packs of taper roller bearings.',
  },
]

export const codeFaqs: Faq[] = [
  {
    q: 'What is the difference between ZZ and RSS bearings?',
    a: 'ZZ bearings have a metal shield on each side, which keeps out larger particles and adds very little friction. RSS and LLU bearings have a rubber seal on each side, which protects better against fine dust and moisture.',
  },
  {
    q: 'What does C3 mean on a bearing?',
    a: 'C3 means the radial internal clearance is greater than normal. It leaves room for the rings to expand, so it is common where the inner ring runs hot or is a tight fit on the shaft, as in many electric motors.',
  },
  {
    q: 'How do I read the bore size from a bearing number?',
    a: 'On most metric bearings the last two digits of the basic number, multiplied by five, give the bore in millimetres from 04 upwards: 6205 has a 25 mm bore. The first four codes are fixed: 00 is 10 mm, 01 is 12 mm, 02 is 15 mm and 03 is 17 mm.',
  },
  {
    q: 'What does W33 mean on a spherical roller bearing?',
    a: 'W33 marks an annular groove and three lubrication holes in the outer ring, so the bearing can be greased from outside while it is running.',
  },
]

export const greaseFaqs: Faq[] = [
  {
    q: 'Which NBC grease should I use for bearings?',
    a: 'NBC describes AP3 as a lithium base grease of NLGI grade 3 for ball and roller bearings in vehicles, electric motors, pumps and general industry, and Gel grease as a multipurpose grease for light and heavy commercial bearing applications where water and rust protection matter. Follow the machine maker’s recommendation where there is one.',
  },
  {
    q: 'Can I mix a new grease with the old one?',
    a: 'It is best not to. NBC recommends cleaning the application area and removing all the old grease before changing to a new one, because different greases may not be compatible.',
  },
  {
    q: 'What pack sizes does NBC grease come in?',
    a: 'AP3 comes in 100 g, 200 g and 500 g packs and from 1 kg to 20 kg, with a 180 kg pack for large users. Gel comes in the same small packs and from 1 kg to 18 kg, also with a 180 kg pack.',
  },
]
