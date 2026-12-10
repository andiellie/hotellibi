'use client'

import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Recorrido guiado por el dashboard con scroll (Figma "Tutorial dashboard", 2131:2564).
// La pista mide N × 100vh; el escenario queda fijo (sticky) y cada tramo de scroll
// activa un paso: la "cámara" hace zoom sobre la captura, y el anillo, el cursor y
// el globo se mueven a la zona que explica el texto.

type Shot = 'overview' | 'tooltip' | 'comp' | 'menu' | 'caba'
type Geo = {
  shot: Shot
  cam: [scale: number, fx: number, fy: number] // zoom y punto focal (0–1)
  cur: [number, number] // cursor (0–1 sobre la captura)
  ring: [x: number, y: number, w: number, h: number] | null
}

const SHOTS: Shot[] = ['overview', 'tooltip', 'comp', 'menu', 'caba']

const GEO: Geo[] = [
  { shot: 'overview', cam: [1, 0.5, 0.5], cur: [0.5, 0.04], ring: null },
  { shot: 'overview', cam: [1.45, 0.4, 0.16], cur: [0.33, 0.14], ring: [0.012, 0.095, 0.84, 0.085] },
  { shot: 'overview', cam: [1.3, 0.5, 0.3], cur: [0.09, 0.26], ring: [0.012, 0.205, 0.975, 0.115] },
  { shot: 'overview', cam: [1.25, 0.5, 0.6], cur: [0.58, 0.62], ring: [0.02, 0.33, 0.96, 0.5] },
  { shot: 'tooltip', cam: [2.3, 0.47, 0.55], cur: [0.37, 0.6], ring: [0.39, 0.46, 0.15, 0.27] },
  { shot: 'comp', cam: [1.8, 0.62, 0.24], cur: [0.555, 0.15], ring: [0.49, 0.09, 0.4, 0.09] },
  { shot: 'menu', cam: [2.2, 0.72, 0.3], cur: [0.66, 0.25], ring: [0.64, 0.13, 0.26, 0.26] },
  { shot: 'caba', cam: [1.3, 0.5, 0.28], cur: [0.66, 0.275], ring: [0.012, 0.2, 0.975, 0.13] },
  { shot: 'overview', cam: [1.4, 0.5, 0.9], cur: [0.035, 0.975], ring: [0.01, 0.82, 0.975, 0.17] },
]

const pad = (n: number) => String(n).padStart(2, '0')

// **negrita** → <b>
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}
    </>
  )
}

