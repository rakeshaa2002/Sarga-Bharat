import { useId, type CSSProperties, type ReactNode } from 'react'
import type { MechanismKind } from '../../data/catalogue'
import { BearingSpinner } from './BearingSpinner'

/*
 * Animated line drawings of each product family, in the style of the bearing drawings. All of them are
 * original SVG, drawn in a 320 x 220 view box. The motion is done in CSS (see index.css, "mech-*"), with
 * each moving part given its own duration so that parts that mesh stay in step.
 */

interface Palette {
  line: string
  fine: string
  fill: string
  solid: string
  accent: string
}

const palettes: Record<'dark' | 'light', Palette> = {
  dark: { line: '#2db8ea', fine: 'rgb(45 184 234 / 0.42)', fill: 'rgb(45 184 234 / 0.09)', solid: '#0b2545', accent: '#f58a3c' },
  light: { line: '#1b5faa', fine: 'rgb(27 95 170 / 0.38)', fill: 'rgb(27 95 170 / 0.07)', solid: '#ffffff', accent: '#e0661b' },
}

const n = (v: number) => v.toFixed(2)
const polar = (cx: number, cy: number, r: number, a: number) => `${n(cx + r * Math.cos(a))},${n(cy + r * Math.sin(a))}`
const vars = (v: Record<string, string>) => v as CSSProperties

/** Outline of a spur gear with straight-sided teeth; a tooth points along angle 0. */
function gearPath(cx: number, cy: number, teeth: number, rRoot: number, rTip: number) {
  const tau = (Math.PI * 2) / teeth
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a = i * tau
    d += `${i === 0 ? 'M' : 'L'}${polar(cx, cy, rRoot, a - tau * 0.27)} L${polar(cx, cy, rTip, a - tau * 0.14)} L${polar(cx, cy, rTip, a + tau * 0.14)} L${polar(cx, cy, rRoot, a + tau * 0.27)} `
  }
  return `${d}Z`
}

interface MechanismArtProps {
  kind: MechanismKind
  /** `dark` for navy surfaces (cyan lines), `light` for white surfaces (blue lines) */
  tone?: 'dark' | 'light'
  className?: string
}

export function MechanismArt({ kind, tone = 'dark', className = '' }: MechanismArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const p = palettes[tone]

  if (kind === 'bearing') {
    return <BearingSpinner variant={tone === 'dark' ? 'blueprint' : 'steel'} balls={12} className={className} />
  }

  const drawings: Record<Exclude<MechanismKind, 'bearing'>, () => ReactNode> = {
    belt: () => <BeltDrive p={p} />,
    rack: () => <RackAndPinion p={p} />,
    pillow: () => <PillowBlock p={p} />,
    guideway: () => <Guideway p={p} uid={uid} />,
    endmill: () => <EndMill p={p} uid={uid} />,
    cnc: () => <MachiningCentre p={p} uid={uid} />,
  }

  return (
    <svg viewBox="0 0 320 220" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {drawings[kind]()}
    </svg>
  )
}

const centreLine = { strokeWidth: 0.8, strokeDasharray: '9 3 2 3' }

function Label({ x, y, p, children, anchor = 'middle' }: { x: number; y: number; p: Palette; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="7.5" fontWeight="600" letterSpacing="0.6" fill={p.fine} stroke="none" style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  )
}

/** Dimension line with arrowheads at both ends. */
function Dimension({ x1, y1, x2, y2, p }: { x1: number; y1: number; x2: number; y2: number; p: Palette }) {
  const horizontal = y1 === y2
  const head = (x: number, y: number, dir: 1 | -1) =>
    horizontal ? `M${x + 5 * dir},${y - 2.5} L${x},${y} L${x + 5 * dir},${y + 2.5}` : `M${x - 2.5},${y + 5 * dir} L${x},${y} L${x + 2.5},${y + 5 * dir}`
  return (
    <g stroke={p.fine} strokeWidth="0.9">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path d={head(x1, y1, 1)} />
      <path d={head(x2, y2, -1)} />
    </g>
  )
}

/* ---------------------------------------------------------------- timing belt drive */

