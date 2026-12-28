import { nbcTypes, type NbcTypeId } from '../data/nbc'
import { cageCodes, designCodes, prefixCodes, suffixCodes } from '../data/nbc-codes'
import { nbcNumberData } from '../data/nbc-numbers'

/* Search over the NBC part number list, and a reader for the parts of a bearing number. */

export interface NbcNumber {
  no: string
  /** the number without spaces and punctuation, as used for matching */
  key: string
  type: NbcTypeId
  /** pieces in one case; missing for one number the book gives no quantity for */
  caseQty?: number
}

const squash = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

const parse = (type: NbcTypeId): NbcNumber[] =>
  nbcNumberData[type]
    .trim()
    .split(/[|\n]/)
    .map((entry) => {
      const at = entry.lastIndexOf(':')
      const no = at < 0 ? entry : entry.slice(0, at)
      return { no, key: squash(no), type, caseQty: at < 0 ? undefined : Number(entry.slice(at + 1)) }
    })

export const numbersByType = Object.fromEntries(nbcTypes.map((t) => [t.id, parse(t.id)])) as Record<NbcTypeId, NbcNumber[]>
export const allNumbers = nbcTypes.flatMap((t) => numbersByType[t.id])

// how other makers write the same thing: two rubber seals, and two metal shields
const equivalents: { pattern: RegExp; codes: string[] }[] = [
  { pattern: /(2RS[A-Z]?\d?|DDU|2RZ)$/, codes: ['2RS', 'RSS', 'LLU'] },
  { pattern: /2Z[A-Z]?$/, codes: ['ZZ'] },
]

export interface NumberMatches {
  matches: NbcNumber[]
  /** what the search was converted to, e.g. { from: '2RS', to: ['RSS', 'LLU'] } */
  converted?: { from: string; to: string[] }
}

/**
 * Finds part numbers that contain every part of the query. Spaces, dashes and slashes don't matter, and seal and
 * shield codes of other makers are converted to NBC's. Exact matches come first, then numbers that start with it.
 */
export function findNumbers(query: string, type?: NbcTypeId): NumberMatches {
  const list = type ? numbersByType[type] : allNumbers
  const whole = squash(query).replace(/^NBC/, '')
  if (!whole) return { matches: list }

  let converted: NumberMatches['converted']
  // each entry is a set of alternatives, one of which the number has to contain
  const parts: string[][] = query
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter((w) => w && w !== 'NBC')
    .flatMap((word) => {
      for (const { pattern, codes } of equivalents) {
        const found = word.match(pattern)
        if (!found) continue
        converted = { from: found[0], to: codes.filter((c) => c !== found[0]) }
        const base = word.slice(0, -found[0].length)
        return base ? [[base], codes] : [codes]
      }
      return [[word]]
    })

  const lead = parts[0][0]
  const ranked: { item: NbcNumber; rank: number }[] = []
  for (const item of list) {
    if (!item.key.includes(whole) && !parts.every((alternatives) => alternatives.some((a) => item.key.includes(a)))) continue
    const rank = item.key === whole ? 0 : item.key.startsWith(whole) ? 1 : item.key.startsWith(lead) ? 2 : 3
    ranked.push({ item, rank })
  }
  return { matches: ranked.sort((a, b) => a.rank - b.rank).map((r) => r.item), converted }
}

export interface Segment {
  text: string
  meaning: string
  /** false when the letters are not in NBC's published code list */
  known: boolean
}

export interface BasicNumber {
  text: string
  kind: string
  bore?: string
}

const FIRST_BORES: Record<string, number> = { '00': 10, '01': 12, '02': 15, '03': 17 }
/** Bore in mm from the last two digits of a metric bearing number. */
const boreFrom = (code: string) => FIRST_BORES[code] ?? (Number(code) >= 4 && Number(code) <= 96 ? Number(code) * 5 : undefined)
const mm = (bore: number | undefined) => (bore ? `${bore} mm` : undefined)

const SERIES: [pattern: RegExp, kind: string][] = [
  [/^(60|62|63|64|68|69|160|622|623|630)(\d\d)(?!\d)/, 'Deep groove ball bearing'],
  [/^(12|13|22|23)(\d\d)(?!\d)/, 'Self-aligning ball bearing'],
  [/^(72|73)(\d\d)(?!\d)/, 'Angular contact ball bearing'],
  [/^(32|33)(\d\d)(?!\d)/, 'Double row angular contact ball bearing'],
  [/^(511|512|513|514)(\d\d)(?!\d)/, 'Thrust ball bearing'],
  [/^(302|303|313|320|322|323|329|330|331|332)(\d\d)(?!\d)/, 'Taper roller bearing'],
  [/^(213|222|223|230|231|232|240|241)(\d\d)(?!\d)/, 'Spherical roller bearing'],
  [/^(293|294)(\d\d)(?!\d)/, 'Spherical roller thrust bearing'],
  // N10xx is left out: NBC also uses N and four digits for special bearings, such as N1076 and N1271
  [/^(?:NUP|NU|NJ|NF)(10|22|23|2|3|4)(\d\d)(?!\d)/, 'Cylindrical roller bearing'],
  [/^N(22|23|2|3|4)(\d\d)(?!\d)/, 'Cylindrical roller bearing'],
]

