import type { Faq } from './catalogue'
import { company } from './company'

/** General questions answered on the home page, from the brochure and the company's registration details. */
export const homeFaqs: Faq[] = [
  {
    q: 'What does Sarga Bharath Industries supply?',
    a: 'Precision mechanical components for industry: NBC bearings, timing belts and pulleys, rack and pinion systems, pillow blocks and bearing units, machine guideways and Value Tools cutting tools, along with CNC / VMC machining services from Hyperprecision Components.',
  },
  {
    q: 'Is Sarga Bharath Industries an authorised distributor of NBC bearings?',
    a: 'Yes. Sarga Bharath Industries is an Authorised Distributor of NBC Bearings, supplying ball, roller, needle and thrust bearings for bores from 5 mm to 500 mm and above.',
  },
  {
    q: 'Do you supply outside Bengaluru?',
    a: `Yes. The office is in Nagasandra, ${company.location}, and sales and service support is pan-India, so enquiries are welcome from manufacturers anywhere in the country.`,
  },
  {
    q: 'Can you help choose the right component for my machine?',
    a: 'Yes. Technical support covers requirement analysis, product selection and sizing, application engineering and commissioning support, so you can start from the application rather than a part number.',
  },
  {
    q: 'How do I request a quotation?',
    a: `Send the product, part number or size, the quantity and the application through the enquiry form, on WhatsApp at ${company.whatsapp.display}, or by email to ${company.email.display}. For machined components, share the drawing.`,
  },
  {
    q: 'Is the company registered under GST?',
    a: `Yes. The GSTIN is ${company.gst.number}, registered under the trade name ${company.gst.tradeName}. The registration details and certificate are on the Contact page.`,
  },
]
