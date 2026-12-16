'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { MONTHS, SERRANO, TODAY, WEEKEND_DAYS, type DashboardState } from '@/lib/dashboard-demo'

// Réplica estática del "Lobby" de HotelliBI (Figma "Dashboard/Lobby" + "Dashboard/Lobby/Responsive").
// Se adapta al ancho de su contenedor (container queries): escritorio, tablet (KPIs 2×2)
// y mobile (filtros apilados). Los elementos llevan data-guide para que las guías los ubiquen.

const MAX = 138
// En el paso del play las barras ya están dibujadas desde el principio (nunca vacío) y crecen hasta su valor
const BAR_FLOOR = 0.4

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const PRESS_MS = 900
const PLAY_MS = 7000
const BACK_MS = 900
const STOP_MS = 1400
type PlayPhase = 'press' | 'run' | 'back' | 'stopped'

// Reproducción de la línea de tiempo en bucle: el cursor aprieta play, acompaña al cabezal mientras
// recorre los meses y vuelve al botón para pausar. Fuera del paso "Play" el progreso vale 1.
function usePlayProgress(on: boolean): { p: number; phase: PlayPhase } {
  const [st, setSt] = useState<{ p: number; phase: PlayPhase }>({ p: 1, phase: 'stopped' })
  useEffect(() => {
    if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSt({ p: 1, phase: 'stopped' })
      return
    }
    let raf = 0
    const t0 = performance.now()
    const total = PRESS_MS + PLAY_MS + BACK_MS + STOP_MS
    const tick = (now: number) => {
      const t = (now - t0) % total
      if (t < PRESS_MS) setSt({ p: 0, phase: 'press' })
      else if (t < PRESS_MS + PLAY_MS) setSt({ p: clamp01((t - PRESS_MS) / (PLAY_MS * 0.88)), phase: 'run' }) // las barras terminan antes y el cursor se queda un momento en la fecha
      else if (t < PRESS_MS + PLAY_MS + BACK_MS) setSt({ p: 1, phase: 'back' })
      else setSt({ p: 1, phase: 'stopped' })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on])
  return st
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function dateAt(p: number) {
  // de Jan 1 a Dec 10, 2026
  const start = Date.UTC(2026, 0, 1)
  const end = Date.UTC(2026, 11, 10)
  const d = new Date(start + (end - start) * p)
  return `${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, 2026`
}

type Props = {
  state: DashboardState
  /** Capa opcional encima del gráfico (tooltip del día) */
  chartOverlay?: ReactNode
  /** Capa opcional debajo de "Compare with" (menú de sets) */
  filtersOverlay?: ReactNode
  /** Reproduce la animación de cambio de propiedad (abre el menú y elige otra) */
  propertyDemo?: boolean
  /** Reproduce la línea de tiempo: el cabezal avanza y el botón play late */
  playDemo?: boolean
  /** Reproduce la animación de elegir el mes (abre el selector y marca diciembre) */
  monthDemo?: boolean
  /** Con monthDemo: el selector cambia de diciembre a noviembre (paso de sets) */
  monthChange?: boolean
  /** Avisa la fase del selector de mes (para sincronizar la cámara de la guía) */
  onMonthPhase?: (phase: number) => void
}

export default function DashboardLobby({ state: baseState, chartOverlay, filtersOverlay, propertyDemo = false, playDemo = false, monthDemo = false, monthChange = false, onMonthPhase }: Props) {
  const [alt, setAlt] = useState(false)
  const state = propertyDemo && alt ? SERRANO : baseState
  const days = Array.from({ length: state.current.length }, (_, i) => i + 1)
  const weekend = state.weekend ? new Set(state.weekend) : WEEKEND_DAYS
  const today = state.today === undefined ? TODAY : state.today
  const { p, phase } = usePlayProgress(playDemo)
  const playing = playDemo && (phase === 'press' || phase === 'run' || phase === 'back')
  const growth = (i: number, lead: number) => (playDemo ? BAR_FLOOR + (1 - BAR_FLOOR) * easeOut(clamp01(p * 1.5 - (((i * 7) % 11) / 11) * 0.5 + lead)) : 1)
  return (
    <div className="dl-c" aria-hidden="true">
    <div className="dl">
      <div className="dl-top">
        <span className="dl-page">Lobby</span>
        <span className="dl-user">
          <span className="dl-initials">AG</span>
          <span className="dl-user-info">
            <b>Andrés Galiani</b>
            <span>Owner</span>
          </span>
        </span>
      </div>

      <div className="dl-filters" data-guide="filters">
        <div className="dl-filter dl-f-property" data-guide="property">
          <span className="dl-flabel">PROPERTY</span>
          <PropertyPicker demo={propertyDemo} onSwitch={setAlt} />
        </div>
        <div className="dl-filter dl-f-month" data-guide="month">
          <span className="dl-flabel">MONTH</span>
          <MonthPicker demo={monthDemo} change={monthChange} label={state.month ?? 'Dec 2026'} onPhase={onMonthPhase} />
        </div>
        <div className="dl-filter dl-f-bench" data-guide="benchmark">
          <span className="dl-flabel">BENCHMARK</span>
          <span className="dl-seg">
            <span data-on={state.benchmark === 'lastYear'}>Last year</span>
            <span data-on={state.benchmark === 'compSet'} data-guide="compset">
              Comp set
            </span>
          </span>
        </div>
        <div className="dl-filter dl-f-compare" data-guide="compare" data-empty={!state.compareWith}>
          <span className="dl-flabel">COMPARE WITH</span>
          <span className="dl-fvalue">{state.compareWith ?? 'Select competitive set'}</span>
          {filtersOverlay}
        </div>
      </div>
      <div className="dl-divider" />

      <div className="dl-kpis" data-guide="kpis">
        {state.kpis.map((k) => (
          <div key={k.key} className="dl-kpi" data-guide={`kpi-${k.key}`}>
            <div className="dl-kpi-head">
              <span className="dl-kpi-label" data-first={k.key === 'occ'}>
                {k.label}
              </span>
              <span className="dl-kpi-right" data-tone={k.headerTone}>
                {k.headerRight}
              </span>
            </div>
            <div className="dl-kpi-value">
              <b>{k.value}</b>
              {k.chip && (
                <span className="dl-chip" data-tone={k.chipTone}>
                  {k.chip}
                </span>
              )}
            </div>
            <span className="dl-kpi-compare" data-guide={`compare-${k.key}`}>
              {k.compare}
            </span>
          </div>
        ))}
      </div>

      <div className="dl-chart-head">
        <span className="dl-chart-title">Occupancy</span>
        <span className="dl-legend" data-guide="legend">
          <span>
            <i data-c="cur" />
            {state.legend[0]}
          </span>
          <span>
            <i data-c="cmp" />
            {state.legend[1]}
          </span>
        </span>
      </div>
      {state.note && <p className="dl-note">{state.note}</p>}

      <div className="dl-chart" data-guide="chart" data-playing={playDemo}>
        <div className="dl-yaxis">
          {['100%', '75%', '50%', '25%', '0%'].map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
        <div className="dl-plot">
          {[0, 25, 50, 75, 100].map((g) => (
            <i key={g} className="dl-grid" style={{ bottom: `${g}%` }} />
          ))}
          {days.map((d, i) => {
            const c = state.current[i]
            const pv = state.comparison[i]
            return (
              <div key={d} className="dl-day" data-guide={`day-${d}`} style={{ ["--i" as string]: i } as React.CSSProperties}>
                {pv != null && <span className="dl-bar dl-bar-cmp" style={{ height: `${((pv / MAX) * 100) * growth(i, 0.08)}%` }} />}
                {c != null && <span className="dl-bar dl-bar-cur" style={{ height: `${((c / MAX) * 100) * growth(i, 0)}%` }} />}
              </div>
            )
          })}
          {chartOverlay}
        </div>
      </div>
      <div className="dl-xaxis">
        <span className="dl-yspacer" />
        <div className="dl-xlabels">
          {days.map((d) => (
            <span
              key={d}
              data-weekend={weekend.has(d)}
              data-today={d === today}
              data-minor={!(d === 1 || d % 5 === 0)}
            >
              {String(d).padStart(2, '0')}
            </span>
          ))}
        </div>
      </div>

      <div className="dl-timeline" data-guide="timeline" data-playing={playDemo} data-follow-on={playDemo && phase === 'run'}>
        <div className="dl-tl-head">
          <span>
            <b>Snapshot timeline</b>
            <span>Scrub or play through ingestion dates to see how pickup evolved.</span>
          </span>
          <span className="dl-tl-count">{playDemo ? Math.round(375 * p) : 375} of 375</span>
        </div>
        <div className="dl-tl-track">
          <i className="dl-tl-line" />
          {MONTHS.map((m, i) => (
            <span key={m} className="dl-tl-month" style={{ left: `${(i / 12) * 100}%` }} data-minor={i % 3 !== 0}>
              <i />
              <em>
                <span className="dl-tl-full">{m} 1, 2026</span>
                <span className="dl-tl-short">{m}</span>
              </em>
            </span>
          ))}
          <i className="dl-tl-handle" data-guide="handle" style={playDemo ? { right: 'auto', left: `calc(${p * 100}% - 4 * var(--u))` } : undefined} />
        </div>
        <div className="dl-tl-controls">
          <span className="dl-transport">
            <span>«</span>
            <span>◀</span>
            <span className="dl-play" data-guide="play">
              {playing ? (
                <svg viewBox="0 0 10 10" width="46%" height="46%" fill="currentColor"><path d="M2.2 1.2h2v7.6h-2zM5.8 1.2h2v7.6h-2z" /></svg>
              ) : (
                <svg viewBox="0 0 10 10" width="46%" height="46%" fill="currentColor"><path d="M2.5 1.2v7.6L8.8 5z" /></svg>
              )}
            </span>
            <span>▷</span>
            <span>»</span>
          </span>
          <span className="dl-jump">
            <span>JUMP TO</span>
            <b data-guide="jump">{playDemo ? dateAt(p) : 'Dec 10, 2026'}</b>
          </span>
        </div>
      </div>
    </div>
    </div>
  )
}

// Tooltip del día 11 (Figma "Tooltip/DaySnapshot")
export function DayTooltip({ shown = true }: { shown?: boolean }) {
  return (
    <>
      {/* columna del día resaltada, como en el dashboard real */}
      <span className="dl-day-hl" data-shown={shown} style={{ left: `${(10 / 31) * 100}%`, width: `${100 / 31}%` }} />
      <div className="dl-tooltip" data-guide="tooltip" data-shown={shown}>
        <div className="dl-tt-head">
          <b>Dec 11, 2026</b>
          <span>Occupancy</span>
        </div>
        <div className="dl-tt-card">
          <span className="dl-tt-row">
            <span>
              <i data-c="cur" />
              Dec 2026
            </span>
            <b>92,6 %</b>
          </span>
          <span className="dl-tt-row">
            <span>
              <i data-c="cmp" />
              Dec 2025
            </span>
            <b>96,3 %</b>
          </span>
          <span className="dl-chip" data-tone="down">
            ↘ -3,7 pts
          </span>
        </div>
        <span className="dl-tt-label">DAY SNAPSHOT</span>
        <span className="dl-tt-metrics">
          <span>
            ADR<b>263,76 US$</b>
          </span>
          <span>
            RevPAR<b>244,22 US$</b>
          </span>
          <span>
            Revenue<b>6594 US$</b>
          </span>
        </span>
      </div>
    </>
  )
}

// Menú de sets competitivos (Figma "Dropdown/CompetitiveSet")
export function SetMenu() {
  return (
    <div className="dl-menu" data-guide="menu">
      <span className="dl-menu-head">Predefined sets</span>
      <span data-on="true" data-guide="set-arg">
        Argentina <b>✓</b>
      </span>
      <span>CABA</span>
    </div>
  )
}

// Selector de propiedad: en el paso "Elegí qué mirar" abre el menú y cambia de propiedad en bucle.
const PROPERTIES = ['Hotel Loft Puerto Madero', 'Hotel Boutique Serrano', 'Gran Hotel del Plata', 'Hotel Austral Lodge']
// fase: 0 reposo · 1 menú abierto · 2 resaltando la otra propiedad · 3 elegida (menú cerrado)
const PHASE_MS = [900, 1100, 900, 2600]

function PropertyPicker({ demo, onSwitch }: { demo: boolean; onSwitch: (alt: boolean) => void }) {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!demo) {
      setPhase(0)
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(3)
      return
    }
    let i = 0
    let t: number
    const tick = () => {
      setPhase(i)
      t = window.setTimeout(() => {
        i = (i + 1) % PHASE_MS.length
        tick()
      }, PHASE_MS[i])
    }
    tick()
    return () => window.clearTimeout(t)
  }, [demo])

  const open = phase === 1 || phase === 2
  const current = phase === 3 ? 1 : 0
  useEffect(() => {
    onSwitch(current === 1)
  }, [current, onSwitch])
  return (
    <>
      <span className="dl-fvalue dl-prop-value" key={current} data-open={open}>
        {PROPERTIES[current]}
        {demo && <i className="dl-caret" />}
      </span>
      {open && (
        <div className="dl-menu dl-menu-prop" data-guide="property-menu">
          <span className="dl-menu-head">Properties</span>
          {PROPERTIES.map((name, i) => (
            <span key={name} data-on={i === 0} data-hover={phase === 2 && i === 1}>
              {name} {i === 0 && <b>✓</b>}
            </span>
          ))}
        </div>
      )}
    </>
  )
}