function Pulley({ cx, cy, r, holes, period, p }: { cx: number; cy: number; r: number; holes: number; period: number; p: Palette }) {
  const toothPitch = (2 * Math.PI * r) / Math.round((2 * Math.PI * r) / 8)
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 3.5} stroke={p.fine} strokeWidth="0.8" />
      <g className="mech-spin" style={vars({ '--d': `${period}s` })}>
        {/* invisible square keeps the rotation centred on the pulley axis */}
        <rect x={cx - r - 4} y={cy - r - 4} width={(r + 4) * 2} height={(r + 4) * 2} stroke="none" />
        <circle cx={cx} cy={cy} r={r} fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r={r - 3} stroke={p.line} strokeWidth="3" strokeDasharray={`${n(toothPitch * 0.45)} ${n(toothPitch * 0.55)}`} strokeLinecap="butt" opacity="0.55" />
        <circle cx={cx} cy={cy} r={r * 0.4} stroke={p.line} strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r={r * 0.2} fill={p.solid} stroke={p.line} strokeWidth="1.2" />
        <rect x={cx - 2} y={cy - r * 0.2 - 3.5} width="4" height="5" fill={p.solid} stroke={p.line} strokeWidth="1" />
        {Array.from({ length: holes }, (_, i) => {
          const a = (i / holes) * Math.PI * 2 + 0.4
          return <circle key={i} cx={n(cx + r * 0.68 * Math.cos(a))} cy={n(cy + r * 0.68 * Math.sin(a))} r={r * 0.12} stroke={p.line} strokeWidth="1" />
        })}
      </g>
    </g>
  )
}

function BeltDrive({ p }: { p: Palette }) {
  const y = 104
  const [x1, r1, x2, r2] = [100, 54, 240, 30]
  const alpha = Math.asin((r1 - r2) / (x2 - x1))
  const [s, c] = [Math.sin(alpha), Math.cos(alpha)]
  const belt =
    `M${n(x1 + r1 * s)},${n(y - r1 * c)} L${n(x2 + r2 * s)},${n(y - r2 * c)} ` +
    `A${r2},${r2} 0 0 1 ${n(x2 + r2 * s)},${n(y + r2 * c)} L${n(x1 + r1 * s)},${n(y + r1 * c)} ` +
    `A${r1},${r1} 0 1 1 ${n(x1 + r1 * s)},${n(y - r1 * c)} Z`
  const period = 9 // seconds per turn of the large pulley
  const beltSpeed = (2 * Math.PI * r1) / period // drawing units per second
  return (
    <>
      <g stroke={p.fine} {...centreLine}>
        <line x1="30" y1={y} x2="290" y2={y} />
        <line x1={x1} y1="34" x2={x1} y2="174" />
        <line x1={x2} y1="58" x2={x2} y2="150" />
      </g>
      <Pulley cx={x1} cy={y} r={r1 - 5} holes={6} period={period} p={p} />
      <Pulley cx={x2} cy={y} r={r2 - 5} holes={4} period={(period * r2) / r1} p={p} />
      {/* belt body, then its teeth running round the drive */}
      <path d={belt} stroke={p.line} strokeWidth="7" opacity="0.28" />
      <path d={belt} stroke={p.line} strokeWidth="1.2" />
      <path
        d={belt}
        className="mech-dash"
        stroke={p.accent}
        strokeWidth="5"
        strokeDasharray="2.6 5.4"
        strokeLinecap="butt"
        opacity="0.9"
        style={vars({ '--dash': '8', '--d': `${n(8 / beltSpeed)}s` })}
      />
      <Dimension x1={x1} y1={192} x2={x2} y2={192} p={p} />
      <g stroke={p.fine} strokeWidth="0.8">
        <line x1={x1} y1="178" x2={x1} y2="197" />
        <line x1={x2} y1="154" x2={x2} y2="197" />
      </g>
      <Label x={(x1 + x2) / 2} y={205} p={p}>
        CENTRE DISTANCE
      </Label>
      <Label x={x1} y={26} p={p}>
        Z1
      </Label>
      <Label x={x2} y={50} p={p}>
        Z2
      </Label>
    </>
  )
}

/* ---------------------------------------------------------------- rack and pinion */

