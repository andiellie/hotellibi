'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { MONTHS, SERRANO, TODAY, WEEKEND_DAYS, type DashboardState } from '@/lib/dashboard-demo'

// Réplica estática del "Lobby" de HotelliBI (Figma "Dashboard/Lobby" + "Dashboard/Lobby/Responsive").
// Se adapta al ancho de su contenedor (container queries): escritorio, tablet (KPIs 2×2)
// y mobile (filtros apilados). Los elementos llevan data-guide para que las guías los ubiquen.

const MAX = 138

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
}

export default function DashboardLobby({ state: baseState, chartOverlay, filtersOverlay, propertyDemo = false, playDemo = false }: Props) {
  const days = Array.from({ length: 31 }, (_, i) => i + 1)
  const [alt, setAlt] = useState(false)
  const state = propertyDemo && alt ? SERRANO : baseState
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
          <span className="dl-fvalue">Dec 2026</span>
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
            const p = state.comparison[i]
            return (
              <div key={d} className="dl-day" data-guide={`day-${d}`} style={{ ["--i" as string]: i } as React.CSSProperties}>
                {p != null && <span className="dl-bar dl-bar-cmp" style={{ height: `${(p / MAX) * 100}%` }} />}
                {c != null && <span className="dl-bar dl-bar-cur" style={{ height: `${(c / MAX) * 100}%` }} />}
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
              data-weekend={WEEKEND_DAYS.has(d)}
              data-today={d === TODAY}
              data-minor={!(d === 1 || d % 5 === 0)}
            >
              {String(d).padStart(2, '0')}
            </span>
          ))}
        </div>
      </div>

      <div className="dl-timeline" data-guide="timeline" data-playing={playDemo}>
        <div className="dl-tl-head">
          <span>
            <b>Snapshot timeline</b>
            <span>Scrub or play through ingestion dates to see how pickup evolved.</span>
          </span>
          <span className="dl-tl-count">375 of 375</span>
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
          <i className="dl-tl-fill" />
          <i className="dl-tl-handle" />
        </div>
        <div className="dl-tl-controls">
          <span className="dl-transport">
            <span>«</span>
            <span>◀</span>
            <span className="dl-play" data-guide="play">
              <svg viewBox="0 0 10 10" width="46%" height="46%" fill="currentColor"><path d="M2.5 1.2v7.6L8.8 5z" /></svg>
            </span>
            <span>▷</span>
            <span>»</span>
          </span>
          <span className="dl-jump">
            <span>JUMP TO</span>
            <b>Dec 10, 2026</b>
          </span>
        </div>
      </div>
    </div>
    </div>
  )
}

// Tooltip del día 11 (Figma "Tooltip/DaySnapshot")
export function DayTooltip() {
  return (
    <div className="dl-tooltip" data-guide="tooltip">
      <b>Dec 11, 2026</b>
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
  )
}

// Menú de sets competitivos (Figma "Dropdown/CompetitiveSet")
export function SetMenu() {
  return (
    <div className="dl-menu" data-guide="menu">
      <span className="dl-menu-head">Predefined sets</span>
      <span data-on="true">
        Argentina <b>✓</b>
      </span>
      <span>CABA</span>
      <span data-disabled="true">Palermo (4 active hotels required)</span>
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
