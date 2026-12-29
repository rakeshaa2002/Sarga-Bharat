import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, degrees, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from 'pdf-lib'
import { DOC_NAME, STATES, amountInWords, computeTotals, formatDate, rupees, type CrmDocument, type Settings } from '../shared/crm.js'
import { FONT_BOLD, FONT_REGULAR, LOGO } from './assets.js'

const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)
const NAVY = hex('#0b2545')
const INK = hex('#0f1d2e')
const GREY = hex('#5a6878')
const RULE = hex('#c4ceda')
const TINT = hex('#eef2f6')
const ORANGE = hex('#c84d0e')

const W = 595.28
const H = 841.89
const M = 36
const RIGHT = W - M
const BOTTOM = 52

type Align = 'left' | 'right' | 'center'
interface Style {
  size?: number
  bold?: boolean
  color?: RGB
  align?: Align
  /** width to align in or wrap to */
  width?: number
}

/** A4 page writer working down from the top edge. */
class Sheet {
  pdf: PDFDocument
  regular: PDFFont
  bold: PDFFont
  page!: PDFPage
  y = 0
  known: Set<number>
  constructor(pdf: PDFDocument, regular: PDFFont, bold: PDFFont) {
    this.pdf = pdf
    this.regular = regular
    this.bold = bold
    this.known = new Set(regular.getCharacterSet())
  }
  add() {
    this.page = this.pdf.addPage([W, H])
    this.y = M
  }
  /** The fonts hold Latin letters only; anything else would print as an empty box. */
  clean(s: string) {
    return Array.from(s.normalize('NFC'), (c) => (c === '\n' || this.known.has(c.codePointAt(0)!) ? c : '?')).join('')
  }
  wrap(s: string, width: number, size: number, font: PDFFont): string[] {
    const out: string[] = []
    for (const paragraph of this.clean(s).split('\n')) {
      let line = ''
      for (let word of paragraph.split(' ')) {
        const next = line ? `${line} ${word}` : word
        if (font.widthOfTextAtSize(next, size) <= width) {
          line = next
          continue
        }
        if (line) out.push(line)
        // a single word wider than the column is broken where it has to be
        while (font.widthOfTextAtSize(word, size) > width && word.length > 1) {
          let n = word.length - 1
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--
          out.push(word.slice(0, n))
          word = word.slice(n)
        }
        line = word
      }
      out.push(line)
    }
    return out
  }
  /** Writes text with its top at `y`; returns the y below it. */
  text(s: string, x: number, y: number, { size = 9, bold = false, color = INK, align = 'left', width }: Style = {}): number {
    const font = bold ? this.bold : this.regular
    const leading = size * 1.32
    const lines = s.split('\n').flatMap((l) => (width ? this.wrap(l, width, size, font) : [this.clean(l)]))
    for (const line of lines) {
      const w = align === 'left' ? 0 : font.widthOfTextAtSize(line, size)
      const at = align === 'right' ? x + (width ?? 0) - w : align === 'center' ? x + ((width ?? 0) - w) / 2 : x
      this.page.drawText(line, { x: at, y: H - y - size * 0.95, size, font, color })
      y += leading
    }
    return y
  }
  /** One line that is made smaller, never wrapped, when a figure is too long for its column. */
  figure(s: string, x: number, y: number, width: number, align: Align, size = 9) {
    const fitted = Math.min(size, (size * width) / Math.max(this.regular.widthOfTextAtSize(this.clean(s), size), 1))
    const w = this.regular.widthOfTextAtSize(this.clean(s), fitted)
    this.text(s, align === 'right' ? x + width - w : x, y + (size - fitted) * 0.95, { size: fitted })
  }
  height(s: string, width: number, size = 9, bold = false) {
    return s.split('\n').flatMap((l) => this.wrap(l, width, size, bold ? this.bold : this.regular)).length * size * 1.32
  }
  box(x: number, y: number, w: number, h: number, color: RGB) {
    this.page.drawRectangle({ x, y: H - y - h, width: w, height: h, color })
  }
  rule(y: number, x = M, x2 = RIGHT, color = RULE, thickness = 0.6) {
    this.page.drawLine({ start: { x, y: H - y }, end: { x: x2, y: H - y }, color, thickness })
  }
}

interface Column {
  title: string
  width: number
  align: Align
}