function RackAndPinion({ p }: { p: Palette }) {
  const [cx, cy, teeth, rPitch] = [160, 82, 16, 44]
  const pitch = (2 * Math.PI * rPitch) / teeth
  const period = 12 // seconds per turn of the pinion
  const [tip, root, base] = [cy + rPitch - 4.5, cy + rPitch + 5.5, 166]
  let rack = ''
  for (let k = -11; k <= 10; k++) {
    const x = cx + (k + 0.5) * pitch
    rack += `${k === -11 ? 'M' : 'L'}${n(x - pitch * 0.27)},${root} L${n(x - pitch * 0.15)},${tip} L${n(x + pitch * 0.15)},${tip} L${n(x + pitch * 0.27)},${root} `
  }
  rack += `L${n(cx + 10.5 * pitch)},${base} L${n(cx - 10.5 * pitch)},${base} Z`
  return (
    <>
      <g stroke={p.fine} {...centreLine}>
        <line x1="20" y1={cy} x2="300" y2={cy} />
        <line x1={cx} y1="14" x2={cx} y2="150" />
        <line x1="10" y1={cy + rPitch} x2="310" y2={cy + rPitch} />
        <circle cx={cx} cy={cy} r={rPitch} />
      </g>
      {/* the rack advances one tooth pitch in the time the pinion turns through one tooth */}
      <g className="mech-shift" style={vars({ '--shift-x': `${n(-pitch)}px`, '--d': `${n(period / teeth)}s` })}>
        <path d={rack} fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        {Array.from({ length: 22 }, (_, k) => (
          <line key={k} x1={n(cx + (k - 11) * pitch)} y1={base - 12} x2={n(cx + (k - 11) * pitch)} y2={base - 5} stroke={p.fine} strokeWidth="0.9" />
        ))}
      </g>
      <g className="mech-spin" style={vars({ '--d': `${period}s` })}>
        <path d={gearPath(cx, cy, teeth, rPitch - 5.5, rPitch + 5)} fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r="17" stroke={p.line} strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="9" fill={p.solid} stroke={p.line} strokeWidth="1.2" />
        <rect x={cx - 2.2} y={cy - 12.5} width="4.4" height="5" fill={p.solid} stroke={p.line} strokeWidth="1" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={n(cx + 27 * Math.cos(i * (Math.PI / 2) + 0.785))} cy={n(cy + 27 * Math.sin(i * (Math.PI / 2) + 0.785))} r="4.2" stroke={p.line} strokeWidth="1" />
        ))}
      </g>
      {/* fixed machine bed under the rack */}
      <path d={`M14,${base} H306 M14,${base + 5} H306`} stroke={p.fine} strokeWidth="0.9" />
      <path d={`M40,${base + 5} l-7,9 M80,${base + 5} l-7,9 M120,${base + 5} l-7,9 M160,${base + 5} l-7,9 M200,${base + 5} l-7,9 M240,${base + 5} l-7,9 M280,${base + 5} l-7,9`} stroke={p.fine} strokeWidth="0.9" />
      <g stroke={p.accent} strokeWidth="1.4">
        <path d={`M${cx + 30},22 A62,62 0 0 1 ${cx + 58},50`} />
        <path d={`M${cx + 58},50 l-1,-8 M${cx + 58},50 l-8,-1`} />
        <path d="M82,196 H40 M40,196 l7,-4 M40,196 l7,4" />
      </g>
      <Label x={90} y={199} p={p} anchor="start">
        LINEAR TRAVEL
      </Label>
      <Label x={cx + 64} y={26} p={p} anchor="start">
        PINION
      </Label>
    </>
  )
}

/* ---------------------------------------------------------------- pillow block unit */

