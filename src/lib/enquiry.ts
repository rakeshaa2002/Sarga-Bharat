import type { EnquiryValues } from '../components/contact/validation'
import { whatsappLink } from '../data/company'

/** Formats an enquiry as a WhatsApp message; WhatsApp shows *text* in bold. */
export function enquiryMessage(v: EnquiryValues): string {
  const lines = [
    '*New enquiry from the website*',
    '',
    `*Name:* ${v.fullName.trim()}`,
    `*Company:* ${v.company.trim()}`,
    `*Email:* ${v.email.trim()}`,
    `*Phone:* ${v.phone.trim()}`,
    `*Interested in:* ${v.interest}`,
  ]
  if (v.quantity.trim()) lines.push(`*Quantity:* ${v.quantity.trim()}`)
  lines.push('', '*Requirement:*', v.message.trim())
  return lines.join('\n')
}

export interface SubmitResult {
  /** WhatsApp chat link carrying the enquiry; it is delivered when the visitor presses Send in WhatsApp */
  whatsappUrl: string
  /** false when the browser blocked the new tab, so the visitor has to open the link themselves */
  opened: boolean
  /** settles to true once the enquiry is also saved for the sales team (server/overview.ts) */
  saved: Promise<boolean>
}

/** Saves the enquiry as a lead in the CRM. WhatsApp works without it, so a failure is only reported back, never thrown. */
async function saveEnquiry(values: EnquiryValues, trap: string): Promise<boolean> {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, website: trap }),
      // finishes even if the visitor goes to WhatsApp and closes this page
      keepalive: true,
    })
    return res.ok
  } catch {
    return false
  }
}

/**
 * Saves an enquiry and sends it through WhatsApp by opening a chat with the sales number, pre-filled with the enquiry.
 * Call it synchronously from the submit handler: browsers only allow new tabs in response to a user action.
 * `trap` is the value of a field people can't see; only automated form fillers complete it.
 */
export function submitEnquiry(values: EnquiryValues, trap = ''): SubmitResult {
  const saved = saveEnquiry(values, trap)
  const whatsappUrl = whatsappLink(enquiryMessage(values))
  // "noopener" in the features string would make window.open return null even on success,
  // so the opener is cleared by hand to keep blocked-tab detection working.
  const tab = window.open(whatsappUrl, '_blank')
  if (tab) tab.opener = null
  return { whatsappUrl, opened: tab !== null, saved }
}
