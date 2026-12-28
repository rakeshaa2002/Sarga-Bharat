import { m } from 'framer-motion'
import { ease } from '../../lib/motion'
import { ArtFrame } from '../ui/ArtPanel'

// one bearing number taken apart, with a leader line to the meaning of each part
const parts = [
  { text: '62', x: 52, note: 'Series', at: 0 },
  { text: '05', x: 122, note: '25 mm bore', at: 1 },
  { text: 'ZZ', x: 200, note: 'Metal shields', at: 2 },
  { text: 'C3', x: 284, note: 'Clearance', at: 3 },
]

/** Animated drawing of a bearing number split into its parts, for the headers of the number pages. */
export function NumberArt({ caption }: { caption: string }) {
  return (
    <ArtFrame caption={caption}>
      <svg viewBox="0 0 336 220" className="h-auto w-full" role="img" aria-label="Bearing number 6205ZZ C3 split into series, bore, shields and clearance">
        {parts.map(({ text, x, note, at }) => {
          const above = at % 2 === 1
          const end = above ? 52 : 168
          return (
            <g key={text}>
              <m.text
                x={x}
                y={126}
                textAnchor="middle"
                className="fill-white text-[46px] font-bold [font-stretch:80%]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + at * 0.12, ease }}
              >
                {text}
              </m.text>
              <m.line
                x1={x}
                x2={x}
                y1={above ? 82 : 138}
                y2={end}
                stroke="var(--color-cyan-400)"
                strokeWidth={1.4}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.7 + at * 0.12, ease }}
              />
              <circle cx={x} cy={above ? 82 : 138} r={2.6} fill="var(--color-orange-400)" />
              <m.text
                x={x}
                y={above ? 40 : 188}
                textAnchor="middle"
                className="fill-cyan-400 text-[13px] font-semibold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 1 + at * 0.12 }}
              >
                {note}
              </m.text>
            </g>
          )
        })}
      </svg>
    </ArtFrame>
  )
}
