import nodemailer, { type SendMailOptions } from 'nodemailer'
import { HttpError } from './http.js'

export interface Mail {
  to: string[]
  cc?: string[]
  subject: string
  /** plain text; the HTML version is made from it */
  body: string
  replyTo?: string
  fromName: string
  attachments?: { filename: string; content: Uint8Array }[]
}

let deliver: ((mail: SendMailOptions) => Promise<unknown>) | undefined
/** Used by the development server and the tests, which save messages instead of sending them. */
export function setMailer(send: (mail: SendMailOptions) => Promise<unknown>) {
  deliver = send
}

export const mailReady = () => Boolean(deliver || (process.env.SMTP_USER && process.env.SMTP_PASS))

function smtp() {
  const { SMTP_USER, SMTP_PASS } = process.env
  if (!SMTP_USER || !SMTP_PASS) throw new HttpError(503, 'Email is not connected yet. Add SMTP_USER and SMTP_PASS in the hosting settings (see README).')
  const port = Number(process.env.SMTP_PORT || 465)
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    // Google shows app passwords in groups of four; the spaces are not part of them
    auth: { user: SMTP_USER.trim(), pass: SMTP_PASS.replace(/\s/g, '') },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })
  return (mail: SendMailOptions) => transport.sendMail(mail)
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
function html(body: string): string {
  const paragraphs = escape(body)
    .replace(/\bhttps?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:#1b5faa">${url}</a>`)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px">${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#0f1d2e;max-width:600px">${paragraphs}</div>`
}

export async function sendMail(mail: Mail) {
  const send = deliver ?? smtp()
  const address = process.env.MAIL_FROM || process.env.SMTP_USER || 'crm@localhost'
  try {
    await send({
      from: { name: mail.fromName, address },
      to: mail.to,
      cc: mail.cc?.length ? mail.cc : undefined,
      replyTo: mail.replyTo || undefined,
      subject: mail.subject,
      text: mail.body,
      html: html(mail.body),
      attachments: mail.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content), contentType: 'application/pdf' })),
    })
  } catch (e) {
    const { code, message, responseCode } = e as { code?: string; message?: string; responseCode?: number }
    console.error('email failed', code, responseCode, message)
    if (code === 'EAUTH') throw new HttpError(502, 'The mail account refused the sign-in. Check SMTP_USER and SMTP_PASS; Gmail needs an app password.')
    if (code === 'EENVELOPE') throw new HttpError(502, 'The mail server did not accept that address.', 'to')
    throw new HttpError(502, 'The email could not be sent. Nothing was delivered; please try again.')
  }
}