export default function DashboardTour() {
  const { t } = useLanguage()
  const d = t.dashboardTour
  const N = GEO.length

  const trackRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const camRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)

  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tipOn, setTipOn] = useState(false)

  // Paso activo según el scroll dentro de la pista
  useEffect(() => {
    const onScroll = () => {
      const track = trackRef.current
      if (!track) return
      const p = -track.getBoundingClientRect().top / window.innerHeight
      setActive(Math.max(0, Math.min(N - 1, Math.floor(p + 0.5))))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [N])

  // Cámara, anillo, cursor y globo
  const layout = useCallback(() => {
    const view = viewRef.current
    const cam = camRef.current
    const ring = ringRef.current
    const tip = tipRef.current
    const cursor = cursorRef.current
    if (!view || !cam || !ring || !tip || !cursor) return
    const g = GEO[active]
    const W = view.clientWidth
    const H = view.clientHeight
    const sc = g.cam[0]
    let tx = -(g.cam[1] * W * sc - W / 2)
    let ty = -(g.cam[2] * H * sc - H / 2)
    tx = Math.min(0, Math.max(W - W * sc, tx))
    ty = Math.min(0, Math.max(H - H * sc, ty))
    cam.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`
    const P = (fx: number, fy: number) => [fx * W * sc + tx, fy * H * sc + ty]

    if (g.ring) {
      const [ax, ay] = P(g.ring[0], g.ring[1])
      const [bx, by] = P(g.ring[0] + g.ring[2], g.ring[1] + g.ring[3])
      Object.assign(ring.style, { left: `${ax}px`, top: `${ay}px`, width: `${bx - ax}px`, height: `${by - ay}px` })
      ring.dataset.on = 'true'
    } else {
      ring.dataset.on = 'false'
    }

    const [cx, cy] = P(g.cur[0], g.cur[1])
    cursor.style.transform = `translate(${cx}px, ${cy}px)`

    const tw = tip.offsetWidth
    const th = tip.offsetHeight
    let x = cx + 112
    if (x + tw > W - 8) x = cx - tw - 14
    x = Math.max(8, x)
    const y = Math.min(H - th - 8, Math.max(8, cy + 12))
    tip.style.left = `${x}px`
    tip.style.top = `${y}px`
  }, [active])

  useEffect(() => {
    setTipOn(false)
    layout()
    const id = requestAnimationFrame(() => setTipOn(true))
    window.addEventListener('resize', layout)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', layout)
    }
  }, [layout, t])

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const top = track.getBoundingClientRect().top + window.scrollY + i * window.innerHeight
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
  }

  const step = d.steps[active]
  const shot = GEO[active].shot

  return (
    <section id="recorrido" className="px-gutter" aria-label={d.heading}>
      <div className="mx-auto max-w-site">
        <h2 className="font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]">
          {d.heading}
        </h2>
        <p className="mt-5 max-w-2xl font-sans text-lg text-on-dark-secondary lg:text-body">{d.body}</p>

        <div ref={trackRef} className="tour-track" style={{ height: `${N * 100}vh` }}>
          <div className="tour-pin">
            <div className="tour-copy">
              <div className="tour-count" aria-hidden="true">
                <b>{pad(active + 1)}</b> / {pad(N)}
              </div>
              <div className="tour-steps" aria-live="polite">
                {d.steps.map((s, i) => (
                  <div key={i} className="tour-step" data-on={i === active} aria-hidden={i !== active}>
                    <h3>{s.title}</h3>
                    <p>
                      <Rich text={s.body} />
                    </p>
                  </div>
                ))}
              </div>
              <div className="tour-dots" role="tablist" aria-label={d.heading}>
                {d.steps.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`${d.stepLabel} ${i + 1}: ${s.title}`}
                    onClick={() => goTo(i)}
                  />
                ))}
              </div>
            </div>

            <div className="tour-win">
              <div className="tour-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span className="tour-url">
                  hotellibi <b>/ lobby</b>
                </span>
              </div>
              <div ref={viewRef} className="tour-view" data-paused={paused}>
                <div ref={camRef} className="tour-cam">
                  {SHOTS.map((k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={k}
                      src={`/images/tour/${k}.jpg`}
                      alt={k === shot ? step.title : ''}
                      width={1500}
                      height={690}
                      draggable={false}
                      loading="lazy"
                      className="tour-shot"
                      data-on={k === shot}
                    />
                  ))}
                </div>
                <div className="tour-ov" aria-hidden="true">
                  <div ref={ringRef} className="tour-ring" data-on="false" />
                  <div ref={tipRef} className="tour-tip" data-on={tipOn}>
                    {step.tip}
                  </div>
                  <div ref={cursorRef} className="tour-cursor">
                    <svg width="26" height="26" viewBox="0 0 26 26">
                      <path d="M3 2 L22 9 L13 12.5 L9.5 22 Z" fill="#a78bfa" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
                    </svg>
                    <span className="tour-chip">
                      <i />
                      HotelliBI
                    </span>
                  </div>
                </div>
              </div>
              <div className="tour-guide">
                <span className="tour-gi" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                    <path d="M2 12 L6 7 L9 9.5 L14 3" />
                  </svg>
                </span>
                <span>{paused ? d.paused : d.guiding}</span>
                <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>
                  {paused ? d.resume : d.stop}
                </button>
              </div>
            </div>
          </div>
        </div>
        <p className="pb-24 pt-2 text-center font-sans text-caption text-on-dark-secondary sm:pb-32">{d.note}</p>
      </div>
    </section>
  )
}