const UNIT_KINDS: Record<string, string> = {
  UC: 'Unit bearing insert',
  UCP: 'Pillow block unit',
  UCF: 'Four-bolt flange unit',
  UCFL: 'Two-bolt flange unit',
  UCT: 'Take-up unit',
}

const inches = (sixteenths: number) => {
  const whole = Math.floor(sixteenths / 16)
  let top = sixteenths % 16
  let bottom = 16
  while (top && top % 2 === 0) {
    top /= 2
    bottom /= 2
  }
  return [whole || '', top ? `${top}/${bottom}` : ''].filter(Boolean).join(' ') + ' in'
}

/** Reads the basic number at the start of `s`: the bearing type, series and bore. */
function readBasic(s: string): BasicNumber | undefined {
  const unit = s.match(/^(UCFL|UCP|UCF|UCT|UC)(X|2|3)(\d\d)(?:-(\d\d?))?(?!\d)/)
  if (unit) {
    const [text, housing, , size, sixteenths] = unit
    return { text, kind: UNIT_KINDS[housing], bore: sixteenths ? inches(Number(sixteenths)) : mm(size === '01' ? 12 : boreFrom(size)) }
  }
  const slash = s.match(/^(60|62|63)\/(\d\d)(?!\d)/)
  if (slash) return { text: slash[0], kind: 'Deep groove ball bearing', bore: `${Number(slash[2])} mm` }
  const plain = s.match(/^GE(\d\d)(?!\d)/)
  if (plain) return { text: plain[0], kind: 'Spherical plain bearing', bore: `${Number(plain[1])} mm` }
  const miniature = s.match(/^(60|62|68|69)([3-9])(?!\d)/)
  if (miniature && !s.includes('/')) return { text: miniature[0], kind: 'Miniature ball bearing', bore: `${miniature[2]} mm` }
  for (const [pattern, kind] of SERIES) {
    const found = s.match(pattern)
    // a slash means a pair of inch-size cone and cup numbers, which don't follow this rule
    if (found && s[found[0].length] !== '/') return { text: found[0], kind, bore: mm(boreFrom(found[2])) }
  }
  return undefined
}

const meaningOf = new Map([...suffixCodes, ...cageCodes].map((c) => [c.code, c.meaning]))
meaningOf.set('2RS', 'Rubber seals on both sides')
meaningOf.set('K30', 'Tapered bore, taper 1:30')
meaningOf.set('R3', 'Triple-lip nitrile rubber seal')
meaningOf.set('X', 'Boundary dimensions altered to conform to ISO standards')
meaningOf.set('BEARINGS SET', 'Twin pack')
// letters that are safe to read when they follow a basic number, longest first
const tail = ['BEARINGS SET', 'T2XLL', 'LLUA', 'ETN9', 'LLU', 'LLH', 'LLV', 'RSS', '2RS', 'SPL', 'W33', 'K30', 'WOS', 'PMC', 'ES', 'LU', 'LH', 'ZZ', 'RS', 'NR', 'C3', 'C4', 'CC', 'CS', 'MB', 'TN', 'P6', 'RO', 'R3', 'Z', 'N', 'K', 'M', 'E', 'P', 'X', 'B', 'C']

// shorter wording for the one-line description in the finder
const brief: Record<string, string> = {
  ZZ: 'Metal shields, both sides',
  Z: 'Metal shield, one side',
  LLU: 'Rubber seals, both sides',
  LLH: 'Rubber seals, both sides',
  RSS: 'Rubber seals, both sides',
  '2RS': 'Rubber seals, both sides',
  LU: 'Rubber seal, one side',
  RS: 'Rubber seal, one side',
  LH: 'Rubber seal, one side',
  C3: 'C3 clearance',
  C4: 'C4 clearance',
  CS: 'Clearance given in microns',
  W33: 'Lubrication groove and holes',
  N: 'Snap ring groove',
  NR: 'With snap ring',
  R3: 'Triple-lip seal',
  X: '',
  B: '',
}
const heads = ['ASTBG', 'AST', 'TMB', 'TM', 'TS2', 'EMB']
const prefixMeaning = new Map(prefixCodes.map((c) => [c.code, c.meaning]))
const designMeaning = new Map(designCodes.map((c) => [c.code, c.meaning]))