// Selector de mes: en el paso 01 del recorrido abre el calendario de meses y el cursor va a diciembre y lo
// aprieta (siempre es diciembre el mes elegido). Fuera del recorrido se ve el mes de siempre.
const MONTH_PHASE_MS = [1500, 1100, 900, 600, 2600]
const MONTH_CHANGE_MS = [3200, 900, 800, 500, 3000] // 0: se ve el menú de sets (el cursor elige Argentina) · luego cambia a noviembre
const DEC = 11
const NOV = 10
// fase: 0 cerrado · 1 abierto · 2 cursor sobre diciembre · 3 apretado · 4 cerrado
function MonthPicker({ demo, change = false, label, onPhase }: { demo: boolean; change?: boolean; label: string; onPhase?: (p: number) => void }) {
  const ms = change ? MONTH_CHANGE_MS : MONTH_PHASE_MS
  const target = change ? NOV : DEC
  const [phase, setPhase] = useState(change ? 0 : 4)
  useEffect(() => {
    onPhase?.(phase)
  }, [phase, onPhase])
  useEffect(() => {
    if (!demo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(change ? 0 : 4)
      return
    }
    let i = 0
    let t: number
    const tick = () => {
      setPhase(i)
      t = window.setTimeout(() => {
        i = (i + 1) % ms.length
        tick()
      }, ms[i])
    }
    tick()
    return () => window.clearTimeout(t)
  }, [demo, ms])

  const open = demo && phase >= 1 && phase <= 3
  return (
    <>
      <span className="dl-fvalue dl-prop-value" data-open={open}>
        {change && phase === 4 ? 'Nov 2026' : label}
        {demo && <i className="dl-caret" />}
      </span>
      {open && (
        <div className="dl-mpick" data-guide="month-menu">
          <b>2026</b>
          <div className="dl-mgrid">
            {SHORT_MONTHS.map((m, i) => (
              <span
                key={m}
                data-on={i === DEC}
                data-hover={phase === 2 && i === target}
                data-press={phase === 3 && i === target}
                data-guide={i === target ? 'month-pick' : undefined}
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
      {demo && <span data-follow-on={open} hidden />}
    </>
  )
}
