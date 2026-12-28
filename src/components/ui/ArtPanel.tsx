import type { ReactNode } from 'react'
import type { MechanismKind } from '../../data/catalogue'
import { MechanismArt } from './MechanismArt'

/** The animated mechanism shown beside a page title, in its drawing-sheet frame. */
export function ArtPanel({ kind, caption }: { kind: MechanismKind; caption: string }) {
  return (
    <ArtFrame caption={caption}>
      <MechanismArt kind={kind} className={kind === 'bearing' ? 'mx-auto h-auto w-[230px]' : 'h-auto w-full'} />
    </ArtFrame>
  )
}

/** Drawing-sheet frame with corner ticks and a caption, for any drawing on a navy surface. */
export function ArtFrame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="relative rounded-xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-[2px]">
      {/* corner ticks of a drawing sheet */}
      {['top-2 left-2 border-t border-l', 'top-2 right-2 border-t border-r', 'bottom-2 left-2 border-b border-l', 'right-2 bottom-2 border-r border-b'].map((corner) => (
        <span key={corner} aria-hidden="true" className={`absolute size-3 border-cyan-400/60 ${corner}`} />
      ))}
      {children}
      <figcaption className="mt-4 flex items-center justify-between gap-4 border-t border-white/10 pt-3 text-[11px] font-semibold tracking-[0.14em] text-steel-400 uppercase">
        <span>{caption}</span>
        <span className="flex items-center gap-1.5 text-cyan-400">
          <span aria-hidden="true" className="mech-blink size-1.5 rounded-full bg-cyan-400" />
          Schematic
        </span>
      </figcaption>
    </figure>
  )
}
