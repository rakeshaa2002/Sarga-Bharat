import type { CSSProperties } from 'react'

/*
 * A ball bearing turning slowly in 3D over a perspective grid floor, drawn with CSS 3D transforms only
 * (no canvas or WebGL), so it costs nothing to load and the compositor does all the animating.
 * The bearing axis is z. Each race is a pair of rims at its front and back faces with a faint face between,
 * and each ball is a shaded disc turned back to face the viewer, so it always reads as a steel sphere.
 * TILT must match the tilt in the hero3d-spin keyframes (src/index.css).
 */
const RACE_DEPTH = 34
const TILT = 'rotateY(22deg) rotateX(-62deg)'
const races = [
  { outer: 250, width: 40 },
  { outer: 130, width: 38 },
]
const BALLS = 12
const PITCH = 170
const BALL = 36

const circle = (r: number, transform: string): CSSProperties => ({
  width: r * 2,
  height: r * 2,
  left: -r,
  top: -r,
  transform,
})

export function Hero3D({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <div className="hero3d-stage">
        <div className="hero3d-spin">
          {races.flatMap(({ outer, width }) => [
            ...[-RACE_DEPTH, RACE_DEPTH].flatMap((z) => [
              <span key={`o${outer}${z}`} className="absolute rounded-full border-[1.5px] border-cyan-300/70" style={circle(outer, `translateZ(${z}px)`)} />,
              <span key={`i${outer}${z}`} className="absolute rounded-full border border-cyan-300/45" style={circle(outer - width, `translateZ(${z}px)`)} />,
            ]),
            <span
              key={`f${outer}`}
              className="absolute rounded-full border-cyan-400/[0.12]"
              style={{ ...circle(outer, `translateZ(${RACE_DEPTH}px)`), borderWidth: width }}
            />,
          ])}
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={`s${i}`}
              className="absolute h-px w-[92px] origin-left bg-cyan-300/30"
              style={{ left: 0, top: 0, transform: `rotateZ(${i * 60}deg) translateZ(${RACE_DEPTH}px)` }}
            />
          ))}
          {Array.from({ length: BALLS }, (_, i) => {
            const a = (i * 360) / BALLS
            return (
              <div key={`b${i}`} className="absolute [transform-style:preserve-3d]" style={{ left: 0, top: 0, transform: `rotateZ(${a}deg) translateX(${PITCH}px)` }}>
                <div className="hero3d-counter">
                  <span
                    className="absolute rounded-full bg-[radial-gradient(circle_at_34%_30%,#ffffff_0%,#cfd8e3_18%,#7d8ea3_52%,#243447_100%)] shadow-[0_0_18px_rgb(45_184_234/0.35)]"
                    style={circle(BALL, `rotateZ(${-a}deg) ${TILT}`)}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** A grid floor running away to the horizon, its lines moving slowly towards the viewer. */
export function HeroFloor({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`hero3d-floor pointer-events-none ${className}`}>
      <div className="hero3d-plane" />
    </div>
  )
}
