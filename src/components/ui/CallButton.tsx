import { m } from 'framer-motion'
import { Phone } from 'lucide-react'
import { company } from '../../data/company'

/** Floating "call now" button, stacked above the WhatsApp button. It opens the phone dialer on phones. */
export function CallButton() {
  return (
    <m.a
      href={company.phone.href}
      aria-label={`Call us now, ${company.phone.display}`}
      initial={{ opacity: 0, scale: 0.6, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.95, type: 'spring', stiffness: 260, damping: 20 }}
      className="group fixed right-4 bottom-[5.5rem] z-40 flex items-center rounded-full bg-orange-600 p-3.5 text-white shadow-[0_10px_30px_-8px_rgb(194_65_12/0.55)] transition-[padding,background-color] duration-300 hover:bg-orange-700 focus-visible:outline-offset-4 sm:right-6 sm:bottom-[6.5rem] sm:hover:pr-5"
    >
      <Phone aria-hidden="true" className="relative size-7" strokeWidth={2} />
      <span className="relative hidden max-w-0 overflow-hidden text-[15px] font-semibold whitespace-nowrap transition-[max-width,margin] duration-300 group-hover:ml-2.5 group-hover:max-w-[10rem] group-focus-visible:ml-2.5 group-focus-visible:max-w-[10rem] sm:inline">
        Call now
      </span>
    </m.a>
  )
}