export interface DecodedNumber {
  basic?: BasicNumber
  segments: Segment[]
  /** true when every part of the number was recognised */
  complete: boolean
}

/** Splits a bearing number into prefix, basic number and suffixes, with the meaning of each. */
export function decodeNumber(input: string): DecodedNumber {
  let rest = input.trim().toUpperCase().replace(/^NBC\s+/, '')
  const segments: Segment[] = []

  for (const head of heads) {
    if (rest.startsWith(head) && /^[-\s]*(\d|N[UJ]?|NUP)/.test(rest.slice(head.length))) {
      segments.push({ text: head, meaning: prefixMeaning.get(head)!, known: true })
      rest = rest.slice(head.length).replace(/^[-\s]+/, '')
      break
    }
  }

  // "NU 205" and "UC 205" are often typed with a space
  rest = rest.replace(/^(NUP|NU|NJ|NF|N|UCFL|UCP|UCF|UCT|UC|GE)\s+(?=[\dX])/, '$1')
  const basic = readBasic(rest)
  if (!basic) return { segments: rest ? [...segments, { text: rest, meaning: 'Special or inch-size number; ask us for its dimensions', known: false }] : segments, complete: false }

  const design = basic.text.match(/^(NUP|NU|NJ|NF|N)(?=\d)/)?.[0]
  segments.push({
    text: basic.text,
    meaning: [basic.kind, basic.bore && `bore ${basic.bore}`, design && designMeaning.get(design)?.split('; ')[1]].filter(Boolean).join(', '),
    known: true,
  })
  rest = rest.slice(basic.text.length)

  let complete = true
  while ((rest = rest.replace(/^[-\s.]+/, ''))) {
    // "M1" is not "M", so letters followed by a further digit don't count; C is a contact angle only on 72 and 73
    const code = tail.find(
      (t) => rest.startsWith(t) && !/^\d/.test(rest.slice(t.length)) && (t !== 'C' || basic.kind.startsWith('Angular')),
    )
    if (!code) {
      const unknown = rest.match(/^\S+/)![0]
      segments.push({ text: unknown, meaning: 'Not explained for this bearing in NBC’s code list; ask us about it', known: false })
      complete = false
      rest = rest.slice(unknown.length)
      continue
    }
    segments.push({ text: code, meaning: meaningOf.get(code)!, known: true })
    rest = rest.slice(code.length)
  }
  return { basic, segments, complete }
}

/** One line under a part number in the finder, e.g. "Bore 25 mm · Metal shields on both sides". */
export function describeNumber(no: string): string {
  const { basic, segments, complete } = decodeNumber(no)
  if (!basic) return ''
  const extras = complete ? segments.filter((s) => s.text !== basic.text).map((s) => brief[s.text] ?? s.meaning) : []
  return [basic.bore && `Bore ${basic.bore}`, ...extras].filter(Boolean).join(' · ')
}

/** Groups a type's numbers by series for the printed list, e.g. "62 series". */
export function seriesOf(type: NbcTypeId): { name: string; numbers: NbcNumber[] }[] {
  const groups = new Map<string, NbcNumber[]>()
  const add = (name: string, item: NbcNumber) => groups.set(name, [...(groups.get(name) ?? []), item])
  for (const item of numbersByType[type]) {
    const letters = item.no.match(/^[A-Z]+/)?.[0]
    const digits = item.no.match(/^\d+/)?.[0] ?? ''
    if (letters) add(`${letters} numbers`, item)
    else if (item.no.includes('/') && !/^6[023]\//.test(item.no)) add('Inch sizes', item)
    else if (/^6[023]\//.test(item.no) || digits.length === 4 || digits.length === 5) add(`${digits.length < 4 ? digits.slice(0, 2) : digits.slice(0, -2)} series`, item)
    else add('Other numbers', item)
  }
  // series with only a few numbers read better together
  const isLarge = ([name, numbers]: [string, NbcNumber[]]) => numbers.length >= 5 && name !== 'Other numbers'
  const large = [...groups].filter(isLarge)
  const small = [...groups].filter((g) => !isLarge(g)).flatMap(([, numbers]) => numbers)
  return [...large.map(([name, numbers]) => ({ name, numbers })), ...(small.length ? [{ name: large.length ? 'Other numbers' : 'All numbers', numbers: small }] : [])]
}
