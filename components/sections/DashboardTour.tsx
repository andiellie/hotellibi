'use client'

import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import DashboardLobby, { DayTooltip, SetMenu } from '@/components/dashboard/DashboardLobby'
import GuideWindow, { type GuideFrame } from '@/components/dashboard/GuideWindow'
import { COMP_ARGENTINA, COMP_CABA, COMP_NOV, NOV_LAST_YEAR, OVERVIEW, type DashboardState } from '@/lib/dashboard-demo'
import { useLanguage } from '@/lib/i18n/LanguageProvider'

// Recorrido guiado por el dashboard con scroll (Figma "Tutorial dashboard", 2131:2564).
// La pista mide N × 100vh; el escenario queda fijo (sticky) y cada tramo de scroll
// activa un paso: la cámara se acerca a la zona del dashboard que explica el texto y el
// anillo, el cursor y el globo la señalan. En tablet y mobile el dashboard se reacomoda.

type Sub = { frame: Omit<GuideFrame, 'tip'>; tip?: number; ms: number } // tip: índice en d.kpiTips
type Step = {
  state: DashboardState
  overlay?: 'tooltip' | 'menu' | 'property' | 'play' | 'month'
  frame: Omit<GuideFrame, 'tip'>
  /** Secuencia de encuadres dentro del paso (el primero es `frame`): zoom a cada tarjeta, una por una */
  seq?: Sub[]
  /** Paso guardado pero fuera del recorrido por ahora (quitar `hidden` para volver a mostrarlo) */
  hidden?: boolean
  /** El selector de mes pasa de diciembre a noviembre antes de mostrar el overlay */
  monthChange?: boolean
}

const KPI_ZOOM = 1.7
const kpiSub = (key: string, tip: number): Sub => ({ frame: { rings: [`kpi-${key}`], cursor: `kpi-${key}`, zoom: KPI_ZOOM, center: true, tipAbove: true }, tip, ms: 2400 })

const ALL_STEPS: Step[] = [
  { state: OVERVIEW, overlay: 'month', frame: { rings: ['month'], cursor: 'month', zoom: 1, follow: 'month-pick', ringPad: 14 } },
  {
    state: OVERVIEW,
    frame: { rings: ['kpis'], cursor: 'kpi-occ', zoom: 1 },
    seq: [
      { frame: { rings: ['kpis'], cursor: 'kpi-occ', zoom: 1 }, ms: 2800 },
      kpiSub('occ', 0),
      kpiSub('adr', 1),
      kpiSub('revpar', 2),
      kpiSub('revenue', 3),
    ],
  },
  { state: OVERVIEW, frame: { rings: ['chart'], cursor: 'day-9', zoom: 1, center: true } },
  {
    state: OVERVIEW,
    overlay: 'tooltip',
    frame: { rings: [], camera: 'tooltip', cursor: 'day-11', zoom: 1.5, click: true },
    // primero las barras solas, clic en la barra del día 11 y recién ahí aparece el cuadro
    seq: [
      { frame: { rings: [], camera: 'tooltip', tipAt: 'tooltip', cursor: 'day-11', zoom: 1.5, click: true }, ms: 2400 },
      { frame: { rings: ['tooltip'], camera: 'tooltip', tipAt: 'tooltip', cursor: 'day-11', cursorDy: 68, tipGap: 68, zoom: 1.7, ringPad: 0 }, ms: 5000 },
    ],
  },
  { state: COMP_ARGENTINA, overlay: 'menu', monthChange: true, frame: { rings: ['menu'], camera: 'filters', cursor: 'set-arg', zoom: 1, tipAbove: true, ringPad: 12, click: true } },
  {
    // Solo este paso usa noviembre completo contra el resto de Argentina (COMP_NOV)
    state: COMP_NOV,
    frame: { rings: ['benchmark'], cursor: 'compset', zoom: 1.8, ringPad: 14, tipBeside: true },
    seq: [
      { frame: { rings: ['benchmark'], cursor: 'compset', zoom: 1.8, ringPad: 14, tipBeside: true }, ms: 3000 },
      { frame: { rings: ['chart'], cursor: 'day-9', zoom: 1 }, ms: 5000 },
    ],
  },
  { state: COMP_CABA, hidden: true, frame: { rings: ['kpis'], cursor: 'compare', zoom: 1 } },
  { state: OVERVIEW, overlay: 'play', frame: { rings: ['timeline'], cursor: 'play', zoom: 1, follow: 'jump' } },
  { state: OVERVIEW, overlay: 'property', frame: { rings: ['property'], cursor: 'property', zoom: 1.4, tipAbove: true, ringPad: 14 } },
]