/** Lays out a quotation or tax invoice on A4. */
export async function documentPdf(d: CrmDocument, s: Settings): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const [regular, bold, logo] = await Promise.all([pdf.embedFont(FONT_REGULAR), pdf.embedFont(FONT_BOLD), pdf.embedPng(LOGO.png)])
  const o = new Sheet(pdf, regular, bold)
  const invoice = d.kind === 'invoice'
  const interState = d.place_of_supply !== s.state_code
  const t = computeTotals(d.lines, interState)
  const number = d.number ?? 'Draft'
  pdf.setTitle(`${DOC_NAME[d.kind]} ${number}`)
  pdf.setAuthor(s.name)
  pdf.setCreator(s.name)
  pdf.setProducer(s.name)

  firstPage(o, logo, d, s, number)

  /* ---- items ---- */
  const anyDiscount = d.lines.some((l) => l.discount > 0)
  const columns: Column[] = [
    { title: '#', width: 26, align: 'left' },
    { title: 'Description', width: 0, align: 'left' },
    { title: 'HSN/SAC', width: 48, align: 'left' },
    { title: 'Qty', width: 58, align: 'right' },
    { title: 'Rate (₹)', width: 62, align: 'right' },
    ...(anyDiscount ? [{ title: 'Disc.', width: 42, align: 'right' as const }] : []),
    { title: 'GST', width: 34, align: 'right' },
    { title: 'Taxable (₹)', width: 74, align: 'right' },
  ]
  columns[1].width = RIGHT - M - columns.reduce((a, c) => a + c.width, 0)
  const PAD = 5
  const xs = columns.map((_, i) => M + columns.slice(0, i).reduce((a, c) => a + c.width, 0))
  const head = () => {
    o.box(M, o.y, RIGHT - M, 18, NAVY)
    columns.forEach((c, i) => o.text(c.title, xs[i] + PAD, o.y + 4.5, { size: 7.5, bold: true, color: rgb(1, 1, 1), align: c.align, width: c.width - PAD * 2 }))
    o.y += 18
  }
  const newPage = () => {
    o.add()
    o.text(`${DOC_NAME[d.kind]} ${number}`, M, o.y, { bold: true, color: NAVY })
    o.text('continued', M, o.y, { size: 8, color: GREY, align: 'right', width: RIGHT - M })
    o.y += 20
  }
  /** Starts a new page when `h` more points won't fit; tells whether it did. */
  const need = (h: number) => {
    if (o.y + h <= H - BOTTOM) return false
    newPage()
    return true
  }

  head()
  d.lines.forEach((l, i) => {
    const width = columns[1].width - PAD * 2
    const part = l.part_no ? `Part no. ${l.part_no}` : ''
    const h = o.height(l.description, width, 9, true) + (part ? o.height(part, width, 8) : 0) + 9
    if (need(h)) head()
    const y = o.y + 4.5
    const values = [
      String(i + 1),
      '',
      l.hsn,
      `${l.qty.toLocaleString('en-IN', { maximumFractionDigits: 3 })} ${l.unit}`,
      rupees(l.rate),
      ...(anyDiscount ? [l.discount ? `${l.discount}%` : '–'] : []),
      `${l.gst}%`,
      rupees(t.lines[i].taxable),
    ]
    values.forEach((v, c) => c !== 1 && o.figure(v, xs[c] + PAD, y, columns[c].width - PAD * 2, columns[c].align))
    const below = o.text(l.description, xs[1] + PAD, y, { bold: true, width })
    if (part) o.text(part, xs[1] + PAD, below, { size: 8, color: GREY, width })
    o.y += h
    o.rule(o.y)
  })

  /* ---- totals ---- */
  const half = (RIGHT - M) / 2
  const sums: [string, number][] = [
    ...(t.discount ? ([['Amount before discount', t.gross], ['Discount', -t.discount]] as [string, number][]) : []),
    ['Taxable value', t.taxable],
    ...((interState ? [['IGST', t.igst]] : [['CGST', t.cgst], ['SGST', t.sgst]]) as [string, number][]),
    ...(t.round_off ? ([['Round off', t.round_off]] as [string, number][]) : []),
  ]
  need(sums.length * 14 + 62)
  o.y += 10
  const top = o.y
  const tx = M + half + 34
  const tw = RIGHT - tx
  for (const [label, value] of sums) {
    o.text(label, tx, o.y, { color: GREY })
    o.text(rupees(value), tx, o.y, { align: 'right', width: tw })
    o.y += 14
  }
  o.y += 2
  o.box(tx - 8, o.y, tw + 8, 24, TINT)
  o.text('Total', tx, o.y + 6, { size: 11, bold: true, color: NAVY })
  o.text(`₹ ${rupees(t.total)}`, tx, o.y + 6, { size: 11, bold: true, color: NAVY, align: 'right', width: tw - 6 })
  o.y += 24
  let left = o.text('Amount in words', M, top, { size: 7.5, bold: true, color: GREY })
  left = o.text(amountInWords(t.total), M, left + 1, { bold: true, width: half })
  if (invoice) left = o.text('Tax payable on reverse charge: No', M, left + 5, { size: 8, color: GREY })
  o.y = Math.max(o.y, left) + 14

  /* ---- tax by HSN, as GST returns ask for it ---- */
  if (invoice) {
    const taxColumns = interState ? ['HSN/SAC', 'Taxable (₹)', 'Rate', 'IGST (₹)'] : ['HSN/SAC', 'Taxable (₹)', 'Rate', 'CGST (₹)', 'SGST (₹)']
    const cw = (RIGHT - M) / taxColumns.length
    need(16 + Math.min(t.summary.length, 6) * 14 + 8)
    const taxHead = () => {
      o.box(M, o.y, RIGHT - M, 15, TINT)
      taxColumns.forEach((c, i) => o.text(c, M + i * cw + PAD, o.y + 3.5, { size: 7.5, bold: true, color: NAVY, align: i ? 'right' : 'left', width: cw - PAD * 2 }))
      o.y += 15
    }
    taxHead()
    for (const r of t.summary) {
      if (need(16)) taxHead()
      const rate = interState ? `${r.gst}%` : `${r.gst / 2}% + ${r.gst / 2}%`
      const row = [r.hsn || '–', rupees(r.taxable), rate, ...(interState ? [rupees(r.igst)] : [rupees(r.cgst), rupees(r.sgst)])]
      row.forEach((v, i) => o.text(v, M + i * cw + PAD, o.y + 2.5, { size: 8, align: i ? 'right' : 'left', width: cw - PAD * 2 }))
      o.y += 14
      o.rule(o.y)
    }
    o.y += 14
  }

  /* ---- notes, bank and signature ---- */
  if (d.notes) {
    need(o.height(d.notes, RIGHT - M, 8.5) + 24)
    o.y = o.text('Notes', M, o.y, { size: 7.5, bold: true, color: GREY })
    o.y = o.text(d.notes, M, o.y + 1, { size: 8.5, width: RIGHT - M }) + 10
  }
  const bank = [
    s.bank_account_name && `Account name: ${s.bank_account_name}`,
    s.bank_account && `Account no.: ${s.bank_account}`,
    s.bank_ifsc && `IFSC: ${s.bank_ifsc}`,
    s.bank_name && `Bank: ${[s.bank_name, s.bank_branch].filter(Boolean).join(', ')}`,
    s.upi && `UPI: ${s.upi}`,
  ].filter(Boolean) as string[]
  const leftWidth = half + 10
  const blocks: [string, string][] = []
  if (bank.length) blocks.push(['Bank details', bank.join('\n')])
  if (d.terms) blocks.push(['Terms and conditions', d.terms])
  const blockHeight = blocks.reduce((a, [, b]) => a + o.height(b, leftWidth, 8.5) + 22, 0)
  need(Math.min(Math.max(blockHeight, 84), H - BOTTOM - M - 40))
  const start = { page: o.page, y: o.y }
  for (const [title, body] of blocks) {
    o.y = o.text(title, M, o.y, { size: 7.5, bold: true, color: GREY })
    // long terms continue on the next page a line at a time
    for (const line of o.wrap(body, leftWidth, 8.5, o.regular)) {
      need(12)
      o.y = o.text(line, M, o.y + 0.5, { size: 8.5 })
    }
    o.y += 9
  }
  // the signature sits beside those blocks, or below them when they ran on to another page
  let signTop = o.page === start.page ? start.y : o.y
  if (signTop + 84 > H - BOTTOM) {
    newPage()
    signTop = o.y
  }
  const sx = M + half + 34
  o.text(`For ${s.name}`, sx, signTop, { bold: true, color: NAVY, align: 'right', width: RIGHT - sx })
  o.rule(signTop + 62, sx + 40, RIGHT)
  o.text('Authorised signatory', sx, signTop + 66, { size: 8, color: GREY, align: 'right', width: RIGHT - sx })

  /* ---- on every page ---- */
  const pages = pdf.getPages()
  const mark = d.status === 'cancelled' ? 'CANCELLED' : invoice && d.status === 'draft' ? 'DRAFT' : ''
  pages.forEach((page, i) => {
    o.page = page
    o.rule(H - 38)
    o.text([s.name, s.website, s.phone].filter(Boolean).join('  ·  '), M, H - 32, { size: 7, color: GREY })
    if (pages.length > 1) o.text(`Page ${i + 1} of ${pages.length}`, M, H - 32, { size: 7, color: GREY, align: 'right', width: RIGHT - M })
    if (mark) {
      const size = 92
      const w = bold.widthOfTextAtSize(mark, size)
      page.drawText(mark, { x: W / 2 - (w / 2) * Math.cos(Math.PI / 4) + 24, y: H / 2 - (w / 2) * Math.sin(Math.PI / 4) - 24, size, font: bold, color: ORANGE, opacity: 0.12, rotate: degrees(45) })
    }
  })
  return pdf.save()
}

