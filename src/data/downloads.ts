export interface Download {
  id: string
  title: string
  /** who publishes it, above the title */
  label: string
  text: string
  href: string
  /** name the file is saved under */
  fileName: string
  pages: number
  size: string
  /** cover picture in public/images/photos, 240 and 480 pixels wide */
  cover: string
  /** width / height of the cover picture */
  coverRatio: string
  coverAlt: string
}

/** The PDFs offered for download, in public/documents. Update `pages` and `size` when a file is replaced. */
export const brochure: Download = {
  id: 'brochure',
  title: 'Company Brochure',
  label: 'Sarga Bharat Industries',
  text: 'Our product lines, technical highlights, CNC\u00a0/\u00a0VMC machining services and the industries we serve.',
  href: '/documents/sarga-bharat-industries-brochure.pdf',
  fileName: 'Sarga-Bharat-Industries-Brochure.pdf',
  pages: 11,
  size: '3.8 MB',
  cover: 'cover-brochure',
  coverRatio: '1560 / 2023',
  coverAlt: 'Cover of the Sarga Bharat Industries brochure',
}

export const rangeBook: Download = {
  id: 'nbc-range-book',
  title: 'NBC Product Range Book',
  label: 'Published by NBC Bearings',
  text: 'NBC part numbers with case quantities, vehicle bearings, number codes and grease. February 2023 edition.',
  href: '/documents/nbc-product-range-book.pdf',
  fileName: 'NBC-Product-Range-Book.pdf',
  pages: 36,
  size: '7.3 MB',
  cover: 'cover-nbc-range-book',
  coverRatio: '1651 / 2339',
  coverAlt: 'Cover of the NBC Product Range Book',
}

export const downloads = [brochure, rangeBook]
