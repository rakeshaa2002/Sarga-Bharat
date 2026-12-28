import {
  BadgeCheck,
  Gem,
  Handshake,
  MapPinned,
  PackageCheck,
  Settings2,
  TrendingUp,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/**
 * Company information shown across the site.
 *
 * Name, monogram and the first two taglines come from the Sarga Bharath Industries logo. The profile,
 * credentials, capabilities and strengths are taken from the company brochure (December 2026). The product
 * portfolio is in catalogue.ts, bearings.ts, machining.ts and industries.ts. Do not add claims (years in
 * business, certifications, customer names, statistics) unless they have been confirmed by the company.
 */

export const company = {
  name: 'Sarga Bharath Industries Pvt. Ltd.',
  shortName: 'Sarga Bharath',
  // taglines as written on the logo
  motto: 'From Indian to Indians',
  tagline: 'Make in India | Built for the World',
  // lines from the company brochure
  strapline: 'Engineering Solutions. Empowering Industry.',
  headline: 'Your Trusted Partner for Precision Mechanical Components',
  aboutHeadline: 'Engineering Excellence. Together.',
  promise: 'Your Growth is Our Commitment',
  closing: 'Building a Stronger Industry Together',
  profile: [
    'Sarga Bharath Industries is a trusted distributor of high-quality industrial products, committed to delivering reliable solutions and exceptional service to manufacturers across India.',
    'With a strong focus on precision, performance and partnership, we bridge the gap between global technology and local industries.',
  ],
  // company statements, in the company's own words
  philosophy: 'Indian Roots. Shared Growth. Global Impact.',
  vision: 'To build a stronger India by empowering Indian manufacturers and taking Indian excellence to the world.',
  mission:
    'To bridge the gap between Indian manufacturers and global opportunities through trusted partnerships, quality solutions, and lasting relationships.',
  values:
    'We believe in integrity, trust, quality, innovation, and collective growth—creating value for every partner and progress for every generation.',
  location: 'Bengaluru',
  email: {
    display: 'sargabharatindustries@gmail.com',
    href: 'mailto:sargabharatindustries@gmail.com',
  },
  offices: [
    {
      title: 'Office (Bengaluru)',
      city: 'Bengaluru',
      lines: [
        'No. 20/2, V Revanna Building',
        'Tumkur Road, Renuka Devi Temple',
        'Chikkabidrakallu, Nagasandra',
        'Bengaluru 560073, Karnataka, India',
      ],
      mapUrl: 'https://maps.google.com/?q=Renuka+Devi+Temple+Tumkur+Road+Chikkabidrakallu+Nagasandra+Bengaluru+560073',
    },
  ],
  /** from the GST registration certificate (Form GST REG-06, issued 27/11/2026), as is the office address */
  gst: {
    number: '29IJRPR9988G1ZN',
    tradeName: 'Sarga Bharat Industries',
    legalName: 'E Ramanna',
    constitution: 'Proprietorship',
    type: 'Regular',
    issued: '27 November 2026',
    certificateUrl: '/documents/gst-registration-certificate.pdf',
  },
  phone: {
    display: '+91 84314 66700',
    href: 'tel:+918431466700',
  },
  whatsapp: {
    display: '+91 84314 66700',
    /** international format without "+" or spaces, as wa.me expects */
    number: '918431466700',
  },
} as const

/** Opens a WhatsApp chat with the sales team, optionally with a pre-filled message. */
export const whatsappLink = (message = 'Hello Sarga Bharath Industries, I would like to enquire about your products.') =>
  `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(message)}`

export interface Credential {
  icon: LucideIcon
  title: string
  text: string
}

/** The four credentials beside the company profile in the brochure. */
export const credentials: Credential[] = [
  { icon: BadgeCheck, title: 'ISO 9001:2015', text: 'Quality Management System' },
  { icon: MapPinned, title: 'Pan-India', text: 'Sales & Service Support' },
  { icon: Users, title: 'Expert Technical Team', text: 'Application & Integration Support' },
  { icon: Handshake, title: 'Strong Global Partnerships', text: 'with Leading OEMs' },
]

/** The three promises on the brochure cover. */
export const promises = ['Quality Products', 'Reliable Supply', 'Technical Support'] as const

export interface Capability {
  icon: LucideIcon
  title: string
  points: string[]
}

/** "Our Capabilities" from the brochure; the fourth column there (industries) is in industries.ts. */
export const capabilities: Capability[] = [
  {
    icon: PackageCheck,
    title: 'Product Distribution',
    points: ['Industrial components from global brands', 'Wide product portfolio', 'Reliable and timely supply'],
  },
  {
    icon: Wrench,
    title: 'Technical Support',
    points: ['Requirement analysis', 'Product selection and sizing', 'Application engineering', 'Commissioning support'],
  },
  {
    icon: Settings2,
    title: 'Value-Added Solutions',
    points: ['System integration', 'Customisation and assembly', 'Kitting and sub-assemblies', 'Lifecycle and after-sales support'],
  },
]

export interface SupportStep {
  title: string
  text: string
}

/** The Technical Support capability, as the four stages a requirement moves through. */
export const supportSteps: SupportStep[] = [
  {
    title: 'Requirement analysis',
    text: 'We start with the application: loads, speeds, duty cycle, space and the environment the component will run in.',
  },
  {
    title: 'Product selection & sizing',
    text: 'The right type, size, series and accuracy class are chosen from the portfolio, with alternatives where they exist.',
  },
  {
    title: 'Application engineering',
    text: 'Fits, mounting, lubrication and drive layout are reviewed so the component performs as intended on your machine.',
  },
  {
    title: 'Commissioning support',
    text: 'Support through installation and start-up, followed by lifecycle and after-sales support.',
  },
]

export interface Strength {
  icon: LucideIcon
  title: string
  text: string
}

/** "Our Strengths" from the brochure, each explained with the capabilities listed beside it. */
export const strengths: Strength[] = [
  {
    icon: Gem,
    title: 'Quality Products',
    text: 'Industrial components from established brands, including NBC bearings as an authorised distributor and Value Tools cutting tools.',
  },
  {
    icon: Handshake,
    title: 'Trusted Partnership',
    text: 'Reliable, timely supply and lasting relationships built on integrity, trust and quality.',
  },
  {
    icon: Wrench,
    title: 'Technical Expertise',
    text: 'Requirement analysis, product selection and sizing, application engineering and commissioning support.',
  },
  {
    icon: TrendingUp,
    title: 'Customer Growth',
    text: 'Value-added solutions such as kitting, sub-assemblies and lifecycle support that keep your production moving.',
  },
]
