/**
 * Company information shown across the site.
 *
 * Name, monogram and taglines come from the Sarga Bharath Industries logo. The bearing portfolio
 * is in bearings.ts. Do not add claims (years in
 * business, certifications, customer names, statistics) unless they have been confirmed by the company.
 */

export const company = {
  name: 'Sarga Bharath Industries Pvt. Ltd.',
  shortName: 'Sarga Bharath',
  // taglines as written on the logo
  motto: 'From Indian to Indians',
  tagline: 'Make in India | Built for the World',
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
export const whatsappLink = (message = 'Hello Sarga Bharath Industries, I would like to enquire about bearings.') =>
  `https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(message)}`
