'use client'

import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import DashboardLobby, { DayTooltip, SetMenu } from '@/components/dashboard/DashboardLobby'
import GuideWindow, { type GuideFrame } from '@/components/dashboard/GuideWindow'
import { COMP_ARGENTINA, COMP_CABA, OVERVIEW, type DashboardState } from '@/lib/dashboard-demo'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Recorrido guiado por el dashboard con scroll (Figma "Tutorial dashboard", 2131:2564).
// La pista mide N × 100vh; el escenario queda fijo (sticky) y cada tramo de scroll
// activa un paso: la cámara se acerca a la zona del dashboard que explica el texto y el
// anillo, el cursor y el globo la señalan. En tablet y mobile el dashboard se reacomoda.

type Step = { state: DashboardState; overlay?: 'tooltip' | 'menu' | 'property' | 'play'; frame: Omit<GuideFrame, 'tip'> }

const STEPS: Step[] = [
  { state: OVERVIEW, frame: { rings: [], cursor: 'month', zoom: 1 } },
  { state: OVERVIEW, frame: { rings: ['kpis'], cursor: 'kpi-occ', zoom: 1 } },
  { state: OVERVIEW, frame: { rings: ['chart'], cursor: 'day-9', zoom: 1.25 } },
  { state: OVERVIEW, overlay: 'tooltip', frame: { rings: ['tooltip'], cursor: 'day-11', zoom: 1.5 } },
  { state: COMP_ARGENTINA, frame: { rings: ['benchmark'], cursor: 'compset', zoom: 1.8 } },
  { state: COMP_ARGENTINA, overlay: 'menu', frame: { rings: ['menu'], cursor: 'menu', zoom: 2, tipAbove: true } },
  { state: COMP_CABA, frame: { rings: ['kpis'], cursor: 'compare', zoom: 1 } },
  { state: OVERVIEW, overlay: 'play', frame: { rings: ['timeline'], cursor: 'play', zoom: 1 } },
  { state: OVERVIEW, overlay: 'property', frame: { rings: ['property'], cursor: 'property', zoom: 1.4, tipAbove: true } },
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
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const N = STEPS.length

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

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const top = track.getBoundingClientRect().top + window.scrollY + i * window.innerHeight
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' })
  }

  const step = STEPS[active]
  const frame = useMemo<GuideFrame>(() => ({ ...STEPS[active].frame, tip: d.steps[active].tip }), [active, d])

  return (
    <section id="recorrido" className="px-gutter" aria-label={d.heading}>
      <div className="mx-auto max-w-site">
        <h2 className="font-display text-4xl font-normal tracking-tight text-on-dark-primary sm:text-5xl lg:text-[48px] lg:leading-[56px] lg:tracking-[-0.96px]">
          {d.heading}
        </h2>
        <p className="mt-5 max-w-2xl font-sans text-lg text-on-dark-secondary lg:text-body">{d.body}</p>

        <div ref={trackRef} className="tour-track" style={{ height: `calc(${N * 100}vh / var(--ui-zoom))` }}>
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

            <GuideWindow
              frame={frame}
              paused={paused}
              onTogglePause={() => setPaused((v) => !v)}
              labels={{ guiding: d.guiding, paused: d.paused, stop: d.stop, resume: d.resume }}
            >
              <DashboardLobby
                state={step.state}
                chartOverlay={step.overlay === 'tooltip' ? <DayTooltip /> : undefined}
                filtersOverlay={step.overlay === 'menu' ? <SetMenu /> : undefined}
                propertyDemo={step.overlay === 'property'}
                playDemo={step.overlay === 'play'}
              />
            </GuideWindow>
          </div>
        </div>
        <p className="pb-24 pt-2 text-center font-sans text-caption text-on-dark-secondary sm:pb-32">{d.note}</p>
      </div>
    </section>
  )
}