function PillowBlock({ p }: { p: Palette }) {
  const [cx, cy] = [160, 106]
  const balls = 9
  return (
    <>
      <g stroke={p.fine} {...centreLine}>
        <line x1="40" y1={cy} x2="280" y2={cy} />
        <line x1={cx} y1="22" x2={cx} y2="200" />
      </g>
      {/* cast housing and base */}
      <path d="M84,168 Q104,164 106.3,112 A54,54 0 0 1 213.7,112 Q216,164 236,168 Z" fill={p.fill} stroke={p.line} strokeWidth="1.5" />
      <rect x="52" y="168" width="216" height="18" rx="3" fill={p.fill} stroke={p.line} strokeWidth="1.5" />
      {/* bolt holes through the base, shown as hidden edges */}
      <g stroke={p.fine} strokeWidth="0.9" strokeDasharray="3 2.5">
        <path d="M68,168 V186 M84,168 V186 M236,168 V186 M252,168 V186" />
      </g>
      <path d="M62,168 v-6 h28 v6 M230,168 v-6 h28 v6" stroke={p.line} strokeWidth="1.2" />
      {/* grease nipple */}
      <path d="M186,60 l6,-11" stroke={p.line} strokeWidth="3.4" />
      <circle cx="193.4" cy="46.4" r="3" fill={p.solid} stroke={p.accent} strokeWidth="1.3" />
      {/* insert bearing: outer ring, cage and balls, inner ring locked to the shaft */}
      <circle cx={cx} cy={cy} r="41" fill={p.solid} stroke={p.line} strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r="34" stroke={p.fine} strokeWidth="0.9" />
      <g className="mech-spin" style={vars({ '--d': '15s' })}>
        <circle cx={cx} cy={cy} r="28" stroke={p.fine} strokeWidth="3" />
        {Array.from({ length: balls }, (_, i) => {
          const a = (i / balls) * Math.PI * 2
          return <circle key={i} cx={n(cx + 28 * Math.cos(a))} cy={n(cy + 28 * Math.sin(a))} r="5.6" fill={p.solid} stroke={p.line} strokeWidth="1.1" />
        })}
      </g>
      <g className="mech-spin" style={vars({ '--d': '6s' })}>
        <circle cx={cx} cy={cy} r="21.5" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r="13" fill={p.solid} stroke={p.line} strokeWidth="1.4" />
        {/* two set screws at 120 degrees, as on a UC insert */}
        <rect x={cx - 2} y={cy - 21} width="4" height="7" fill={p.accent} stroke="none" />
        <rect x={cx - 2} y={cy - 21} width="4" height="7" fill={p.accent} stroke="none" transform={`rotate(120 ${cx} ${cy})`} />
        <path d={`M${cx - 4},${cy + 12.4} H${cx + 4}`} stroke={p.line} strokeWidth="1.6" />
      </g>
      <Dimension x1={32} y1={cy} x2={32} y2={186} p={p} />
      <path d={`M26,${cy} H44 M26,186 H52`} stroke={p.fine} strokeWidth="0.8" />
      <Label x={28} y={150} p={p} anchor="end">
        H
      </Label>
      <Label x={206} y={44} p={p} anchor="start">
        GREASE NIPPLE
      </Label>
      <Label x={cx} y={212} p={p}>
        UCP UNIT · FRONT VIEW
      </Label>
    </>
  )
}

/* ---------------------------------------------------------------- linear guideway */