const STEPS = ALL_STEPS.filter((s) => !s.hidden)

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
  const [sub, setSub] = useState(0)
  const [monthPhase, setMonthPhase] = useState(4)
  const N = STEPS.length
  const steps = useMemo(() => d.steps.filter((_, i) => !ALL_STEPS[i]?.hidden), [d])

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

  // Pasos con secuencia: pasa de un encuadre al siguiente y vuelve a empezar
  useEffect(() => {
    setSub(0)
    const seq = STEPS[active].seq
    if (!seq) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (STEPS[active].overlay === 'tooltip') setSub(seq.length - 1)
      return
    }
    let i = 0
    let timer: number
    const next = () => {
      timer = window.setTimeout(() => {
        i = (i + 1) % seq.length
        setSub(i)
        next()
      }, seq[i].ms)
    }
    next()
    return () => window.clearTimeout(timer)
  }, [active])

  const step = STEPS[active]
  const frame = useMemo<GuideFrame>(() => {
    // paso 1: toma general; zoom in mientras se abre y se elige el mes; vuelve a la toma general al cerrar
    if (active === 0 && monthPhase >= 1 && monthPhase <= 3) return { ...step.frame, zoom: 1.9, ringPad: 16, tip: steps[active].tip }
    // paso 6: primero el menú de sets (se elige Argentina); luego cambia el mes a noviembre
    if (step.monthChange && monthPhase >= 1) return { rings: ['month'], camera: 'filters', cursor: 'month', zoom: 1, follow: 'month-pick', ringPad: 14, tip: '' }
    const cur = step.seq?.[sub]
    if (cur) return { ...cur.frame, tip: cur.tip != null ? d.kpiTips[cur.tip] : steps[active].tip }
    return { ...step.frame, tip: steps[active].tip }
  }, [active, sub, step, d, steps, monthPhase])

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
                {steps.map((s, i) => (
                  <div key={i} className="tour-step" data-on={i === active} aria-hidden={i !== active}>
                    <h3>{s.title}</h3>
                    <p>
                      <Rich text={s.body} />
                    </p>
                  </div>
                ))}
              </div>
              <div className="tour-dots" role="tablist" aria-label={d.heading}>
                {steps.map((s, i) => (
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
              <p className="tour-hint" data-hide={active === N - 1} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 2v9m0 0L3.5 7.5M7 11l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {d.scrollHint}
              </p>
            </div>

            <GuideWindow
              frame={frame}
              paused={paused}
              onTogglePause={() => setPaused((v) => !v)}
              labels={{ guiding: d.guiding, paused: d.paused, stop: d.stop, resume: d.resume }}
            >
              <DashboardLobby
                state={step.monthChange && monthPhase === 4 ? NOV_LAST_YEAR : step.state}
                chartOverlay={step.overlay === 'tooltip' ? <DayTooltip shown={sub === 1} /> : undefined}
                filtersOverlay={step.overlay === 'menu' && (!step.monthChange || monthPhase === 0) ? <SetMenu /> : undefined}
                propertyDemo={step.overlay === 'property'}
                playDemo={step.overlay === 'play'}
                monthDemo={step.overlay === 'month' || !!step.monthChange}
                monthChange={!!step.monthChange}
                onMonthPhase={setMonthPhase}
              />
            </GuideWindow>
          </div>
        </div>
        <p className="pb-24 pt-2 text-center font-sans text-caption text-on-dark-secondary sm:pb-32">{d.note}</p>
      </div>
    </section>
  )
}