function firstPage(o: Sheet, logo: PDFImage, d: CrmDocument, s: Settings, number: string) {
  const invoice = d.kind === 'invoice'
  o.add()
  const lw = 212
  const lh = (lw * LOGO.height) / LOGO.width
  o.page.drawImage(logo, { x: M, y: H - M - lh, width: lw, height: lh })
  o.text(DOC_NAME[d.kind].toUpperCase(), M, M - 2, { size: 19, bold: true, color: NAVY, align: 'right', width: RIGHT - M })
  if (invoice) o.text('Original for recipient', M, M + 23, { size: 7.5, color: GREY, align: 'right', width: RIGHT - M })
  let y = M + lh + 10
  y = o.text([s.address, `${s.phone}  ·  ${s.email}`, `GSTIN: ${s.gstin}${s.legal_name ? `  ·  Prop. ${s.legal_name}` : ''}`].join('\n'), M, y, { size: 8, color: GREY })
  o.y = y + 8
  o.rule(o.y, M, RIGHT, NAVY, 1.2)
  o.y += 10

  // customer on the left, particulars on the right
  const p = d.party
  const cw = 270
  const top = o.y
  y = o.text(invoice ? 'Bill to' : 'Quotation for', M, top, { size: 7.5, bold: true, color: GREY })
  y = o.text(p.company, M, y + 1, { size: 11, bold: true, color: NAVY, width: cw })
  const place = [p.city, p.pincode].filter(Boolean).join(' ')
  const lines = [p.address, [place, STATES[p.state_code]].filter(Boolean).join(', '), p.gstin && `GSTIN: ${p.gstin}`, p.contact && `Attn: ${p.contact}`, [p.phone, p.email].filter(Boolean).join('  ·  ')]
  y = o.text(lines.filter(Boolean).join('\n'), M, y + 1, { size: 8.5, width: cw })
  if (p.ship_to) {
    y = o.text('Ship to', M, y + 6, { size: 7.5, bold: true, color: GREY })
    y = o.text(p.ship_to, M, y + 1, { size: 8.5, width: cw })
  }

  const facts: [string, string][] = [
    [invoice ? 'Invoice no.' : 'Quotation no.', number],
    ['Date', formatDate(d.issue_date)],
    [invoice ? 'Payment due' : 'Valid until', formatDate(d.due_date)],
    ['Place of supply', `${STATES[d.place_of_supply] ?? ''} (${d.place_of_supply})`],
  ]
  if (d.po_no) facts.push([invoice ? 'Your PO' : 'Your reference', d.po_date ? `${d.po_no}, ${formatDate(d.po_date)}` : d.po_no])
  if (d.transport) facts.push(['Dispatch', d.transport])
  const fx = M + cw + 36
  let fy = top
  for (const [label, value] of facts) {
    o.text(label, fx, fy, { size: 8.5, color: GREY })
    fy = o.text(value, fx + 78, fy, { size: 8.5, bold: true, width: RIGHT - fx - 78 }) + 3
  }
  o.y = Math.max(y, fy) + 14
}