function Guideway({ p, uid }: { p: Palette; uid: string }) {
  const railTop = 126
  return (
    <>
      <defs>
        <clipPath id={`rail-${uid}`}>
          <rect x="8" y="0" width="304" height="220" />
        </clipPath>
      </defs>
      <line x1="8" y1="142" x2="312" y2="142" stroke={p.fine} {...centreLine} />
      {/* rail with counterbored mounting holes (hidden edges) */}
      <g clipPath={`url(#rail-${uid})`}>
        <rect x="8" y={railTop} width="304" height="34" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        <path d={`M8,${railTop + 9} H312 M8,${railTop + 14} H312`} stroke={p.fine} strokeWidth="0.9" />
        <g stroke={p.fine} strokeWidth="0.9" strokeDasharray="3 2.5">
          {[30, 82, 134, 186, 238, 290].map((x) => (
            <path key={x} d={`M${x - 6},${railTop} v11 h3 v23 M${x + 6},${railTop} v11 h-3 v23`} />
          ))}
        </g>
      </g>
      <path d="M8,160 H312 M8,166 H312" stroke={p.fine} strokeWidth="0.9" />
      {/* carriage block with its table, travelling along the rail */}
      <g className="mech-slide" style={vars({ '--from': '0px', '--to': '168px', '--d': '4.6s' })}>
        <rect x="14" y="76" width="124" height="12" rx="1.5" fill={p.fill} stroke={p.line} strokeWidth="1.3" />
        <rect x="30" y="88" width="92" height="56" rx="2" fill={p.solid} stroke={p.line} strokeWidth="1.5" />
        <rect x="30" y="88" width="92" height="56" rx="2" fill={p.fill} stroke="none" />
        {/* end caps and seals */}
        <path d="M40,88 V144 M112,88 V144" stroke={p.line} strokeWidth="1.2" />
        <path d="M26,96 h4 v40 h-4 z M122,96 h4 v40 h-4 z" fill={p.fill} stroke={p.line} strokeWidth="1" />
        <circle cx="131" cy="104" r="2.6" fill={p.solid} stroke={p.accent} strokeWidth="1.2" />
        {/* tapped mounting holes */}
        <g stroke={p.fine} strokeWidth="0.9" strokeDasharray="3 2.5">
          <path d="M56,88 v14 M64,88 v14 M88,88 v14 M96,88 v14" />
        </g>
        {/* recirculating ball circuit */}
        <rect
          x="46"
          y="110"
          width="60"
          height="24"
          rx="12"
          className="mech-dash"
          stroke={p.accent}
          strokeWidth="3.2"
          strokeDasharray="0.1 6.9"
          style={vars({ '--dash': '7', '--d': '0.5s' })}
        />
        <rect x="46" y="110" width="60" height="24" rx="12" stroke={p.fine} strokeWidth="0.8" />
      </g>
      <Dimension x1={30} y1={52} x2={290} y2={52} p={p} />
      <path d="M30,46 V72 M290,46 V84" stroke={p.fine} strokeWidth="0.8" />
      <Label x={160} y={44} p={p}>
        STROKE
      </Label>
      <Label x={160} y={188} p={p}>
        RAIL · BLOCK · RECIRCULATING BALLS
      </Label>
    </>
  )
}

/* ---------------------------------------------------------------- end mill */

/** Helical flutes of a cutter: diagonal bands that scroll upwards inside the cutter outline to read as rotation. */
function Flutes({ x, y, w, h, pitch, p, clip, period }: { x: number; y: number; w: number; h: number; pitch: number; p: Palette; clip: string; period: number }) {
  const rise = w * 0.85
  // two extra bands above and below, so the scroll by one pitch never uncovers a gap
  const count = Math.ceil((h + rise) / pitch) + 4
  return (
    <g clipPath={`url(#${clip})`}>
      <g className="mech-shift" style={vars({ '--shift-y': `${-pitch}px`, '--d': `${period}s` })}>
        {Array.from({ length: count }, (_, k) => {
          const y0 = y + (k - 2) * pitch
          return (
            <g key={k}>
              <path d={`M${x},${y0 + rise} L${x + w},${y0} L${x + w},${y0 + pitch * 0.45} L${x},${y0 + rise + pitch * 0.45} Z`} fill={p.fill} stroke="none" />
              <path d={`M${x},${y0 + rise} L${x + w},${y0}`} stroke={p.line} strokeWidth="1.2" />
            </g>
          )
        })}
      </g>
    </g>
  )
}

function EndMill({ p, uid }: { p: Palette; uid: string }) {
  const clip = `flute-${uid}`
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <path d="M142,92 H178 V184 Q178,190 172,190 H148 Q142,190 142,184 Z" />
        </clipPath>
      </defs>
      <line x1="160" y1="2" x2="160" y2="214" stroke={p.fine} {...centreLine} />
      {/* workpiece: a shoulder being milled */}
      <path d="M22,150 H142 V190 H298 V210 H22 Z" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
      <path d="M36,210 l10,-12 M66,210 l10,-12 M96,210 l10,-12 M126,210 l10,-12 M196,210 l10,-12 M226,210 l10,-12 M256,210 l10,-12" stroke={p.fine} strokeWidth="0.9" />
      {/* holder, shank and fluted length */}
      <path d="M126,4 H194 V20 L186,30 H134 L126,20 Z" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
      <rect x="142" y="30" width="36" height="62" fill={p.solid} stroke={p.line} strokeWidth="1.4" />
      <rect x="142" y="30" width="36" height="62" fill={p.fill} stroke="none" />
      <Flutes x={142} y={92} w={36} h={98} pitch={24} p={p} clip={clip} period={0.9} />
      <path d="M142,92 H178 V184 Q178,190 172,190 H148 Q142,190 142,184 Z" stroke={p.line} strokeWidth="1.5" />
      {/* chips leaving the cut */}
      <g stroke={p.accent} strokeWidth="1.5">
        <path className="mech-blink" d="M130,140 q-8,-10 -18,-6" />
        <path className="mech-blink" d="M124,124 q-4,-12 -15,-12" style={{ animationDelay: '0.6s' }} />
        <path className="mech-blink" d="M112,146 q-10,-2 -14,-12" style={{ animationDelay: '1.2s' }} />
      </g>
      <g stroke={p.accent} strokeWidth="1.4">
        <path d="M196,12 a40,14 0 0 1 -18,12" />
        <path d="M178,24 l8,1 M178,24 l4,-7" />
        <path d="M250,170 H212 M212,170 l7,-4 M212,170 l7,4" />
      </g>
      <Dimension x1={204} y1={92} x2={204} y2={190} p={p} />
      <path d="M182,92 H210" stroke={p.fine} strokeWidth="0.8" />
      <Label x={212} y={144} p={p} anchor="start">
        FLUTE LENGTH
      </Label>
      <Label x={256} y={173} p={p} anchor="start">
        FEED
      </Label>
      <Label x={120} y={62} p={p} anchor="end">
        SHANK
      </Label>
    </>
  )
}

