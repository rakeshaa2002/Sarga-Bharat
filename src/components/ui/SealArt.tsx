import type { CSSProperties } from 'react'
import { ArtFrame } from './ArtPanel'

// dirt particles: start height, size, delay and which lip stops them (x of the turning point)
const particles = [
  { y: 118, r: 4, delay: 0, stop: -70 },
  { y: 134, r: 3, delay: 0.7, stop: -58 },
  { y: 126, r: 2.4, delay: 1.3, stop: -76 },
  { y: 142, r: 3.4, delay: 1.9, stop: -62 },
  { y: 112, r: 2.6, delay: 2.5, stop: -66 },
]

/** Section through one side of a unit bearing: three seal lips on the inner ring, with dirt turned away outside. */
export function SealArt() {
  return (
    <ArtFrame caption="Triple-lip seal">
      <svg viewBox="0 0 360 260" className="h-auto w-full" role="img" aria-label="Section view of a bearing with three seal lips touching the inner ring and dirt kept outside">
        <defs>
          <pattern id="seal-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="var(--color-cyan-400)" strokeOpacity="0.4" strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* outer ring with its ball groove, and inner ring extended to the right as on a unit bearing */}
        <g fill="url(#seal-hatch)" stroke="var(--color-cyan-400)" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M10 40 Q120 26 236 40 V84 H134 A48 48 0 0 0 58 84 H10 Z" />
          <path d="M10 178 H58 A48 48 0 0 0 134 178 H300 V222 H10 Z" />
        </g>
        <circle cx="96" cy="131" r="46" fill="rgb(45 184 234 / 0.12)" stroke="var(--color-cyan-400)" strokeWidth="1.6" />
        <circle cx="80" cy="114" r="9" fill="#fff" fillOpacity="0.18" />

        {/* the seal: a steel-backed body pressed into the outer ring, with three rubber lips */}
        <g fill="none" stroke="var(--color-orange-500)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M204 78 V120" strokeWidth="12" />
          <path d="M184 122 H236" strokeWidth="10" />
          <path d="M184 124 Q188 154 200 174" strokeWidth="6.5" />
          <path d="M209 124 Q213 154 225 174" strokeWidth="6.5" />
          <path d="M234 124 Q238 154 250 174" strokeWidth="6.5" />
        </g>

        {particles.map((p, i) => (
          <circle
            key={i}
            className="seal-particle"
            cx={338}
            cy={p.y}
            r={p.r}
            fill="#d8b98a"
            style={{ '--stop': `${p.stop}px`, animationDelay: `${p.delay}s` } as CSSProperties}
          />
        ))}

        <g className="fill-steel-300 text-[12px] font-semibold">
          <text x="16" y="24">Outer ring</text>
          <text x="16" y="244">Inner ring</text>
          <text x="300" y="86" textAnchor="middle">
            Dust, water
          </text>
          <text x="222" y="244" textAnchor="middle" className="fill-orange-400">
            Three lips
          </text>
        </g>
      </svg>
    </ArtFrame>
  )
}