/* ---------------------------------------------------------------- machining centre */

function MachiningCentre({ p, uid }: { p: Palette; uid: string }) {
  const clip = `tool-${uid}`
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x="153" y="104" width="14" height="40" rx="2" />
        </clipPath>
      </defs>
      {/* table, vice and workpiece */}
      <rect x="26" y="178" width="268" height="14" rx="2" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
      <path d="M46,192 v10 M274,192 v10 M26,202 H294" stroke={p.fine} strokeWidth="0.9" />
      <path d="M62,178 v-22 h18 v22 M240,178 v-22 h18 v22" fill={p.fill} stroke={p.line} strokeWidth="1.3" />
      <path d="M80,178 V146 H112 V152 H208 V146 H240 V178 Z" fill={p.fill} stroke={p.line} strokeWidth="1.5" />
      {/* tool path over the pocket */}
      <path d="M96,138 H224" className="mech-dash" stroke={p.accent} strokeWidth="1.3" strokeDasharray="5 4" style={vars({ '--dash': '9', '--d': '0.7s' })} />
      {/* spindle head traversing in X */}
      <g className="mech-slide" style={vars({ '--from': '-46px', '--to': '46px', '--d': '5.2s' })}>
        <rect x="118" y="14" width="84" height="56" rx="3" fill={p.solid} stroke={p.line} strokeWidth="1.5" />
        <rect x="118" y="14" width="84" height="56" rx="3" fill={p.fill} stroke="none" />
        <path d="M130,28 H190 M130,38 H190" stroke={p.fine} strokeWidth="0.9" />
        <path d="M138,70 H182 V86 L174,96 H146 L138,86 Z" fill={p.fill} stroke={p.line} strokeWidth="1.4" />
        <rect x="150" y="96" width="20" height="8" fill={p.fill} stroke={p.line} strokeWidth="1.2" />
        <Flutes x={153} y={104} w={14} h={40} pitch={11} p={p} clip={clip} period={0.5} />
        <rect x="153" y="104" width="14" height="40" rx="2" stroke={p.line} strokeWidth="1.3" />
        <path className="mech-blink" d="M150,150 l-8,-7 M170,150 l8,-7" stroke={p.accent} strokeWidth="1.4" />
      </g>
      {/* axes */}
      <g stroke={p.accent} strokeWidth="1.4">
        <path d="M34,66 V28 M34,28 l-4,7 M34,28 l4,7" />
        <path d="M34,66 H72 M72,66 l-7,-4 M72,66 l-7,4" />
        <path d="M34,66 l-16,14 M18,80 l2,-8 M18,80 l8,-1" />
      </g>
      <Label x={40} y={26} p={p} anchor="start">
        Z
      </Label>
      <Label x={76} y={69} p={p} anchor="start">
        X
      </Label>
      <Label x={12} y={90} p={p} anchor="start">
        Y
      </Label>
      <Label x={160} y={214} p={p}>
        3 / 4 / 5-AXIS MACHINING
      </Label>
    </>
  )
}
